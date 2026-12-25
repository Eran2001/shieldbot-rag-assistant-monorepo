package routes_test

import (
	"encoding/json"
	"strings"
	"testing"
)

func startChat(t *testing.T, b *browser, question string) string {
	t.Helper()
	got := b.expect(200, "POST", "/v1/chats", `{"question":"`+question+`"}`)
	var data struct {
		ChatID string `json:"chatId"`
	}
	if err := json.Unmarshal(got.Data, &data); err != nil || data.ChatID == "" {
		t.Fatalf("no chat id in %s", got.Data)
	}
	return data.ChatID
}

func TestTheRoleDecidesTheMode(t *testing.T) {
	w := newWorld(t)
	customer := w.customer("one@example.com")
	startChat(t, customer, "What is covered?")
	startChat(t, w.staff(), "What is covered?")
	if w.ai.asked[0].Mode != "customer" || w.ai.asked[1].Mode != "staff" {
		t.Fatalf("modes were %q and %q", w.ai.asked[0].Mode, w.ai.asked[1].Mode)
	}
	if w.ai.keys[0] != "test-key" {
		t.Fatal("the internal key was not sent")
	}
	// Asking for a mode is refused: the body takes a question and nothing else.
	customer.expect(400, "POST", "/v1/chats", `{"question":"Hi","mode":"staff"}`)
}

func TestAFollowUpCarriesTheHistory(t *testing.T) {
	w := newWorld(t)
	customer := w.customer("one@example.com")
	id := startChat(t, customer, "First question")
	customer.expect(200, "POST", "/v1/chats/"+id+"/messages", `{"question":"And then?"}`)
	history := w.ai.asked[1].History
	if len(history) != 2 || history[0].Content != "First question" || history[1].Role != "assistant" {
		t.Fatalf("history was %+v", history)
	}
	got := customer.expect(200, "GET", "/v1/chats/"+id, "")
	if strings.Count(string(got.Data), `"role"`) != 4 || !strings.Contains(string(got.Data), `"Claims"`) {
		t.Fatalf("the chat was not kept with its sources: %s", got.Data)
	}
}

func TestAChatBelongsToOnePerson(t *testing.T) {
	w := newWorld(t)
	id := startChat(t, w.customer("one@example.com"), "Mine")
	other := w.customer("two@example.com")
	other.expect(404, "GET", "/v1/chats/"+id, "")
	other.expect(404, "POST", "/v1/chats/"+id+"/messages", `{"question":"Show me"}`)
	w.browser("shieldbot-portal").expect(401, "GET", "/v1/chats", "")
}

func TestNothingIsSavedWhenTheAIFails(t *testing.T) {
	w := newWorld(t)
	customer := w.customer("one@example.com")
	w.ai.down = true
	customer.expect(502, "POST", "/v1/chats", `{"question":"Anyone there?"}`)
	got := customer.expect(200, "GET", "/v1/chats", "")
	if !strings.Contains(string(got.Data), `"total":0`) {
		t.Fatalf("a half chat was saved: %s", got.Data)
	}
}

func TestQuestionsAreChecked(t *testing.T) {
	w := newWorld(t)
	customer := w.customer("one@example.com")
	customer.expect(422, "POST", "/v1/chats", `{"question":"   "}`)
	customer.expect(422, "POST", "/v1/chats", `{"question":"`+strings.Repeat("a", 2001)+`"}`)
	for range 30 {
		customer.expect(200, "POST", "/v1/chats", `{"question":"Again"}`)
	}
	customer.expect(429, "POST", "/v1/chats", `{"question":"Once more"}`)
}

func TestStaffHandleHandoffs(t *testing.T) {
	w := newWorld(t)
	customer, staff := w.customer("one@example.com"), w.staff()
	id := startChat(t, customer, "I am angry")
	customer.expect(200, "POST", "/v1/chats/"+id+"/messages", `{"question":"Still angry"}`)
	customer.expect(403, "GET", "/v1/handoffs", "")

	var page struct {
		Result []struct{ ID string } `json:"result"`
		Total  int                   `json:"total"`
	}
	_ = json.Unmarshal(staff.expect(200, "GET", "/v1/handoffs?status=OPEN", "").Data, &page)
	if page.Total != 1 {
		t.Fatalf("%d open requests, want one per chat", page.Total)
	}
	one := "/v1/handoffs/" + page.Result[0].ID
	for search, want := range map[string]string{"ANGRY": `"total":1`, "nobody": `"total":0`} {
		if found := staff.expect(200, "GET", "/v1/handoffs?search="+search, ""); !strings.Contains(string(found.Data), want) {
			t.Fatalf("search %q gave %s", search, found.Data)
		}
	}
	got := staff.expect(200, "GET", one, "")
	if !strings.Contains(string(got.Data), "Still angry") {
		t.Fatalf("the conversation is missing: %s", got.Data)
	}
	staff.expect(422, "POST", one+"/resolve", `{"note":""}`)
	staff.expect(200, "POST", one+"/resolve", `{"note":"Called the customer"}`)
	staff.expect(409, "POST", one+"/resolve", `{"note":"Again"}`)
}
