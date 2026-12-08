package fixture

func load(user *User) Profile {
	return user.profile.load()
}
