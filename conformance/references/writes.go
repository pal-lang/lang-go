package fixture

func mark(request *Request, claims *Claims) string {
	request.state.user_role = claims != nil
	request.state.user = claims
	request.state.count += 1
	name := "x"
	_ = request.state.read_only
	request.state.update(name)
	return name
}

var FLAGS = &Flags{}

// Go has no statement at package level: a write runs in a routine (here init).
func init() { FLAGS.debug = true }
