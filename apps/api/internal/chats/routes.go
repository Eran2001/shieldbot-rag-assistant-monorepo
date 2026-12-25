package chats

import "github.com/go-chi/chi/v5"

// Routes puts the calls on a router that is already signed in. Everyone may chat.
func (h *Handler) Routes(r chi.Router) {
	r.Get("/chats", h.List)
	r.Get("/chats/{id}", h.Get)
	r.Post("/chats", h.Start)
	r.Post("/chats/{id}/messages", h.Ask)
}
