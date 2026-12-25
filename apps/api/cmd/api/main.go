// Command api serves the API, runs its migrations and adds staff accounts.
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
	if len(os.Args) == 5 && os.Args[1] == "staff" && os.Args[2] == "add" {
		return addStaff(ctx, pool, os.Args[3], os.Args[4])
	}
	if len(os.Args) > 1 {
		return errors.New(`use: api | api migrate up|down|status | api staff add <email> "<name>"`)
	}
	return serve(ctx, cfg, pool)
}

func serve(ctx context.Context, cfg config.Config, pool *pgxpool.Pool) error {
	server := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           routes.New(cfg, pool, mail.New(cfg)),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		// An answer takes several model calls, so writing one may take a while.
		WriteTimeout: 90 * time.Second,
		IdleTimeout:  60 * time.Second,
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

// addStaff makes a staff account. Staff can read internal documents, so this is only possible on the server.
func addStaff(ctx context.Context, pool *pgxpool.Pool, email, name string) error {
	password, err := readPassword()
	if err != nil {
		return err
	}
	if err := auth.AddAccount(ctx, pool, domain.SidePortal, domain.RoleStaff, email, name, password); err != nil {
		return err
	}
	fmt.Println("Staff account added:", email)
	return nil
}
