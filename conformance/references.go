package fixture

func checkout(cart *Cart) {
	cart.total()
	charge(amount, cart)
	send(receipt(cart))
	_ = cart.owner
}

type Shop struct{}

func (s *Shop) pay() { charge() }

var _ = setup()
