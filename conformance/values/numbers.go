package fixture

func limits(v2 int) float64 {
	small := 7
	large := 200
	ratio := 1.5
	item_3 := v2
	return float64(small+large+item_3) + ratio
}
