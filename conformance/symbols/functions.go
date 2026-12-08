package fixture

// Go has no parameter default and no async; a lower-case name is not exported.
func total(items []Item, discount int) {}

func fetch(url string) {}

func spread(first Item, rest ...Item) {}

func _hidden() {}
