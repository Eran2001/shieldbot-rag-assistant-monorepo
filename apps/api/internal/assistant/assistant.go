// Package assistant calls the AI service. It is the only place that knows its address and key.
package assistant

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type Question struct {
	Question string    `json:"question"`
	History  []Message `json:"history"`
	// Mode decides which documents may be read. It comes from the signed-in role, never from the request.
	Mode string `json:"mode"`
}

type Citation struct {
	DocID   string `json:"doc_id"`
	Title   string `json:"title"`
	Section string `json:"section"`
	Text    string `json:"text"`
}

type Answer struct {
	Status    string     `json:"status"`
	Answer    string     `json:"answer"`
	Citations []Citation `json:"citations"`
	Handoff   bool       `json:"handoff"`
}

type Client struct {
	url  string
	key  string
	http *http.Client
}

func New(url, key string) *Client {
	return &Client{url: url, key: key, http: &http.Client{Timeout: 75 * time.Second}}
}

func (c *Client) Ask(ctx context.Context, question Question) (Answer, error) {
	var answer Answer
	body, err := json.Marshal(question)
	if err != nil {
		return answer, err
	}
	request, err := http.NewRequestWithContext(ctx, http.MethodPost, c.url+"/answer", bytes.NewReader(body))
	if err != nil {
		return answer, err
	}
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("X-Internal-Key", c.key)
	response, err := c.http.Do(request)
	if err != nil {
		return answer, fmt.Errorf("call the AI service: %w", err)
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK {
		return answer, fmt.Errorf("the AI service answered %d", response.StatusCode)
	}
	if err := json.NewDecoder(response.Body).Decode(&answer); err != nil {
		return answer, fmt.Errorf("read the AI answer: %w", err)
	}
	return answer, nil
}
