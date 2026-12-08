package fixture

func require_role(role string) func(*User) bool {
	check := func(user *User) bool { return user.role == role }
	return check
}

func make_value() int {
	helper := func() int { return 1 }
	return helper()
}

func plain() int {
	return 1
}
