package chats

import (
	"log/slog"
	"net/http"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/assistant"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/auth"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/validate"
)

// questionsPerWindow caps what one account can spend on model calls in 15 minutes.
const questionsPerWindow = 30

type Handler struct {
	store store
	ai    *assistant.Client
}

func NewHandler(pool *pgxpool.Pool, ai *assistant.Client) *Handler {
	return &Handler{store{pool}, ai}
}

func modeFor(role domain.Role) string {
	if role == domain.RoleStaff {
		return "staff"
	}
	return "customer"
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	user, _ := auth.UserFrom(r.Context())
	page, err := httpx.ReadPage(r)
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	rows, total, err := h.store.list(r.Context(), user.ID, page)
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	httpx.List(w, r, rows, total)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	user, _ := auth.UserFrom(r.Context())
	id, err := httpx.PathID(r, "id")
	var chat Chat
	if err == nil {
		chat, err = h.store.get(r.Context(), user.ID, id)
	}
	var messages []Message
	if err == nil {
		messages, err = Messages(r.Context(), h.store.pool, id)
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	httpx.One(w, r, map[string]any{"chat": chat, "messages": messages})
}

func readQuestion(w http.ResponseWriter, r *http.Request) (string, error) {
	var in struct {
		Question string `json:"question"`
	}
	if err := httpx.DecodeJSON(w, r, &in); err != nil {
		return "", err
	}
	question := strings.TrimSpace(in.Question)
	var fields validate.Fields
	fields.Text("question", question, 1, 2000)
	return question, fields.Err()
}

// Start opens a chat with its first question.
func (h *Handler) Start(w http.ResponseWriter, r *http.Request) {
	h.answer(w, r, "")
}

func (h *Handler) Ask(w http.ResponseWriter, r *http.Request) {
	user, _ := auth.UserFrom(r.Context())
	id, err := httpx.PathID(r, "id")
	if err == nil {
		_, err = h.store.get(r.Context(), user.ID, id)
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	h.answer(w, r, id)
}

// answer asks the AI first and saves after, so no database transaction waits on a model.
func (h *Handler) answer(w http.ResponseWriter, r *http.Request, chatID string) {
	ctx := r.Context()
	user, _ := auth.UserFrom(ctx)
	question, err := readQuestion(w, r)
	if err == nil {
		err = auth.Throttle(ctx, h.store.pool, "ask:"+user.ID, questionsPerWindow)
	}
	history := []assistant.Message{}
	if err == nil && chatID != "" {
		history, err = h.store.history(ctx, chatID)
	}
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	answer, err := h.ai.Ask(ctx, assistant.Question{Question: question, History: history, Mode: modeFor(user.Role)})
	if err != nil {
		slog.Error("no answer", "error", err, "requestId", httpx.RequestIDFrom(ctx))
		httpx.Fail(w, r, http.StatusBadGateway, "AI_UNAVAILABLE", "ShieldBot could not answer just now. Please try again.")
		return
	}
	id, reply, err := h.store.save(ctx, exchange{user.ID, chatID, question, answer})
	if err != nil {
		httpx.Handle(w, r, err)
		return
	}
	httpx.One(w, r, map[string]any{"chatId": id, "reply": reply})
}
