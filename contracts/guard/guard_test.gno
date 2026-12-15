package guard

import (
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

const app = "gno.land/r/demo/app"

var (
	alice = testutils.TestAddress("alice")
	bob   = testutils.TestAddress("bob")
)

func TestNotes(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(alice))
	Warn(cross(cur), app, "Took my coins")
	uassert.Equal(t, "1,0", Status(app))

	// A second note from the same person replaces the first.
	Vouch(cross(cur), app, "It was my mistake")
	uassert.Equal(t, "0,1", Status(app))

	testing.SetRealm(testing.NewUserRealm(bob))
	Warn(cross(cur), app, "Asks for too much")
	uassert.Equal(t, "1,1", Status(app))
	uassert.True(t, strings.Contains(Render(app), "Asks for too much"))

	Withdraw(cross(cur), app)
	uassert.Equal(t, "0,1", Status(app))
	uassert.AbortsWithMessage(t, cur, "you have no note for this target", func(cur realm) {
		Withdraw(cur, app)
	})
}

func TestInput(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "target must be a gno.land/r/ path or a g1 address", func(cur realm) {
		Warn(cur, "https://example.com", "bad")
	})
	uassert.AbortsWithMessage(t, cur, "target has an invalid character", func(cur realm) {
		Warn(cur, "gno.land/r/demo/a](x)", "bad")
	})
	uassert.AbortsWithMessage(t, cur, "reason must be 1 to 140 characters", func(cur realm) {
		Warn(cur, app, " ")
	})
	uassert.Equal(t, "a  b  c", cleanReason("a [b](c"))
}

func TestRules(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.Equal(t, "", RulesOf(alice.String()))
	SetRules(cross(cur), 5000000, true)
	uassert.Equal(t, "5000000,true", RulesOf(alice.String()))
	uassert.Equal(t, "", RulesOf(bob.String()))
	uassert.AbortsWithMessage(t, cur, "limit cannot be negative", func(cur realm) {
		SetRules(cur, -1, true)
	})
	ClearRules(cross(cur))
	uassert.Equal(t, "", RulesOf(alice.String()))
}
