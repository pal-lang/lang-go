package fixture

func register(email string, password string, plan string) *User {
	// pal-anchor: create_user
	user := signUp(Form{"email": email, "password": password}, Options{plan: "free"})
	// pal-anchor: notify
	send(user.plan)
	return user
}
