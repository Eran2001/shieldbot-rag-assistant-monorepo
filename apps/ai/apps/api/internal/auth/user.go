// Package auth signs people in and out and says who is asking.
package auth

import (
	"context"
	"time"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
)

// User is the signed-in person. Handlers take who is asking from here, never from the request.
type User struct {
	ID                 string      `json:"id"`
	Name               string      `json:"name"`
	Email              string      `json:"email"`
	Phone              string      `json:"phone"`
	Role               domain.Role `json:"role"`
	Status             string      `json:"status"`
	LastSignInAt       *time.Time  `json:"lastSignInAt"`
	MustChangePassword bool        `json:"mustChangePassword"`
	TemporaryUntil     *time.Time  `json:"-"`
}

type userKey struct{}

func WithUser(ctx context.Context, user User) context.Context {
	return context.WithValue(ctx, userKey{}, user)
}

func UserFrom(ctx context.Context) (User, bool) {
	user, ok := ctx.Value(userKey{}).(User)
	return user, ok
}
