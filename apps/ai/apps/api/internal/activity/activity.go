// Package activity writes who did what. A change and its entry are saved together.
package activity

import (
	"context"

	"github.com/jackc/pgx/v5/pgconn"
)

type Executor interface {
	Exec(ctx context.Context, sql string, args ...any) (pgconn.CommandTag, error)
}

// Entry names the person and the change. Detail never holds passwords, links or private numbers.
type Entry struct {
	AccountID string
	Action    string
	Detail    map[string]any
}

// Write takes a pool or a transaction, so the entry commits with the change it describes.
func Write(ctx context.Context, db Executor, entry Entry) error {
	detail := entry.Detail
	if detail == nil {
		detail = map[string]any{}
	}
	_, err := db.Exec(ctx,
		`INSERT INTO activity_log (account_id, action, detail) VALUES (NULLIF($1, '')::uuid, $2, $3)`,
		entry.AccountID, entry.Action, detail)
	return err
}
