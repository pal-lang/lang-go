package fixture

// Go has no decorator: the marker governs the method declaration itself.
type Cart struct{}

// pal-intent: money
func (c *Cart) total() { charge() }

func (c *Cart) reset() {}
