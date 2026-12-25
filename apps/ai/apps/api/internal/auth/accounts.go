package auth

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/database"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/validate"
)

// AddAccount makes an account with a password. It is for the first account (`api owner add`) and for tests:
// there is no call for it, so nobody can make one from outside.
func AddAccount(ctx context.Context, pool *pgxpool.Pool, side domain.Side, role domain.Role, email, name, password string) error {
	var fields validate.Fields
	fields.LoginEmail("email", email)
	fields.Text("name", name, 1, 120)
	fields.Password("password", password)
	if len(fields) > 0 {
		return errors.New(fields[0].Field + ": " + fields[0].Message)
	}
	hash, err := HashPassword(password)
	if err != nil {
		return err
	}
	_, err = pool.Exec(ctx, `INSERT INTO accounts (side, email, name, role, password_hash) VALUES ($1, $2, $3, $4, $5)`,
		string(side), email, name, string(role), hash)
	if database.IsUnique(err) {
		return errors.New("that email already belongs to an account")
	}
	return err
}

// AddPlatformOwner makes the first admin account. Run it on the server.
func AddPlatformOwner(ctx context.Context, pool *pgxpool.Pool, email, name, password string) error {
	return AddAccount(ctx, pool, domain.SideAdmin, domain.RoleOwner, email, name, password)
}
