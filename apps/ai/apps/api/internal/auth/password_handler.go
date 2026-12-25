package auth

import (
	"context"
	"net/http"
	"strings"

	"github.com/jackc/pgx/v5"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/activity"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/database"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/mail"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/validate"
)

// savePassword stores the new one, ends the member's sessions and notes it.
func savePassword(ctx context.Context, tx pgx.Tx, accountID, password, keepSession, action string) error {
	hash, err := HashPassword(password)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx,
		`UPDATE accounts SET password_hash = $2, must_change_password = false, temporary_until = NULL WHERE id = $1`,
		accountID, hash)
	if err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `DELETE FROM sessions WHERE account_id = $1 AND token_hash <> $2`, accountID, keepSession); err != nil {
		return err
	}
	return activity.Write(ctx, tx, activity.Entry{AccountID: accountID, Action: action})
}

type linkInput struct {
	Token    string `json:"token"`
	Password string `json:"password"`
}

func (h *Handler) useLinkFor(purpose, action string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var in linkInput
		if err := httpx.DecodeJSON(w, r, &in); err != nil {
			httpx.Handle(w, r, err)
			return
		}
		var fields validate.Fields
		fields.Password("password", in.Password)
		if err := fields.Err(); err != nil {
			httpx.Handle(w, r, err)
			return
		}
		var accountID string
		err := database.InTx(r.Context(), h.store.pool, func(tx pgx.Tx) (err error) {
			accountID, err = useLink(r.Context(), tx, in.Token, purpose, h.side)
			if err != nil {
				return err
			}
			return savePassword(r.Context(), tx, accountID, in.Password, "", action)
		})
		var user User
		if err == nil {
			user, err = h.store.byID(r.Context(), accountID)
		}
		// The password is saved either way, but a suspended account is not let in.
		if err == nil && user.Status == domain.StatusSuspended {
			err = httpx.Suspended()
		}
		if err != nil {
			httpx.Handle(w, r, err)
			return
		}
		// The link proved who this is, so they are signed in rather than asked for the password again.
		h.open(w, r, user, false)
	}
}

// AcceptInvite sets the first password of an invited person.
func (h *Handler) AcceptInvite() http.HandlerFunc {
	return h.useLinkFor(domain.PurposeInvite, "INVITE_ACCEPTED")
}

func (h *Handler) ResetPassword() http.HandlerFunc {
	return h.useLinkFor(domain.PurposeReset, "PASSWORD_RESET")
}

func (h *Handler) sendReset(ctx context.Context, email string) error {
	user, _, err := h.store.byEmail(ctx, email, h.side)
	if err == pgx.ErrNoRows || (err == nil && user.Status != domain.StatusActive) {
		return nil
	}
	if err != nil {
		return err
	}
	var token string
	err = database.InTx(ctx, h.store.pool, func(tx pgx.Tx) error {
		token, err = IssueLink(ctx, tx, user.ID, domain.PurposeReset, ResetLasts)
		return err
	})
	if err != nil {
		return err
	}
	base := h.cfg.PortalURL
	if h.side == domain.SideAdmin {
		base = h.cfg.AdminURL
	}
	body := "Set a new shieldbot password within an hour:\n" + base + "/reset-password?token=" + token
	return h.mail.Send(ctx, mail.Message{To: user.Email, Subject: "Reset your shieldbot password", Body: body})
}

// ForgotPassword answers the same whether or not the account exists.
func (h *Handler) ForgotPassword(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Email string `json:"email"`
	}
	if err := httpx.DecodeJSON(w, r, &in); err != nil {
		httpx.Handle(w, r, err)
		return
	}
	email := strings.TrimSpace(in.Email)
	var fields validate.Fields
	fields.Email("email", email)
	if err := fields.Err(); err != nil {
		httpx.Handle(w, r, err)
		return
	}
	ip := httpx.ClientIP(r, h.cfg.TrustProxy)
	limits := []limit{{"reset:" + strings.ToLower(email), 3}, {"reset-ip:" + ip, 10}}
	blocked, err := tooMany(r.Context(), h.store.pool, limits)
	if err == nil && blocked {
		err = httpx.TooMany()
	}
	if err == nil {
		err = countAttempt(r.Context(), h.store.pool, limits)
	}
	if err == nil {
		err = h.sendReset(r.Context(), email)
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	httpx.Done(w, r)
}

// ChangePassword keeps this session and ends every other one.
func (h *Handler) ChangePassword(w http.ResponseWriter, r *http.Request) {
	user, _ := UserFrom(r.Context())
	var in struct {
		CurrentPassword string `json:"currentPassword"`
		NewPassword     string `json:"newPassword"`
	}
	if err := httpx.DecodeJSON(w, r, &in); err != nil {
		httpx.Handle(w, r, err)
		return
	}
	var fields validate.Fields
	fields.Password("newPassword", in.NewPassword)
	if err := fields.Err(); err != nil {
		httpx.Handle(w, r, err)
		return
	}
	_, err := h.checkPassword(r, loginInput{Email: user.Email, Password: in.CurrentPassword})
	if err == wrongSignIn {
		err = httpx.Invalid(httpx.FieldError{Field: "currentPassword", Message: "That is not your current password"})
	}
	if err == nil {
		cookie, _ := r.Cookie(CookieName(h.side))
		err = database.InTx(r.Context(), h.store.pool, func(tx pgx.Tx) error {
			return savePassword(r.Context(), tx, user.ID, in.NewPassword, HashToken(cookie.Value), "PASSWORD_CHANGED")
		})
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	httpx.Done(w, r)
}
