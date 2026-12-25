package validate

import "testing"

func TestTextCountsLettersNotBytes(t *testing.T) {
	var f Fields
	f.Text("name", "සුනිල්", 1, 6)
	if f.Err() != nil {
		t.Fatal("six Sinhala letters were refused for length")
	}
	f.Text("name", "", 1, 6)
	if f.Err() == nil {
		t.Fatal("an empty name was accepted")
	}
}

func TestPasswordNeedsLettersAndNumbers(t *testing.T) {
	for password, ok := range map[string]bool{"abcdefgh": false, "12345678": false, "abcd1234": true, "a1": false} {
		var f Fields
		f.Password("password", password)
		if (f.Err() == nil) != ok {
			t.Fatalf("%q: accepted=%v", password, f.Err() == nil)
		}
	}
}

func TestGmailCannotSignIn(t *testing.T) {
	var f Fields
	f.LoginEmail("email", "someone@gmail.com")
	if f.Err() == nil {
		t.Fatal("a Gmail login was accepted")
	}
}
