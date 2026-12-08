package fixture

// pal-intent: first
var _ = charge(amount)

// /pal-intent: first
// pal-intent: second
var _ = charge(amount)

// Ordinary comment
// /pal-intent: second
// pal-intent: third
var _ = charge(2 * amount)

// /pal-intent: third
// pal-intent: marked
// pal-anchor: nested
var _ = charge(amount)

// /pal-intent: marked
