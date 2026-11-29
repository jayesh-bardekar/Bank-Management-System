package com.bank.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.bank.entity.Account;
import com.bank.security.JwtUtil;
import com.bank.service.BankService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/bank")
@CrossOrigin(origins = "http://localhost:5173")
public class BankController {

	private final BankService bankService;
	private final JwtUtil jwtUtil;

	public BankController(BankService bankService, JwtUtil jwtUtil) {
		this.bankService = bankService;
		this.jwtUtil = jwtUtil;
	}

	// CHECK ADMIN ROLE
	private boolean isAdmin(Authentication authentication) {
		return authentication != null && authentication.getAuthorities().stream()
				.anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
	}

	// CHECK ACCOUNT OWNERSHIP
	private boolean canAccessAccount(Authentication authentication, Long accno) {

		if (authentication == null || accno == null) {
			return false;
		}

		if (isAdmin(authentication)) {
			return true;
		}

		return authentication.getAuthorities().stream()
				.anyMatch(authority -> "ROLE_CUSTOMER".equals(authority.getAuthority()))
				&& String.valueOf(accno).equals(authentication.getName());
	}

	// CREATE ACCOUNT
	@PostMapping("/create")
	public ResponseEntity<?> createAccount(@Valid @RequestBody Account account) {

		try {
			Account created = bankService.createAccount(account);

			return ResponseEntity.status(HttpStatus.CREATED).body(created);

		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}

	// CUSTOMER LOGIN
	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody Account account) {

		if (account.getAccno() == null || account.getPassword() == null || account.getPassword().isBlank()) {

			return ResponseEntity.badRequest().body(Map.of("message", "Account number and password are required."));
		}

		Account loggedIn = bankService.login(account.getAccno(), account.getPassword());

		if (loggedIn == null) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
					.body(Map.of("message", "Invalid account number or password."));
		}

		String token = jwtUtil.generateToken(loggedIn.getAccno());

		return ResponseEntity.ok(Map.of("token", token, "account", loggedIn));
	}

	// GET ACCOUNT DETAILS
	@GetMapping("/account/{accno}")
	public ResponseEntity<?> getAccountDetails(@PathVariable Long accno, Authentication authentication) {

		if (!canAccessAccount(authentication, accno)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Access denied."));
		}

		try {
			return ResponseEntity.ok(bankService.getAccountDetails(accno));

		} catch (IllegalArgumentException e) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
		}
	}

	// DEPOSIT MONEY
	@PutMapping("/deposit/{accno}/{amount}")
	public ResponseEntity<?> deposit(@PathVariable Long accno, @PathVariable Double amount,
			Authentication authentication) {

		if (!canAccessAccount(authentication, accno)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Access denied."));
		}

		try {
			return ResponseEntity.ok(bankService.deposit(accno, amount));

		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}

	// WITHDRAW MONEY
	@PutMapping("/withdraw/{accno}/{amount}")
	public ResponseEntity<?> withdraw(@PathVariable Long accno, @PathVariable Double amount,
			Authentication authentication) {

		if (!canAccessAccount(authentication, accno)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Access denied."));
		}

		try {
			return ResponseEntity.ok(bankService.withdraw(accno, amount));

		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}

	// GET ALL ACCOUNTS - ADMIN ONLY
	@GetMapping("/all")
	public ResponseEntity<?> getAllAccounts(Authentication authentication) {

		if (!isAdmin(authentication)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Admin access required."));
		}

		List<Account> accounts = bankService.getAllAccounts();

		return ResponseEntity.ok(accounts);
	}

	// DELETE ACCOUNT - ADMIN ONLY
	@DeleteMapping("/delete/{accno}")
	public ResponseEntity<?> deleteAccount(@PathVariable Long accno, Authentication authentication) {

		if (!isAdmin(authentication)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Admin access required."));
		}

		try {
			bankService.deleteAccount(accno);

			return ResponseEntity.ok(Map.of("message", "Account deleted successfully."));

		} catch (IllegalArgumentException e) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
		}
	}

	// UPDATE ACCOUNT
	@PutMapping("/update/{accno}")
	public ResponseEntity<?> updateAccount(@PathVariable Long accno, @RequestBody Account account,
			Authentication authentication) {

		if (!canAccessAccount(authentication, accno)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Access denied."));
		}

		try {
			return ResponseEntity.ok(bankService.updateAccount(accno, account));

		} catch (IllegalArgumentException e) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
		}
	}
}