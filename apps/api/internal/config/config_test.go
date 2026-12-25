package config

import "testing"

func TestUnsafeSetupsAreRefused(t *testing.T) {
	if (Config{Env: "development"}).check() == nil {
		t.Fatal("started without an internal key")
	}
	production := Config{Env: "production", InternalKey: "k", SMTPHost: "smtp", MailFrom: "a@b.c", PortalURL: "http://x"}
	if production.check() == nil {
		t.Fatal("production started on a plain http address")
	}
}
