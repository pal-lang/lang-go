package fixture

// pal-intent: module_rule:prove{2,4} @module a rule for the whole file,
//   continued on a second line

func checkout() {
	// pal-intent: money:prove @Cart.total -> charge a charge happens once;
	//   never twice for one cart
	charge()
	// pal-intent: plain
	refund()
	// pal-intent: stacked the first text
	// pal-anchor: audit
	audit()
	// pal-intent: spanned the region's text
	//   continued
	load()
	check()
	// /pal-intent: spanned
	done()
}
