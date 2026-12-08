package fixture

// The module's own package, by the module path go.mod declares: its folder imports/lib.
import candidates "conformance/imports/lib"

func run() int { return candidates.Helper() }
