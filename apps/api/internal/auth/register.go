package auth

import (
	"net/http"
	"strings"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/database"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/validate"
)

type registerInput struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (in *registerInput) check() error {
	in.Name, in.Email = strings.TrimSpace(in.Name), strings.TrimSpace(in.Email)
	var fields validate.Fields
	fields.Text("name", in.Name, 1, 120)
	fields.Email("email", in.Email)
	fields.Password("password", in.Password)
	return fields.Err()
}

// Register opens a customer account and signs it in. The role is fixed here: staff are added on the server.
func (h *Handler) Register(w http.ResponseWriter, r *http.Request) {
	var in registerInput
	err := httpx.DecodeJSON(w, r, &in)
	if err == nil {
		err = in.check()
	}
	if err == nil {
		err = Throttle(r.Context(), h.store.pool, "register-ip:"+httpx.ClientIP(r, h.cfg.TrustProxy), 10)
	}
	var user User
	if err == nil {
		user, err = h.createCustomer(r, in)
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	h.open(w, r, user, false)
}

func (h *Handler) createCustomer(r *http.Request, in registerInput) (User, error) {
	hash, err := HashPassword(in.Password)
	if err != nil {
		return User{}, err
	}
	var id string
	err = h.store.pool.QueryRow(r.Context(),
		`INSERT INTO accounts (side, email, name, role, password_hash) VALUES ($1, $2, $3, $4, $5) RETURNING id::text`,
		string(h.side), in.Email, in.Name, string(domain.RoleCustomer), hash).Scan(&id)
	if database.IsUnique(err) {
		return User{}, httpx.Conflict("That email already has an account. Sign in instead")
	}
	if err != nil {
		return User{}, err
	}
	return h.store.byID(r.Context(), id)
}
