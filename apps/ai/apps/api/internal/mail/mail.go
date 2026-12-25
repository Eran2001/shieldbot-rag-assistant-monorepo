// Package mail sends the few emails the system needs: invites and password resets.
package mail

import (
	"context"
	"fmt"
	"log/slog"
	"mime"
	"net"
	netmail "net/mail"
	"net/smtp"
	"strings"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/config"
)

type Message struct{ To, Subject, Body string }

type Sender interface {
	Send(ctx context.Context, message Message) error
}

// New sends through SMTP when it is set up. Without it, development prints the message, link and all.
func New(cfg config.Config) Sender {
	if cfg.SMTPHost == "" {
		return logSender{}
	}
	return smtpSender{cfg}
}

type logSender struct{}

func (logSender) Send(_ context.Context, m Message) error {
	slog.Info("email not sent, no SMTP set up", "to", m.To, "subject", m.Subject, "body", m.Body)
	return nil
}

type smtpSender struct{ cfg config.Config }

func (s smtpSender) Send(_ context.Context, m Message) error {
	if strings.ContainsAny(m.To+m.Subject, "\r\n") {
		return fmt.Errorf("an address or subject holds a line break")
	}
	from, err := netmail.ParseAddress(s.cfg.MailFrom)
	if err != nil {
		return fmt.Errorf("MAIL_FROM: %w", err)
	}
	auth := smtp.PlainAuth("", s.cfg.SMTPUser, s.cfg.SMTPPassword, s.cfg.SMTPHost)
	address := net.JoinHostPort(s.cfg.SMTPHost, s.cfg.SMTPPort)
	return smtp.SendMail(address, auth, from.Address, []string{m.To}, compose(from, m))
}

// compose writes the whole email. A Sinhala subject or name is encoded, or it arrives as broken letters.
func compose(from *netmail.Address, m Message) []byte {
	return []byte("From: " + from.String() + "\r\nTo: " + m.To +
		"\r\nSubject: " + mime.QEncoding.Encode("utf-8", m.Subject) +
		"\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8" +
		"\r\nContent-Transfer-Encoding: 8bit\r\n\r\n" + m.Body)
}
