package fixture

type Runner struct{}

func (r *Runner) run() int { return 1 }

func make(config Config) Runner {
	return Runner{}
}

func stamp() *Stamp {
	return nil
}

func prepare(config Config) {
	make(config).run()
	wrap(stamp().iso())
}
