package auth

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
)

type Store struct{ pool *pgxpool.Pool }

func NewStore(pool *pgxpool.Pool) *Store { return &Store{pool} }

const userColumns = `a.id::text, a.name, a.email, a.phone, a.role, a.status, a.last_sign_in_at,
	a.must_change_password, a.temporary_until`

func scanUser(row pgx.Row, extra ...any) (User, error) {
	var u User
	fields := []any{&u.ID, &u.Name, &u.Email, &u.Phone, &u.Role, &u.Status, &u.LastSignInAt,
		&u.MustChangePassword, &u.TemporaryUntil}
	err := row.Scan(append(fields, extra...)...)
	return u, err
}

// byEmail looks only on one side, so a portal account can never sign in to the admin.
func (s *Store) byEmail(ctx context.Context, email string, side domain.Side) (User, string, error) {
	var hash *string
	row := s.pool.QueryRow(ctx,
		`SELECT `+userColumns+`, a.password_hash FROM accounts a WHERE lower(a.email) = lower($1) AND a.side = $2`,
		email, string(side))
	user, err := scanUser(row, &hash)
	if err != nil || hash == nil {
		return user, "", err
	}
	return user, *hash, nil
}

func (s *Store) byID(ctx context.Context, id string) (User, error) {
	return scanUser(s.pool.QueryRow(ctx, `SELECT `+userColumns+` FROM accounts a WHERE a.id = $1`, id))
}
