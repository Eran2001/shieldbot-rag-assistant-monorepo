package routes_test

import (
	"strings"
	"testing"
)

func TestRegisterMakesACustomer(t *testing.T) {
	w := newWorld(t)
	got := w.customer("one@example.com").expect(200, "GET", "/v1/me", "")
	if !strings.Contains(string(got.Data), `"CUSTOMER"`) {
		t.Fatalf("not a customer: %s", got.Data)
	}
	visitor := w.browser("shieldbot-portal")
	visitor.expect(409, "POST", "/v1/auth/register", `{"name":"Again","email":"ONE@example.com","password":"`+password+`"}`)
	// Nobody can register as staff.
	visitor.expect(400, "POST", "/v1/auth/register", `{"name":"X","email":"x@example.com","password":"`+password+`","role":"STAFF"}`)
	w.browser("").expect(403, "POST", "/v1/auth/login", signInBody("one@example.com", password))
}

func TestResetAPasswordByEmail(t *testing.T) {
	w := newWorld(t)
	w.customer("one@example.com")
	visitor := w.browser("shieldbot-portal")
	visitor.expect(200, "POST", "/v1/auth/forgot-password", `{"email":"one@example.com"}`)
	body := `{"token":"` + w.mail.token(t) + `","password":"new-pass-22"}`
	visitor.expect(200, "POST", "/v1/auth/reset-password", body)
	visitor.expect(400, "POST", "/v1/auth/reset-password", body)
	w.browser("shieldbot-portal").expect(401, "POST", "/v1/auth/login", signInBody("one@example.com", password))
	w.browser("shieldbot-portal").expect(200, "POST", "/v1/auth/login", signInBody("one@example.com", "new-pass-22"))
}
