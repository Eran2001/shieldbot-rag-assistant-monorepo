package auth

import (
	"net/http"
	"strings"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/validate"
)

// UpdateMe changes one's own name and phone. The email stays: it is what they sign in with.
func (h *Handler) UpdateMe(w http.ResponseWriter, r *http.Request) {
	user, _ := UserFrom(r.Context())
	var in struct {
		Name  string `json:"name"`
		Phone string `json:"phone"`
	}
	if err := httpx.DecodeJSON(w, r, &in); err != nil {
		httpx.Handle(w, r, err)
		return
	}
	in.Name, in.Phone = strings.TrimSpace(in.Name), strings.TrimSpace(in.Phone)
	var fields validate.Fields
	fields.Text("name", in.Name, 1, 120)
	if in.Phone != "" {
		fields.Phone("phone", strings.ReplaceAll(in.Phone, " ", ""))
	}
	err := fields.Err()
	if err == nil {
		_, err = h.store.pool.Exec(r.Context(), `UPDATE accounts SET name = $2, phone = $3 WHERE id = $1`, user.ID, in.Name, in.Phone)
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	httpx.Done(w, r)
}
