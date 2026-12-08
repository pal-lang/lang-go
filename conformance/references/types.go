package fixture

type Outbox struct {
	status Status
}

func publish(event Event, channels Map[Channel]) Receipt {
	return Receipt{}
}
