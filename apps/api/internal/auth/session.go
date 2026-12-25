package auth

import (
	"context"
	"net/http"
	"strings"
	"time"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/config"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
)

const (
	idleLimit    = 12 * time.Hour
	rememberFor  = 30 * 24 * time.Hour
	sessionLasts = 7 * 24 * time.Hour
)

// CookieName is different for each side, so signing in to one app never signs in to the other.
func CookieName(side domain.Side) string {
	return "shieldbot_" + strings.ToLower(string(side)) + "_session"
}

func (s *Store) startSession(ctx context.Context, userID string, remember bool) (string, time.Time, error) {
	token, hash, err := NewToken()
	if err != nil {
		return "", time.Time{}, err
	}
	lasts := sessionLasts
	if remember {
		lasts = rememberFor
	}
	expires := time.Now().Add(lasts)
	_, err = s.pool.Exec(ctx,
		`INSERT INTO sessions (token_hash, account_id, remember, expires_at) VALUES ($1, $2, $3, $4)`,
		hash, userID, remember, expires)
	if err != nil {
		return "", time.Time{}, err
	}
	_, err = s.pool.Exec(ctx, `UPDATE accounts SET last_sign_in_at = now() WHERE id = $1`, userID)
	return token, expires, err
}

// bySession finds who a cookie belongs to, and keeps the session awake.
func (s *Store) bySession(ctx context.Context, token string, side domain.Side) (User, error) {
	row := s.pool.QueryRow(ctx,
		`WITH live AS (
		   UPDATE sessions SET last_seen_at = now()
		   WHERE token_hash = $1 AND expires_at > now() AND (remember OR last_seen_at > $2)
		   RETURNING account_id
		 )
		 SELECT `+userColumns+` FROM live
		 JOIN accounts a ON a.id = live.account_id
		 WHERE a.status = 'ACTIVE' AND a.side = $3`,
		HashToken(token), time.Now().Add(-idleLimit), string(side))
	return scanUser(row)
}

func sessionCookie(cfg config.Config, side domain.Side, value string, expires time.Time) *http.Cookie {
	cookie := &http.Cookie{
		Name: CookieName(side), Value: value, Path: "/", Domain: cfg.CookieDomain, Expires: expires,
		HttpOnly: true, Secure: cfg.IsProduction(), SameSite: http.SameSiteLaxMode,
	}
	if value == "" {
		cookie.MaxAge = -1
	}
	return cookie
}
