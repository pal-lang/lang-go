package fixture

// Go raises no error: withdraw refuses by returning an error value.
func withdraw(account *Account, amount int) (int, error) {
	if amount > account.balance {
		return 0, errors.New("insufficient funds")
	}
	return account.balance - amount, nil
}

func balance(account *Account) int {
	return account.balance
}
