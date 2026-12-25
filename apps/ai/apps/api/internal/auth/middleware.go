package auth

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
)

// RequireSession lets in anyone signed in on this side.
func (h *Handler) RequireSession(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie(CookieName(h.side))
		if err != nil {
			httpx.Handle(w, r, httpx.Unauthorized("Sign in to continue"))
			return
		}
		user, err := h.store.bySession(r.Context(), cookie.Value, h.side)
		if errors.Is(err, pgx.ErrNoRows) {
			httpx.Handle(w, r, httpx.Unauthorized("Your session has ended. Sign in again"))
			return
		}
		if err != nil {
			httpx.Handle(w, r, err)
			return
		}
		next.ServeHTTP(w, r.WithContext(WithUser(r.Context(), user)))
	})
}

// RequireRoles lets through only the listed roles. Use it for whole groups of calls.
func RequireRoles(roles ...domain.Role) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if user, ok := UserFrom(r.Context()); !ok || !user.Role.In(roles) {
				httpx.Handle(w, r, httpx.Forbidden("You do not have permission to do this"))
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

// Require lets through the roles that hold a permission. It is the API side of the portal's `useCan`.
func Require(permission domain.Permission) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if user, ok := UserFrom(r.Context()); !ok || !user.Role.Can(permission) {
				httpx.Handle(w, r, httpx.Forbidden("You do not have permission to do this"))
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

// RequireOwnPassword blocks everything else until a temporary password has been replaced.
func RequireOwnPassword(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if user, ok := UserFrom(r.Context()); !ok || user.MustChangePassword {
			httpx.Handle(w, r, httpx.MustChangePassword())
			return
		}
		next.ServeHTTP(w, r)
	})
}
