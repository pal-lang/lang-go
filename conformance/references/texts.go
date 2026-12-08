package fixture

const ADMIN = "admin"
const LIMIT = 10

// Go binds a package-level name once, by its declaration; a later assignment is a statement inside a routine.
var TWICE = "a"

func init() { TWICE = "b" }

// Go writes no formatted string literal: `target` is a plain literal that starts with /login?.
func build(query string) []string {
	target := "/login?next=home"
	plain := "/home"
	again := "/a"
	again = "/b"
	grown := "/x"
	grown += "/y"
	query = "/q"
	return []string{target, plain, again, grown, query}
}
