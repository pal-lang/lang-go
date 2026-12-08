package fixture

// Go writes no mark before a parameter's name: `rest ...Item` puts it on the type. (`rest.count()` parses; Go's type
// checker would refuse a method on a slice: the fixture is about lexing.)
func spread(first Item, rest ...Item) int {
	rest.count()
	return first.value
}
