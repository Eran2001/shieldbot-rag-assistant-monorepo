package routes_test

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"github.com/Eran2001/shieldbot-rag-assistant-monorepo/apps/api/internal/assistant"
)

// fakeAI stands in for the AI service and remembers what it was asked. A question holding "angry" needs a person.
type fakeAI struct {
	server *httptest.Server
	lock   sync.Mutex
	asked  []assistant.Question
	keys   []string
	down   bool
}

func newFakeAI(t *testing.T) *fakeAI {
	f := &fakeAI{}
	f.server = httptest.NewServer(http.HandlerFunc(f.answer))
	t.Cleanup(f.server.Close)
	return f
}

func (f *fakeAI) answer(w http.ResponseWriter, r *http.Request) {
	f.lock.Lock()
	defer f.lock.Unlock()
	var q assistant.Question
	_ = json.NewDecoder(r.Body).Decode(&q)
	f.asked = append(f.asked, q)
	f.keys = append(f.keys, r.Header.Get("X-Internal-Key"))
	if f.down {
		w.WriteHeader(http.StatusBadGateway)
		return
	}
	_ = json.NewEncoder(w).Encode(assistant.Answer{
		Status: "answered", Answer: "Sample answer", Handoff: strings.Contains(q.Question, "angry"),
		Citations: []assistant.Citation{{DocID: "D1", Title: "Policy", Section: "Claims", Text: "Sample text"}},
	})
}
