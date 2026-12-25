package auth

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/config"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/mail"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/validate"
)

// Handler serves the sign-in calls of one side. The admin and the portal each get their own.
type Handler struct {
	store *Store
	cfg   config.Config
	mail  mail.Sender
	side  domain.Side
}

func NewHandler(store *Store, cfg config.Config, sender mail.Sender, side domain.Side) *Handler {
	return &Handler{store: store, cfg: cfg, mail: sender, side: side}
}

// Compared against when no account exists, so a wrong email takes as long as a wrong password.
var decoyHash, _ = HashPassword("decoy-password-1")

var wrongSignIn = httpx.Unauthorized("Wrong email or password")

type loginInput struct {
	Email      string `json:"email"`
	Password   string `json:"password"`
	RememberMe bool   `json:"rememberMe"`
}

func (h *Handler) checkPassword(r *http.Request, in loginInput) (User, error) {
	ctx := r.Context()
	limits := limitsFor(in.Email, httpx.ClientIP(r, h.cfg.TrustProxy))
	blocked, err := tooMany(ctx, h.store.pool, limits)
	if err != nil {
		return User{}, err
	}
	if blocked {
		return User{}, httpx.TooMany()
	}
	user, hash, err := h.store.byEmail(ctx, in.Email, h.side)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return User{}, err
	}
	if hash == "" {
		CheckPassword(in.Password, decoyHash)
	}
	expired := user.TemporaryUntil != nil && user.TemporaryUntil.Before(time.Now())
	if hash == "" || !CheckPassword(in.Password, hash) || user.Status != domain.StatusActive || expired {
		if err := countAttempt(ctx, h.store.pool, limits); err != nil {
			return User{}, err
		}
		return User{}, wrongSignIn
	}
	return user, clearAttempts(ctx, h.store.pool, limits)
}

func (h *Handler) Login(w http.ResponseWriter, r *http.Request) {
	var in loginInput
	if err := httpx.DecodeJSON(w, r, &in); err != nil {
		httpx.Handle(w, r, err)
		return
	}
	in.Email = strings.TrimSpace(in.Email)
	var fields validate.Fields
	fields.Email("email", in.Email)
	fields.Require("password", in.Password != "" && len(in.Password) <= 200, "Enter your password")
	if err := fields.Err(); err != nil {
		httpx.Handle(w, r, err)
		return
	}
	user, err := h.checkPassword(r, in)
	if err == nil && user.Status == domain.StatusSuspended {
		err = httpx.Suspended()
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	h.open(w, r, user, in.RememberMe)
}

// open starts a session for someone who has proved who they are, and answers with their details.
func (h *Handler) open(w http.ResponseWriter, r *http.Request, user User, remember bool) {
	token, expires, err := h.store.startSession(r.Context(), user.ID, remember)
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	http.SetCookie(w, sessionCookie(h.cfg, h.side, token, expires))
	httpx.One(w, r, user)
}

func (h *Handler) Me(w http.ResponseWriter, r *http.Request) {
	user, _ := UserFrom(r.Context())
	httpx.One(w, r, user)
}

// Logout needs no live session: a suspended account must still be able to leave.
func (h *Handler) Logout(w http.ResponseWriter, r *http.Request) {
	if cookie, err := r.Cookie(CookieName(h.side)); err == nil {
		if _, err := h.store.pool.Exec(r.Context(), `DELETE FROM sessions WHERE token_hash = $1`, HashToken(cookie.Value)); err != nil {
			httpx.Handle(w, r, err)
			return
		}
	}
	http.SetCookie(w, sessionCookie(h.cfg, h.side, "", time.Unix(0, 0)))
	httpx.Done(w, r)
}

func (h *Handler) LogoutAll(w http.ResponseWriter, r *http.Request) {
	user, _ := UserFrom(r.Context())
	if _, err := h.store.pool.Exec(r.Context(), `DELETE FROM sessions WHERE account_id = $1`, user.ID); err != nil {
		httpx.Handle(w, r, err)
		return
	}
	http.SetCookie(w, sessionCookie(h.cfg, h.side, "", time.Unix(0, 0)))
	httpx.Done(w, r)
}
