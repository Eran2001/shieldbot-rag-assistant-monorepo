// Package migrations holds the numbered SQL files, built into the binary.
package migrations

import "embed"

//go:embed *.sql
var FS embed.FS
