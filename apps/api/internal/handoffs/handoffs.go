// Package handoffs is the list of chats that need a person. Only staff see it.
package handoffs

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/activity"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/database"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
)

type Handoff struct {
	ID         string     `json:"id"`
	ChatID     string     `json:"chatId"`
	Customer   string     `json:"customer"`
	Email      string     `json:"email"`
	Question   string     `json:"question"`
	Status     string     `json:"status"`
	Note       string     `json:"note"`
	CreatedAt  time.Time  `json:"createdAt"`
	ResolvedAt *time.Time `json:"resolvedAt"`
}

const selectHandoffs = `SELECT h.id::text, h.chat_id::text, a.name, a.email, h.question, h.status, h.note, h.created_at, h.resolved_at
	FROM handoffs h JOIN chats c ON c.id = h.chat_id JOIN accounts a ON a.id = c.account_id `

const matching = `WHERE ($1 = '' OR h.status = $1) AND (a.name ILIKE $2 OR a.email ILIKE $2 OR h.question ILIKE $2) `

func scan(row pgx.Row) (Handoff, error) {
	var h Handoff
	err := row.Scan(&h.ID, &h.ChatID, &h.Customer, &h.Email, &h.Question, &h.Status, &h.Note, &h.CreatedAt, &h.ResolvedAt)
	return h, err
}

type store struct{ pool *pgxpool.Pool }

func (s store) list(ctx context.Context, status, search string, page httpx.Page) ([]Handoff, int, error) {
	var total int
	pattern := "%" + search + "%"
	err := s.pool.QueryRow(ctx, `SELECT count(*) FROM handoffs h JOIN chats c ON c.id = h.chat_id
		JOIN accounts a ON a.id = c.account_id `+matching, status, pattern).Scan(&total)
	if err != nil {
		return nil, 0, err
	}
	rows, err := s.pool.Query(ctx, selectHandoffs+matching+` ORDER BY h.created_at DESC LIMIT $3 OFFSET $4`,
		status, pattern, page.Limit(), page.Offset())
	if err != nil {
		return nil, 0, err
	}
	out, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (Handoff, error) { return scan(row) })
	return out, total, err
}

func (s store) get(ctx context.Context, id string) (Handoff, error) {
	h, err := scan(s.pool.QueryRow(ctx, selectHandoffs+`WHERE h.id = $1`, id))
	if errors.Is(err, pgx.ErrNoRows) {
		return h, httpx.NotFound("We could not find that request")
	}
	return h, err
}

func (s store) resolve(ctx context.Context, staffID, id, note string) error {
	return database.InTx(ctx, s.pool, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx,
			`UPDATE handoffs SET status = 'RESOLVED', note = $2, resolved_by = $3, resolved_at = now()
			 WHERE id = $1 AND status = 'OPEN'`, id, note, staffID)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return httpx.Conflict("This request is already resolved")
		}
		return activity.Write(ctx, tx, activity.Entry{AccountID: staffID, Action: "HANDOFF_RESOLVED", Detail: map[string]any{"handoffId": id}})
	})
}
