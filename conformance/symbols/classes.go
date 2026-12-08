package fixture

// A struct embedding Base; Go gives a field no initial value; a lower-case method is not exported.
type Cart struct {
	Base
	count int
}

func (c *Cart) total(items []Item) int { return len(items) }

func (c *Cart) _reset() {}
