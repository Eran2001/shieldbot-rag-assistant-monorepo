// Package config reads the environment and refuses to start in production with unsafe values.
package config

import (
	"errors"
	"os"
	"strings"
)

type Config struct {
	Env          string
	Port         string
	DatabaseURL  string
	CORSOrigins  []string
	CookieDomain string
	PortalURL    string
	TrustProxy   bool
	SMTPHost     string
	SMTPPort     string
	SMTPUser     string
	SMTPPassword string
	MailFrom     string
	// AIURL is the AI service, which only this API may call, with InternalKey.
	AIURL       string
	InternalKey string
}

func (c Config) IsProduction() bool { return c.Env == "production" }

func get(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}

// Load reads every key. Add a new one here, in `.env.example` and in `scripts/dev-api.sh`.
func Load() (Config, error) {
	cfg := Config{
		// Production unless told otherwise, so a server set up in a hurry never prints reset links.
		Env:          get("APP_ENV", "production"),
		Port:         get("API_PORT", "8080"),
		DatabaseURL:  get("DATABASE_URL", "postgres:///shieldbot_dev"),
		CORSOrigins:  strings.Split(get("CORS_ORIGINS", "http://localhost:5174"), ","),
		CookieDomain: get("COOKIE_DOMAIN", ""),
		PortalURL:    strings.TrimRight(get("PORTAL_URL", "http://localhost:5174"), "/"),
		TrustProxy:   get("TRUST_PROXY", "") == "true",
		SMTPHost:     get("SMTP_HOST", ""),
		SMTPPort:     get("SMTP_PORT", "587"),
		SMTPUser:     get("SMTP_USER", ""),
		SMTPPassword: os.Getenv("SMTP_PASSWORD"),
		MailFrom:     get("MAIL_FROM", ""),
		AIURL:        strings.TrimRight(get("AI_URL", "http://127.0.0.1:8000"), "/"),
		InternalKey:  get("INTERNAL_API_KEY", ""),
	}
	return cfg, cfg.check()
}

func (c Config) check() error {
	if c.InternalKey == "" {
		return errors.New("INTERNAL_API_KEY is missing: the AI service would refuse every question")
	}
	if !c.IsProduction() {
		return nil
	}
	if c.SMTPHost == "" || c.MailFrom == "" {
		return errors.New("production needs SMTP_HOST and MAIL_FROM, or reset links would never arrive")
	}
	for _, address := range append([]string{c.PortalURL}, c.CORSOrigins...) {
		if !strings.HasPrefix(address, "https://") {
			return errors.New("production addresses must start with https://: " + address)
		}
	}
	return nil
}
