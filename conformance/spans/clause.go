package fixture

// Go writes `} else {` on the line that closes the if: no marker can sit directly above an else.
// The closest clause is a switch's default.
func checkout(ok bool) {
	switch {
	case ok:
		charge()
	// pal-intent: money
	default:
		refund()
	}
	audit()
}
