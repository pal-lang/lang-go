package fixture

// A method is declared outside its type, and names it by its receiver's type.
type Cart struct{}

// pal-intent: money
func (me *Cart) total(items []int) int { return charge(items) }

func (me *Cart) reset() {}
