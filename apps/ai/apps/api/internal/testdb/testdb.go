// Package testdb gives each test its own migrated schema in a real database.
package testdb

import (
	"context"
	"crypto/rand"
	"os"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/pressly/goose/v3"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/database"
)

func url() string {
	if value := os.Getenv("TEST_DATABASE_URL"); value != "" {
		return value
	}
	return "postgres:///shieldbot_test"
}

// New skips when no database is reachable. REQUIRE_TEST_DB=1 makes that a failure, for CI.
func New(t *testing.T) *pgxpool.Pool {
	t.Helper()
	ctx := context.Background()
	admin, err := database.Connect(ctx, url())
	if err != nil {
		if os.Getenv("REQUIRE_TEST_DB") == "1" {
			t.Fatalf("no test database: %v", err)
		}
		t.Skipf("no test database: %v", err)
	}
	schema := "test_" + strings.ToLower(rand.Text()[:12])
	if _, err := admin.Exec(ctx, "CREATE SCHEMA "+schema); err != nil {
		t.Fatal(err)
	}
	config, err := pgxpool.ParseConfig(url())
	if err != nil {
		t.Fatal(err)
	}
	config.ConnConfig.RuntimeParams["search_path"] = schema
	pool, err := pgxpool.NewWithConfig(ctx, config)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		pool.Close()
		_, _ = admin.Exec(ctx, "DROP SCHEMA "+schema+" CASCADE")
		admin.Close()
	})
	goose.SetLogger(goose.NopLogger())
	if err := database.Migrate(ctx, pool, "up"); err != nil {
		t.Fatal(err)
	}
	return pool
}
