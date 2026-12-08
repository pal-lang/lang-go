package fixture

// Go declares no function inside a function: a func literal bound to a name.
func register() {
	validate := func(email string) bool { return email != "" }
	_ = validate
}
