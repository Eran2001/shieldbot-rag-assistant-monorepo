package routes_test

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"regexp"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/auth"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/config"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/domain"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/mail"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/routes"
	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/testdb"
)

const password = "sample-pass-1"

// outbox catches every email, so a test can read the link in it.
type outbox struct {
	lock sync.Mutex
	sent []mail.Message
}

func (o *outbox) Send(_ context.Context, m mail.Message) error {
	o.lock.Lock()
	defer o.lock.Unlock()
	o.sent = append(o.sent, m)
	return nil
}

func (o *outbox) count() int {
	o.lock.Lock()
	defer o.lock.Unlock()
	return len(o.sent)
}

var tokenInLink = regexp.MustCompile(`token=([A-Za-z0-9_-]+)`)

// token reads the link out of the newest email.
func (o *outbox) token(t *testing.T) string {
	t.Helper()
	for range 100 {
		o.lock.Lock()
		for i := len(o.sent) - 1; i >= 0; i-- {
			if found := tokenInLink.FindStringSubmatch(o.sent[i].Body); found != nil {
				o.lock.Unlock()
				return found[1]
			}
		}
		o.lock.Unlock()
		time.Sleep(10 * time.Millisecond)
	}
	t.Fatal("no email with a link was sent")
	return ""
}

// world is one API on a fresh database, with one platform owner and one portal admin.
type world struct {
	t      *testing.T
	pool   *pgxpool.Pool
	mail   *outbox
	server *httptest.Server
}

func newWorld(t *testing.T) *world {
	pool := testdb.New(t)
	box := &outbox{}
	cfg := config.Config{Env: "development", PortalURL: "http://portal.test", AdminURL: "http://admin.test"}
	server := httptest.NewServer(routes.New(cfg, pool, box))
	t.Cleanup(server.Close)
	ctx := context.Background()
	if err := auth.AddPlatformOwner(ctx, pool, "owner@example.com", "Platform Owner", password); err != nil {
		t.Fatal(err)
	}
	if err := auth.AddAccount(ctx, pool, domain.SidePortal, domain.RoleAdmin, "admin@example.com", "Sample Admin", password); err != nil {
		t.Fatal(err)
	}
	return &world{t: t, pool: pool, mail: box, server: server}
}

// addPortalUser makes a portal account of another role.
func (w *world) addPortalUser(role domain.Role, email string) {
	w.t.Helper()
	if err := auth.AddAccount(context.Background(), w.pool, domain.SidePortal, role, email, "Sample "+string(role), password); err != nil {
		w.t.Fatal(err)
	}
}

// browser keeps its own cookies, like one person's browser.
type browser struct {
	w      *world
	client *http.Client
	header string
}

func (w *world) browser(header string) *browser {
	jar, _ := cookiejar.New(nil)
	return &browser{w: w, client: &http.Client{Jar: jar}, header: header}
}

type reply struct {
	status int
	Code   string          `json:"code"`
	Data   json.RawMessage `json:"data"`
}

func (b *browser) do(method, path, body string) reply {
	b.w.t.Helper()
	request, err := http.NewRequest(method, b.w.server.URL+path, strings.NewReader(body))
	if err != nil {
		b.w.t.Fatal(err)
	}
	if b.header != "" {
		request.Header.Set("X-Requested-With", b.header)
	}
	response, err := b.client.Do(request)
	if err != nil {
		b.w.t.Fatal(err)
	}
	defer response.Body.Close()
	out := reply{status: response.StatusCode}
	raw, _ := io.ReadAll(response.Body)
	_ = json.Unmarshal(raw, &out)
	return out
}

// expect makes a call and fails the test unless it answers with the status.
func (b *browser) expect(status int, method, path, body string) reply {
	b.w.t.Helper()
	got := b.do(method, path, body)
	if got.status != status {
		b.w.t.Fatalf("%s %s: got %d %s, want %d", method, path, got.status, got.Code, status)
	}
	return got
}

func signInBody(email, secret string) string {
	return `{"email":"` + email + `","password":"` + secret + `"}`
}

// portalAs signs in to the portal as someone made with addPortalUser (or admin@example.com).
func (w *world) portalAs(email string) *browser {
	b := w.browser("shieldbot-portal")
	b.expect(200, "POST", "/v1/auth/login", signInBody(email, password))
	return b
}

func (w *world) platformOwner() *browser {
	b := w.browser("shieldbot-admin")
	b.expect(200, "POST", "/v1/admin/auth/login", signInBody("owner@example.com", password))
	return b
}
