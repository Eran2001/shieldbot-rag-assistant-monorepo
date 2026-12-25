// Package routes is the only place that knows the URL groups.
package routes

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/auth"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/config"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/enquiry"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/mail"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/notes"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/sms"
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
	// Records are repetitive text, so they travel at about a tenth of their size.
	r.Use(middleware.Compress(5, "application/json"))
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   cfg.CORSOrigins,
		AllowedMethods:   []string{"GET", "POST", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Content-Type", "Accept", "X-Requested-With", "Idempotency-Key"},
		ExposedHeaders:   []string{"X-Request-Id", "Content-Disposition"},
		AllowCredentials: true,
		MaxAge:           300,
	}))
	r.Get("/v1/health", a.health)
	r.Route("/v1/admin", a.admin)
	r.Group(a.website)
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

// signedOut are the calls anyone may make. They are the same on both sides.
func signedOut(r chi.Router, prefix string, h *auth.Handler) {
	r.Post(prefix+"/auth/login", h.Login)
	r.Post(prefix+"/auth/logout", h.Logout)
	r.Post(prefix+"/auth/accept-invite", h.AcceptInvite())
	r.Post(prefix+"/auth/forgot-password", h.ForgotPassword)
	r.Post(prefix+"/auth/reset-password", h.ResetPassword())
}

// website is what the public site may do without signing in: send the contact form.
func (a app) website(r chi.Router) {
	r.Use(httpx.RequireClientHeader("shieldbot-web"))
	r.Post("/v1/enquiries", (&enquiry.Handler{Pool: a.pool, Cfg: a.cfg, Mail: a.mail, SMS: sms.New(a.cfg)}).Create)
}

// admin is for the platform's own people. Add the calls that run the whole platform here.
func (a app) admin(r chi.Router) {
	sessions := auth.NewHandler(auth.NewStore(a.pool), a.cfg, a.mail, domain.SideAdmin)
	r.Use(httpx.RequireClientHeader("shieldbot-admin"))
	signedOut(r, "", sessions)
	r.Group(func(r chi.Router) {
		r.Use(sessions.RequireSession)
		r.Get("/me", sessions.Me)
		r.Patch("/me", sessions.UpdateMe)
		r.Patch("/me/password", sessions.ChangePassword)
		r.Post("/auth/logout-all", sessions.LogoutAll)
	})
}

// portal is for the product's users. Add each topic's Routes inside the last group.
func (a app) portal(r chi.Router) {
	sessions := auth.NewHandler(auth.NewStore(a.pool), a.cfg, a.mail, domain.SidePortal)
	r.Use(httpx.RequireClientHeader("shieldbot-portal"))
	signedOut(r, "/v1", sessions)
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
				notes.NewHandler(a.pool).Routes(r)
			})
		})
	})
}
