package fixture

type Box struct{}

func (b *Box) size() int { return 1 }

func helper() int { return 2 }
