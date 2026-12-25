package mail

import (
	"mime"
	netmail "net/mail"
	"strings"
	"testing"
)

func TestASinhalaSubjectArrivesAsWritten(t *testing.T) {
	from := &netmail.Address{Name: "shieldbot", Address: "no-reply@example.com"}
	subject := "බිල් අංක 01 සඳහා ලැබුණි"

	sent, err := netmail.ReadMessage(strings.NewReader(string(compose(from, Message{To: "a@example.com", Subject: subject, Body: "x"}))))
	if err != nil {
		t.Fatal(err)
	}
	raw := sent.Header.Get("Subject")
	got, err := new(mime.WordDecoder).DecodeHeader(raw)
	if err != nil || got != subject || !strings.HasPrefix(raw, "=?utf-8?") {
		t.Fatalf("subject: %q as %q %v", got, raw, err)
	}
}
