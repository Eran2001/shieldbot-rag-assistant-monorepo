package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"time"

	"github.com/jackc/pgx/v5"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
)

const (
	InviteLasts = 72 * time.Hour
	ResetLasts  = time.Hour
)

// NewToken returns a random token to hand out, and the hash to keep.
func NewToken() (token, hash string, err error) {
	raw := make([]byte, 32)
	if _, err = rand.Read(raw); err != nil {
		return "", "", err
	}
	token = base64.RawURLEncoding.EncodeToString(raw)
	return token, HashToken(token), nil
}

func HashToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}

// IssueLink replaces any earlier link of the same kind, so only the newest one works.
func IssueLink(ctx context.Context, tx pgx.Tx, accountID, purpose string, lasts time.Duration) (string, error) {
	token, hash, err := NewToken()
	if err != nil {
		return "", err
	}
	if _, err := tx.Exec(ctx, `DELETE FROM auth_tokens WHERE account_id = $1 AND purpose = $2`, accountID, purpose); err != nil {
		return "", err
	}
	_, err = tx.Exec(ctx,
		`INSERT INTO auth_tokens (token_hash, account_id, purpose, expires_at) VALUES ($1, $2, $3, $4)`,
		hash, accountID, purpose, time.Now().Add(lasts))
	return token, err
}

// useLink marks a link as used and says whose it was. It works once.
func useLink(ctx context.Context, tx pgx.Tx, token, purpose string, side domain.Side) (string, error) {
	var accountID string
	err := tx.QueryRow(ctx,
		`UPDATE auth_tokens t SET used_at = now()
		 FROM accounts a
		 WHERE t.token_hash = $1 AND t.purpose = $2 AND t.used_at IS NULL AND t.expires_at > now()
		   AND a.id = t.account_id AND a.side = $3 AND a.status = 'ACTIVE'
		 RETURNING a.id::text`, HashToken(token), purpose, string(side)).Scan(&accountID)
	if err == pgx.ErrNoRows {
		return "", httpx.BadRequest("This link no longer works. Ask for a new one.")
	}
	return accountID, err
}
