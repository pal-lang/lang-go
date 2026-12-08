package fixture

type User struct{}

func (u *User) get(key string) string { return key }

type Admin struct{ User }

type Service struct{ client *User }

func (s *Service) init() { s.client = &User{} }

func (s *Service) read(key string) string { return s.client.get(key) }

func plain(user User) string { return user.get("id") }

func optional(user *User) string { return user.get("id") }

// Go has no union type for a value: a type set is written only as a generic's constraint.
func either[T User | Admin](user T) string { return "id" }

func anything(value any) string { return value.(*User).get("id") }

func mapping(value map[string]string) string { return value["id"] }

func build() string {
	cache := map[string]string{}
	user := User{}
	return user.get(cache["id"])
}
