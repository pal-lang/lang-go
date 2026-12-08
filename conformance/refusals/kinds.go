package fixture

func find(id string) (*Item, error) {
	return nil, errors.New("not found")
}

func boot(config *Config) {
	if config == nil {
		panic("no config")
	}
}

func total(items []Item) int {
	return len(items)
}
