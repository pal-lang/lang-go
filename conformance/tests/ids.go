package fixture

func TestLedger(t *testing.T) {
	t.Run("posts entry", func(t *testing.T) {
		if !post(1) {
			t.Fatal("not posted")
		}
	})
}
