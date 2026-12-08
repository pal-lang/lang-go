package fixture

// Box, its method size and helper are declared in another file of this package.
func (me *Box) grow(by int) int { return me.size() + by }

func run() int { return helper() }
