package fixture

// Go imports packages, never one name of a package; an unaliased import binds the package's own name.
import (
	check "emails"
	"encoding/json"
)

var _ = check.Verify
var _ = json.Marshal
