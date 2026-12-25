// Package validate holds the field checks shared by the handlers.
package validate

import (
	"net/mail"
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/httpx"
)

var phone = regexp.MustCompile(`^\+[1-9][0-9]{7,14}$`)

// Fields collects every problem, so a form can show them together.
type Fields []httpx.FieldError

func (f *Fields) add(field, message string) {
	*f = append(*f, httpx.FieldError{Field: field, Message: message})
}

// Err is nil when every check passed.
func (f Fields) Err() error {
	if len(f) == 0 {
		return nil
	}
	return httpx.Invalid(f...)
}

// labels are the names the forms use. A field's message is often shown on its own, so it names the field.
// Add the project's own fields here.
var labels = map[string]string{
	"address": "Address", "city": "City", "email": "Email", "name": "Name", "notes": "Notes",
	"note": "Note", "phone": "Phone number", "question": "Question", "reason": "Reason", "title": "Title",
}

func label(field string) string {
	if name, ok := labels[field]; ok {
		return name
	}
	return "This"
}

// Text checks the length in letters, not bytes, so Sinhala is measured fairly.
func (f *Fields) Text(field, value string, least, most int) {
	length := utf8.RuneCountInString(strings.TrimSpace(value))
	if length < least {
		f.add(field, label(field)+" is required")
	} else if length > most {
		f.add(field, label(field)+" is too long")
	}
}

func (f *Fields) Email(field, value string) {
	address, err := mail.ParseAddress(value)
	if err != nil || address.Address != value || len(value) > 254 {
		f.add(field, "Enter a valid email address")
	}
}

// NoGmail is shown wherever a Gmail address is refused.
const NoGmail = "Gmail addresses are not allowed. Use a work email"

// IsGmail: nobody signs in with one. Customers and a business's contact email may still be Gmail.
func IsGmail(email string) bool {
	domain := strings.ToLower(email[strings.LastIndex(email, "@")+1:])
	return domain == "gmail.com" || domain == "googlemail.com"
}

// LoginEmail is an address someone will sign in with.
func (f *Fields) LoginEmail(field, value string) {
	f.Email(field, value)
	f.Require(field, !IsGmail(value), NoGmail)
}

func (f *Fields) Phone(field, value string) {
	if !phone.MatchString(value) {
		f.add(field, "Enter the phone number like +94700000012")
	}
}

// The portal's own rule for a number typed by hand, such as `077 123 4567`.
var typedPhone = regexp.MustCompile(`^\+?[0-9 ()-]{7,20}$`)

func (f *Fields) TypedPhone(field, value string) {
	if !typedPhone.MatchString(value) {
		f.add(field, "Enter a phone number, such as +94 77 123 4567")
	}
}

func (f *Fields) Password(field, value string) {
	letter := strings.IndexFunc(value, unicode.IsLetter) >= 0
	number := strings.IndexFunc(value, unicode.IsDigit) >= 0
	if utf8.RuneCountInString(value) < 8 || len(value) > 200 || !letter || !number {
		f.add(field, "Use at least 8 characters, with letters and numbers")
	}
}

func (f *Fields) Require(field string, ok bool, message string) {
	if !ok {
		f.add(field, message)
	}
}
