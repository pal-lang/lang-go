package fixture

// /pal-intent: orphan
func checkout() {
	// pal-anchor: shared
	first()
	first() // pal-intent: trailing
	// pal-intent: Not A Slug
	second()
	// pal-intent: dangling
}

func again() {
	// pal-anchor: shared
	second()
}
