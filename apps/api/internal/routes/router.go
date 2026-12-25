// Package routes is the only place that knows the URL groups.
package routes

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/assistant"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/auth"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/chats"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/config"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/handoffs"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/mail"
)

type app struct {
	cfg  config.Config
	pool *pgxpool.Pool
	mail mail.Sender
}

func New(cfg config.Config, pool *pgxpool.Pool, sender mail.Sender) http.Handler {
	a := app{cfg, pool, sender}
	r := chi.NewRouter()
	r.Use(httpx.RequestID, httpx.Recoverer, httpx.AccessLog)
	r.Use(middleware.Compress(5, "application/json"))
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   cfg.CORSOrigins,
		AllowedMethods:   []string{"GET", "POST", "PATCH", "OPTIONS"},
		AllowedHeaders:   []string{"Content-Type", "Accept", "X-Requested-With"},
		ExposedHeaders:   []string{"X-Request-Id"},
		AllowCredentials: true,
		MaxAge:           300,
	}))
	r.Get("/v1/health", a.health)
	r.Group(a.portal)
	return r
}

func (a app) health(w http.ResponseWriter, r *http.Request) {
	if err := a.pool.Ping(r.Context()); err != nil {
		httpx.Fail(w, r, http.StatusServiceUnavailable, "UNAVAILABLE", "The database cannot be reached")
		return
	}
	httpx.Done(w, r)
}

// portal is for customers and staff. Add each topic's Routes inside the last group.
func (a app) portal(r chi.Router) {
	sessions := auth.NewHandler(auth.NewStore(a.pool), a.cfg, a.mail, domain.SidePortal)
	r.Use(httpx.RequireClientHeader("shieldbot-portal"))
	r.Post("/v1/auth/register", sessions.Register)
	r.Post("/v1/auth/login", sessions.Login)
	r.Post("/v1/auth/logout", sessions.Logout)
	r.Post("/v1/auth/forgot-password", sessions.ForgotPassword)
	r.Post("/v1/auth/reset-password", sessions.ResetPassword())
	r.Group(func(r chi.Router) {
		r.Use(sessions.RequireSession)
		r.Get("/v1/me", sessions.Me)
		r.Patch("/v1/me/password", sessions.ChangePassword)
		r.Post("/v1/auth/logout-all", sessions.LogoutAll)
		r.Group(func(r chi.Router) {
			// A temporary password has to be replaced before anything else opens.
			r.Use(auth.RequireOwnPassword)
			r.Patch("/v1/me", sessions.UpdateMe)
			r.Route("/v1", func(r chi.Router) {
				chats.NewHandler(a.pool, assistant.New(a.cfg.AIURL, a.cfg.InternalKey)).Routes(r)
				handoffs.NewHandler(a.pool).Routes(r)
			})
		})
	})
}
