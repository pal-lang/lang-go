package fixture

func first(amount int) {
	// pal-intent: outer_first
	if amount > 0 {
		// pal-intent: inner the first wording
		charge(amount)
		logCharge(amount)
	}
}

func second(amount int) {
	// pal-intent: outer_second
	if amount > 0 {
		// pal-intent: inner:prove{2} @second -> charge a second,
		//   longer wording
		charge(amount)
		logCharge(amount)
	}
}

func renamed(amount int) {
	// pal-intent: outer_renamed
	if amount > 0 {
		// pal-intent: other the first wording
		charge(amount)
		logCharge(amount)
	}
}

func moved(amount int) {
	// pal-intent: outer_moved
	if amount > 0 {
		charge(amount)
		// pal-intent: inner the first wording
		logCharge(amount)
	}
}

func removed(amount int) {
	// pal-intent: outer_removed
	if amount > 0 {
		charge(amount)
		logCharge(amount)
	}
}
