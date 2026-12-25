// Command api serves the API, runs its migrations and adds the first platform owner.
package main

import (
	"bufio"
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/term"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/auth"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/config"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/database"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/mail"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/routes"
)

func main() {
	if err := run(); err != nil {
		slog.Error("api stopped", "error", err)
		os.Exit(1)
	}
}

func run() error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	pool, err := database.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer pool.Close()
	if len(os.Args) == 3 && os.Args[1] == "migrate" {
		return database.Migrate(ctx, pool, os.Args[2])
	}
	if len(os.Args) == 5 && os.Args[1] == "owner" && os.Args[2] == "add" {
		return addOwner(ctx, pool, os.Args[3], os.Args[4])
	}
	if len(os.Args) == 5 && os.Args[1] == "user" && os.Args[2] == "add" {
		return addPortalAdmin(ctx, pool, os.Args[3], os.Args[4])
	}
	if len(os.Args) > 1 {
		return errors.New(`use: api | api migrate up|down|status | api owner add <email> "<name>" | api user add <email> "<name>"`)
	}
	return serve(ctx, cfg, pool)
}

func serve(ctx context.Context, cfg config.Config, pool *pgxpool.Pool) error {
	server := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           routes.New(cfg, pool, mail.New(cfg)),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}
	failed := make(chan error, 1)
	go func() {
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			failed <- err
		}
	}()
	slog.Info("api listening", "port", cfg.Port)
	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		return server.Shutdown(shutdownCtx)
	}
}

// readPassword hides what is typed. It is never taken from the command line, which is kept in history.
func readPassword() (string, error) {
	fmt.Print("Password (8+ characters, letters and numbers): ")
	if term.IsTerminal(int(os.Stdin.Fd())) {
		typed, err := term.ReadPassword(int(os.Stdin.Fd()))
		fmt.Println()
		return string(typed), err
	}
	line, err := bufio.NewReader(os.Stdin).ReadString('\n')
	return strings.TrimRight(line, "\r\n"), err
}

func addOwner(ctx context.Context, pool *pgxpool.Pool, email, name string) error {
	password, err := readPassword()
	if err != nil {
		return err
	}
	if err := auth.AddPlatformOwner(ctx, pool, email, name, password); err != nil {
		return err
	}
	fmt.Println("Owner added:", email)
	return nil
}

// addPortalAdmin makes the first Admin of the portal, so someone can sign in before the team page exists.
func addPortalAdmin(ctx context.Context, pool *pgxpool.Pool, email, name string) error {
	password, err := readPassword()
	if err != nil {
		return err
	}
	if err := auth.AddAccount(ctx, pool, domain.SidePortal, domain.RoleAdmin, email, name, password); err != nil {
		return err
	}
	fmt.Println("Portal admin added:", email)
	return nil
}
