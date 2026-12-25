// Package chats keeps each person's conversations with ShieldBot. Every query is limited to the signed-in account.
package chats

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/assistant"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/database"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
)

// historyLength is how many earlier messages the AI service reads to understand a follow-up.
const historyLength = 6

type Chat struct {
	ID        string    `json:"id"`
	Title     string    `json:"title"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

type Message struct {
	ID        string               `json:"id"`
	Role      string               `json:"role"`
	Content   string               `json:"content"`
	Status    string               `json:"status"`
	Citations []assistant.Citation `json:"citations"`
	Handoff   bool                 `json:"handoff"`
	CreatedAt time.Time            `json:"createdAt"`
}

const chatColumns = `id::text, title, created_at, updated_at`

const messageColumns = `id::text, role, content, status, citations, handoff, created_at`

func scanChat(row pgx.Row) (Chat, error) {
	var c Chat
	err := row.Scan(&c.ID, &c.Title, &c.CreatedAt, &c.UpdatedAt)
	return c, err
}

func scanMessage(row pgx.Row) (Message, error) {
	var m Message
	err := row.Scan(&m.ID, &m.Role, &m.Content, &m.Status, &m.Citations, &m.Handoff, &m.CreatedAt)
	return m, err
}

// Messages reads a whole conversation. The caller has already checked who may see it.
func Messages(ctx context.Context, pool *pgxpool.Pool, chatID string) ([]Message, error) {
	rows, err := pool.Query(ctx, `SELECT `+messageColumns+` FROM messages WHERE chat_id = $1 ORDER BY position`, chatID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, func(row pgx.CollectableRow) (Message, error) { return scanMessage(row) })
}

type store struct{ pool *pgxpool.Pool }

func (s store) list(ctx context.Context, accountID string, page httpx.Page) ([]Chat, int, error) {
	var total int
	if err := s.pool.QueryRow(ctx, `SELECT count(*) FROM chats WHERE account_id = $1`, accountID).Scan(&total); err != nil {
		return nil, 0, err
	}
	rows, err := s.pool.Query(ctx,
		`SELECT `+chatColumns+` FROM chats WHERE account_id = $1 ORDER BY updated_at DESC LIMIT $2 OFFSET $3`,
		accountID, page.Limit(), page.Offset())
	if err != nil {
		return nil, 0, err
	}
	out, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (Chat, error) { return scanChat(row) })
	return out, total, err
}

// get answers "not found" for someone else's chat, so its existence is not given away.
func (s store) get(ctx context.Context, accountID, id string) (Chat, error) {
	c, err := scanChat(s.pool.QueryRow(ctx,
		`SELECT `+chatColumns+` FROM chats WHERE id = $1 AND account_id = $2`, id, accountID))
	if errors.Is(err, pgx.ErrNoRows) {
		return c, httpx.NotFound("We could not find that chat")
	}
	return c, err
}

func (s store) history(ctx context.Context, chatID string) ([]assistant.Message, error) {
	rows, err := s.pool.Query(ctx,
		`SELECT role, left(content, 8000) FROM (
		   SELECT role, content, position FROM messages WHERE chat_id = $1 ORDER BY position DESC LIMIT $2
		 ) latest ORDER BY position`, chatID, historyLength)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[assistant.Message])
}

type exchange struct {
	accountID string
	chatID    string // empty starts a new chat
	question  string
	answer    assistant.Answer
}

// save writes the question, the answer and any hand-off together, so a chat never holds half of them.
func (s store) save(ctx context.Context, e exchange) (chatID string, reply Message, err error) {
	chatID = e.chatID
	err = database.InTx(ctx, s.pool, func(tx pgx.Tx) error {
		if chatID == "" {
			err := tx.QueryRow(ctx, `INSERT INTO chats (account_id, title) VALUES ($1, left($2, 80)) RETURNING id::text`,
				e.accountID, e.question).Scan(&chatID)
			if err != nil {
				return err
			}
		}
		if _, err := tx.Exec(ctx, `INSERT INTO messages (chat_id, role, content) VALUES ($1, 'user', $2)`,
			chatID, e.question); err != nil {
			return err
		}
		reply, err = saveReply(ctx, tx, chatID, e)
		return err
	})
	return chatID, reply, err
}

func saveReply(ctx context.Context, tx pgx.Tx, chatID string, e exchange) (Message, error) {
	citations := e.answer.Citations
	if citations == nil {
		citations = []assistant.Citation{}
	}
	reply, err := scanMessage(tx.QueryRow(ctx,
		`INSERT INTO messages (chat_id, role, content, status, citations, handoff)
		 VALUES ($1, 'assistant', $2, $3, $4, $5) RETURNING `+messageColumns,
		chatID, e.answer.Answer, e.answer.Status, citations, e.answer.Handoff))
	if err != nil {
		return reply, err
	}
	if _, err := tx.Exec(ctx, `UPDATE chats SET updated_at = now() WHERE id = $1`, chatID); err != nil {
		return reply, err
	}
	if !e.answer.Handoff {
		return reply, nil
	}
	_, err = tx.Exec(ctx,
		`INSERT INTO handoffs (chat_id, question) VALUES ($1, $2) ON CONFLICT (chat_id) WHERE status = 'OPEN' DO NOTHING`,
		chatID, e.question)
	return reply, err
}
