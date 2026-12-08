package fixture

func run(cart_2 *Cart) int {
	total := cart_2.items.count()
	helper_two(total)
	return total
}

func helper_two(value int) int {
	return value
}
