package httpx

import "net/http"

type APIError struct {
	Status  int
	Code    string
	Message string
	Fields  []FieldError
}

func (e *APIError) Error() string { return e.Code + ": " + e.Message }

func newError(status int, code, message string) *APIError {
	return &APIError{Status: status, Code: code, Message: message}
}

func BadRequest(message string) *APIError {
	return newError(http.StatusBadRequest, "BAD_REQUEST", message)
}

func Unauthorized(message string) *APIError {
	return newError(http.StatusUnauthorized, "UNAUTHORIZED", message)
}

func Forbidden(message string) *APIError {
	return newError(http.StatusForbidden, "FORBIDDEN", message)
}

func NotFound(message string) *APIError {
	return newError(http.StatusNotFound, "NOT_FOUND", message)
}

func Conflict(message string) *APIError {
	return newError(http.StatusConflict, "CONFLICT", message)
}

func TooMany() *APIError {
	return newError(http.StatusTooManyRequests, "TOO_MANY_ATTEMPTS", "Too many tries. Wait a while and try again.")
}

func Suspended() *APIError {
	return newError(http.StatusForbidden, "SUSPENDED", "This account is suspended")
}

func MustChangePassword() *APIError {
	return newError(http.StatusForbidden, "PASSWORD_CHANGE_REQUIRED", "Set your own password first")
}

func Invalid(fields ...FieldError) *APIError {
	err := newError(http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Check the details and try again")
	err.Fields = fields
	return err
}
