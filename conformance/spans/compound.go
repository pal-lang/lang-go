package fixture

func checkout(ok bool) {
	// pal-intent: money
	if ok {
		charge()
	} else {
		refund()
	}
	audit()
}
