package handoffs

import (
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/auth"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/chats"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/validate"
)

type Handler struct{ store store }

func NewHandler(pool *pgxpool.Pool) *Handler { return &Handler{store{pool}} }

// Routes is staff only, and matches what the portal hides with `useCan`.
func (h *Handler) Routes(r chi.Router) {
	r.Group(func(r chi.Router) {
		r.Use(auth.Require(domain.HandoffsManage))
		r.Get("/handoffs", h.List)
		r.Get("/handoffs/{id}", h.Get)
		r.Post("/handoffs/{id}/resolve", h.Resolve)
	})
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	page, err := httpx.ReadPage(r)
	status := r.URL.Query().Get("status")
	if err == nil && status != "" && status != "OPEN" && status != "RESOLVED" {
		err = httpx.Invalid(httpx.FieldError{Field: "status", Message: "Use OPEN or RESOLVED"})
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	rows, total, err := h.store.list(r.Context(), status, strings.TrimSpace(r.URL.Query().Get("search")), page)
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	httpx.List(w, r, rows, total)
}

// Get answers one request with its whole conversation: the only way staff read a customer's chat.
func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	id, err := httpx.PathID(r, "id")
	var handoff Handoff
	if err == nil {
		handoff, err = h.store.get(r.Context(), id)
	}
	var messages []chats.Message
	if err == nil {
		messages, err = chats.Messages(r.Context(), h.store.pool, handoff.ChatID)
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	httpx.One(w, r, map[string]any{"handoff": handoff, "messages": messages})
}

func (h *Handler) Resolve(w http.ResponseWriter, r *http.Request) {
	user, _ := auth.UserFrom(r.Context())
	id, err := httpx.PathID(r, "id")
	var in struct {
		Note string `json:"note"`
	}
	if err == nil {
		err = httpx.DecodeJSON(w, r, &in)
	}
	if err == nil {
		var fields validate.Fields
		fields.Text("note", in.Note, 1, 1000)
		err = fields.Err()
	}
	if err == nil {
		err = h.store.resolve(r.Context(), user.ID, id, strings.TrimSpace(in.Note))
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	httpx.Done(w, r)
}
