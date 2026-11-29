package com.bank.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.bank.entity.Account;
import com.bank.entity.TraHistory;
import com.bank.repository.BankRepository;

@Service
public class BankServiceImpl implements BankService {

	private final BankRepository bankRepository;
	private final PasswordEncoder passwordEncoder;

	public BankServiceImpl(BankRepository bankRepository, PasswordEncoder passwordEncoder) {

		this.bankRepository = bankRepository;
		this.passwordEncoder = passwordEncoder;
	}

	// Create Account
	@Override
	public Account createAccount(Account account) {

		if (account.getPassword() == null || account.getPassword().isBlank()) {
			throw new IllegalArgumentException("Password is required.");
		}

		if (bankRepository.findByAccno(account.getAccno()) != null) {
			throw new IllegalArgumentException("Account number already exists.");
		}

		account.setPassword(passwordEncoder.encode(account.getPassword()));

		if (account.getBalance() == null) {
			account.setBalance(0.0);
		}

		return bankRepository.save(account);
	}

	// Customer Login
	@Override
	public Account login(Long accno, String password) {

		Account account = bankRepository.findByAccno(accno);

		if (account == null || account.getPassword() == null || password == null
				|| !passwordEncoder.matches(password, account.getPassword())) {
			return null;
		}

		return account;
	}

	// Get Account Details
	@Override
	public Account getAccountDetails(Long accno) {

		Account account = bankRepository.findByAccno(accno);

		if (account == null) {
			throw new IllegalArgumentException("Account not found.");
		}

		return account;
	}

	// Deposit Money
	@Override
	public Account deposit(Long accno, Double amount) {

		validateAmount(amount);

		Account account = getAccountDetails(accno);

		account.setBalance(account.getBalance() + amount);

		addTransaction(account, "Deposit", amount);

		return bankRepository.save(account);
	}

	// Withdraw Money
	@Override
	public Account withdraw(Long accno, Double amount) {

		validateAmount(amount);

		Account account = getAccountDetails(accno);

		if (account.getBalance() < amount) {
			throw new IllegalArgumentException("Insufficient account balance.");
		}

		account.setBalance(account.getBalance() - amount);

		addTransaction(account, "Withdraw", amount);

		return bankRepository.save(account);
	}

	// Validate Transaction Amount
	private void validateAmount(Double amount) {

		if (amount == null || amount <= 0) {
			throw new IllegalArgumentException("Amount must be greater than zero.");
		}
	}

	// Add Transaction History
	private void addTransaction(Account account, String type, Double amount) {

		TraHistory transaction = new TraHistory();

		transaction.setTraType(type);
		transaction.setTraAmount(amount);
		transaction.setTraDate(LocalDateTime.now().toString());

		if (account.getTlist() == null) {
			account.setTlist(new java.util.ArrayList<>());
		}

		account.getTlist().add(transaction);
	}

	// Get All Accounts
	@Override
	public List<Account> getAllAccounts() {
		return bankRepository.findAll();
	}

	// Delete Account
	@Override
	public void deleteAccount(Long accno) {

		Account account = getAccountDetails(accno);

		bankRepository.delete(account);
	}

	// Update Account Details
	@Override
	public Account updateAccount(Long accno, Account updatedAccount) {

		Account existingAccount = getAccountDetails(accno);

		existingAccount.setDob(updatedAccount.getDob());
		existingAccount.setContact(updatedAccount.getContact());
		existingAccount.setAge(updatedAccount.getAge());
		existingAccount.setGender(updatedAccount.getGender());
		existingAccount.setAccountType(updatedAccount.getAccountType());

		return bankRepository.save(existingAccount);
	}
}