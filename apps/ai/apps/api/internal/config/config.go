// Package config reads the environment and refuses to start in production with unsafe values.
package config

import (
	"errors"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	Env          string
	Port         string
	DatabaseURL  string
	CORSOrigins  []string
	CookieDomain string
	PortalURL    string
	AdminURL     string
	TrustProxy   bool
	SMTPHost     string
	SMTPPort     string
	SMTPUser     string
	SMTPPassword string
	MailFrom     string
	// DataKey encrypts private data (see internal/secret). 32 bytes in base64.
	DataKey     string
	SMSUserID   string
	SMSAPIKey   string
	SMSSenderID string
	// Who the platform's own news goes to, such as a demo request or a low SMS balance. Either may be empty.
	NotifyEmail string
	NotifyPhone string
	// The SMS credit, in rupees, below which the owner is warned.
	SMSLowBalance float64
	// Outside production, the only numbers that are really texted.
	SMSTestNumbers []string
}

func (c Config) IsProduction() bool { return c.Env == "production" }

func get(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}

// Load reads every key. Add a new one here, in `.env.example`, in `docs/env-guide.md` and in `scripts/dev-api.sh`.
func Load() (Config, error) {
	cfg := Config{
		// Production unless told otherwise, so a server set up in a hurry never prints invite links.
		Env:            get("APP_ENV", "production"),
		Port:           get("API_PORT", "8080"),
		DatabaseURL:    get("DATABASE_URL", "postgres:///shieldbot_dev"),
		CORSOrigins:    strings.Split(get("CORS_ORIGINS", "http://localhost:5174,http://localhost:5175"), ","),
		CookieDomain:   get("COOKIE_DOMAIN", ""),
		PortalURL:      strings.TrimRight(get("PORTAL_URL", "http://localhost:5174"), "/"),
		AdminURL:       strings.TrimRight(get("ADMIN_URL", "http://localhost:5175"), "/"),
		TrustProxy:     get("TRUST_PROXY", "") == "true",
		SMTPHost:       get("SMTP_HOST", ""),
		SMTPPort:       get("SMTP_PORT", "587"),
		SMTPUser:       get("SMTP_USER", ""),
		SMTPPassword:   os.Getenv("SMTP_PASSWORD"),
		MailFrom:       get("MAIL_FROM", ""),
		DataKey:        get("DATA_KEY", ""),
		SMSUserID:      get("SMS_USER_ID", ""),
		SMSAPIKey:      get("SMS_API_KEY", ""),
		SMSSenderID:    get("SMS_SENDER_ID", ""),
		NotifyEmail:    get("NOTIFY_EMAIL", ""),
		NotifyPhone:    get("NOTIFY_PHONE", ""),
		SMSTestNumbers: strings.Split(get("SMS_TEST_NUMBERS", ""), ","),
	}
	low, err := strconv.ParseFloat(get("SMS_LOW_BALANCE", "500"), 64)
	if err != nil || low < 0 {
		return cfg, errors.New("SMS_LOW_BALANCE must be an amount in rupees, such as 500")
	}
	cfg.SMSLowBalance = low
	return cfg, cfg.check()
}

func (c Config) check() error {
	if !c.IsProduction() {
		return nil
	}
	if c.SMTPHost == "" || c.MailFrom == "" {
		return errors.New("production needs SMTP_HOST and MAIL_FROM, or invites would never arrive")
	}
	for _, address := range append([]string{c.PortalURL, c.AdminURL}, c.CORSOrigins...) {
		if !strings.HasPrefix(address, "https://") {
			return errors.New("production addresses must start with https://: " + address)
		}
	}
	return nil
}
