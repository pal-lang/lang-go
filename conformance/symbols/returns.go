package fixture

func total() Money { return charge() }

func log() {}

// Go has no async: fetch returns its Page.
func fetch() Page { return load() }

func stop() { return }

func each() { walk(func() int { return 1 }) }

func double(x int) int { return 2 * x }

type Cart struct{}

func (c *Cart) total() Money { return charge() }
