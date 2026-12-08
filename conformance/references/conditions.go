package fixture

func route(state *State, waiting bool) {
	if state.grant == "token" {
		issue(state)
	} else {
		succeed(state)
	}
	for waiting {
		poll(waiting)
	}
	finish(state)
}

func issue(state *State) *State { return state }

func succeed(state *State) *State { return state }

func poll(waiting bool) bool { return waiting }

func finish(state *State) *State { return state }

func gate(state *State) bool {
	if !state.ready && state.count >= 3 || state.name != "x" {
		allow(state)
	}
	return state.count < 10 && state.ready
}

func allow(state *State) *State { return state }
