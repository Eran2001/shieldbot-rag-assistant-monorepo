// Package httpx holds the one response shape, the errors and the shared middleware.
package httpx

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
)

type FieldError struct {
	Field   string `json:"field"`
	Message string `json:"message"`
}

type envelope struct {
	Code      string       `json:"code"`
	Data      any          `json:"data,omitempty"`
	Errors    []FieldError `json:"errors,omitempty"`
	Message   string       `json:"message"`
	RequestID string       `json:"requestId"`
}

func write(w http.ResponseWriter, r *http.Request, status int, body envelope) {
	body.RequestID = RequestIDFrom(r.Context())
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		slog.Error("write response", "error", err)
	}
}

func One(w http.ResponseWriter, r *http.Request, data any) {
	write(w, r, http.StatusOK, envelope{Code: "OK", Message: "OK", Data: data})
}

func List[T any](w http.ResponseWriter, r *http.Request, result []T, total int) {
	if result == nil {
		result = []T{}
	}
	One(w, r, map[string]any{"result": result, "total": total})
}

// ListWith is a List with more beside it, such as the count behind each tab.
func ListWith[T any](w http.ResponseWriter, r *http.Request, result []T, total int, extra map[string]any) {
	if result == nil {
		result = []T{}
	}
	data := map[string]any{"result": result, "total": total}
	for key, value := range extra {
		data[key] = value
	}
	One(w, r, data)
}

func Created(w http.ResponseWriter, r *http.Request, id string) {
	data := map[string]any{"message": "success", "id": id}
	write(w, r, http.StatusCreated, envelope{Code: "OK", Message: "OK", Data: data})
}

func Done(w http.ResponseWriter, r *http.Request) {
	One(w, r, map[string]any{"message": "success"})
}

func Fail(w http.ResponseWriter, r *http.Request, status int, code, message string, fields ...FieldError) {
	write(w, r, status, envelope{Code: code, Message: message, Errors: fields})
}

// Handle sends known errors to the client; everything else is logged and hidden.
func Handle(w http.ResponseWriter, r *http.Request, err error) {
	var apiErr *APIError
	if errors.As(err, &apiErr) {
		Fail(w, r, apiErr.Status, apiErr.Code, apiErr.Message, apiErr.Fields...)
		return
	}
	if errors.Is(err, context.Canceled) {
		return // the browser left, nobody is waiting
	}
	slog.Error("request failed", "error", err, "path", r.URL.Path, "requestId", RequestIDFrom(r.Context()))
	Fail(w, r, http.StatusInternalServerError, "INTERNAL_ERROR", "Something went wrong. Please try again.")
}
