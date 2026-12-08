package fixture

// Go writes a string in two forms: "interpreted" and `raw`.
func labels() []string {
	first := "plain"
	second := "single"
	third := `raw`
	fourth := `long`
	return []string{first, second, third, fourth}
}
