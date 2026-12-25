package auth

import (
	"context"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
)

const attemptWindow = 15 * time.Minute

type limit struct {
	key  string
	most int
}

// limitsFor guards one account from one address, one account, and one address.
func limitsFor(email, ip string) []limit {
	email = strings.ToLower(email)
	return []limit{{"pair:" + email + "|" + ip, 5}, {"account:" + email, 20}, {"ip:" + ip, 50}}
}

func tooMany(ctx context.Context, pool *pgxpool.Pool, limits []limit) (bool, error) {
	for _, l := range limits {
		var count int
		err := pool.QueryRow(ctx, `SELECT count(*) FROM sign_in_attempts WHERE key = $1 AND at > $2`,
			l.key, time.Now().Add(-attemptWindow)).Scan(&count)
		if err != nil || count >= l.most {
			return count >= l.most, err
		}
	}
	return false, nil
}

func countAttempt(ctx context.Context, pool *pgxpool.Pool, limits []limit) error {
	for _, l := range limits {
		if _, err := pool.Exec(ctx, `INSERT INTO sign_in_attempts (key) VALUES ($1)`, l.key); err != nil {
			return err
		}
	}
	_, err := pool.Exec(ctx, `DELETE FROM sign_in_attempts WHERE at < $1`, time.Now().Add(-24*time.Hour))
	return err
}

// Throttle counts one more of something anyone may do, and refuses past the limit in 15 minutes.
func Throttle(ctx context.Context, pool *pgxpool.Pool, key string, most int) error {
	limits := []limit{{key, most}}
	blocked, err := tooMany(ctx, pool, limits)
	if err != nil {
		return err
	}
	if blocked {
		return httpx.TooMany()
	}
	return countAttempt(ctx, pool, limits)
}

func clearAttempts(ctx context.Context, pool *pgxpool.Pool, limits []limit) error {
	_, err := pool.Exec(ctx, `DELETE FROM sign_in_attempts WHERE key = $1`, limits[0].key)
	return err
}
