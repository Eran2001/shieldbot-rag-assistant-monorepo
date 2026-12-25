package httpx

import (
	"net/http"
	"strconv"
	"strings"
)

// Every list that can grow is paged on the server: ?page=1&pageSize=20. The answer is { result, total } where
// total is how many rows match the filters in all, so the frontend can draw the page buttons.
const (
	DefaultPageSize = 20
	MaxPageSize     = 100
)

// Page says which slice of a list the caller asked for.
type Page struct {
	Number int
	Size   int
}

// Limit is the row count for SQL LIMIT.
func (p Page) Limit() int { return p.Size }

// Offset is the row count to skip for SQL OFFSET.
func (p Page) Offset() int { return (p.Number - 1) * p.Size }

// maxPageNumber keeps the offset well inside a whole number.
const maxPageNumber = 1_000_000

// ReadPage reads ?page= and ?pageSize=. Missing values give page 1 with DefaultPageSize rows. A value that is
// not a whole number, is below 1, or is above its limit is a 422 on that field.
func ReadPage(r *http.Request) (Page, error) {
	page := Page{Number: 1, Size: DefaultPageSize}
	var problems []FieldError

	read := func(name string, into *int, highest int) {
		raw := strings.TrimSpace(r.URL.Query().Get(name))
		if raw == "" {
			return
		}
		value, err := strconv.Atoi(raw)
		if err != nil || value < 1 || value > highest {
			problems = append(problems, FieldError{Field: name, Message: "Use a whole number from 1 to " + strconv.Itoa(highest)})
			return
		}
		*into = value
	}
	read("page", &page.Number, maxPageNumber)
	read("pageSize", &page.Size, MaxPageSize)

	if len(problems) > 0 {
		return Page{}, Invalid(problems...)
	}
	return page, nil
}
