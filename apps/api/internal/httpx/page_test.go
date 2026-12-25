package httpx

import (
	"errors"
	"net/http/httptest"
	"testing"
)

func TestReadPageDefaultsAndLimits(t *testing.T) {
	cases := []struct {
		query   string
		want    Page
		invalid []string
	}{
		{"", Page{Number: 1, Size: 20}, nil},
		{"?page=3&pageSize=50", Page{Number: 3, Size: 50}, nil},
		{"?pageSize=100", Page{Number: 1, Size: 100}, nil},
		{"?page=0", Page{}, []string{"page"}},
		{"?page=abc", Page{}, []string{"page"}},
		{"?page=99999999999999999", Page{}, []string{"page"}},
		{"?pageSize=101", Page{}, []string{"pageSize"}},
		{"?pageSize=0&page=-1", Page{}, []string{"page", "pageSize"}},
	}
	for _, c := range cases {
		got, err := ReadPage(httptest.NewRequest("GET", "/x"+c.query, nil))
		if len(c.invalid) == 0 {
			if err != nil || got != c.want {
				t.Errorf("%q: got %+v, %v; want %+v", c.query, got, err, c.want)
			}
			continue
		}
		var apiErr *APIError
		if !errors.As(err, &apiErr) || apiErr.Status != 422 || len(apiErr.Fields) != len(c.invalid) {
			t.Errorf("%q: want 422 on %v, got %v", c.query, c.invalid, err)
			continue
		}
		for i, field := range c.invalid {
			if apiErr.Fields[i].Field != field {
				t.Errorf("%q: field %d = %q, want %q", c.query, i, apiErr.Fields[i].Field, field)
			}
		}
	}
}

func TestPageOffset(t *testing.T) {
	if got := (Page{Number: 3, Size: 20}).Offset(); got != 40 {
		t.Errorf("offset = %d, want 40", got)
	}
}
