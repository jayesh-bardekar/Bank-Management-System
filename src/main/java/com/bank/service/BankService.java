package com.bank.service;

import java.util.List;
import com.bank.entity.Account;

public interface BankService {

	Account createAccount(Account account);

	Account login(Long accno, String password);

	Account getAccountDetails(Long accno);

	Account deposit(Long accno, Double amount);

	Account withdraw(Long accno, Double amount);

	List<Account> getAllAccounts();

	void deleteAccount(Long accno);

	Account updateAccount(Long accno, Account account);
}