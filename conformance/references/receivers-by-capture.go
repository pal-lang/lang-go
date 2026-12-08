package fixture

type Service struct{ client *Client }

// Go names the receiver per method: here `s`.
func (s *Service) connect(url string) {
	s.client = openClient(url)
	s.close()
}

func (s *Service) close() {}
