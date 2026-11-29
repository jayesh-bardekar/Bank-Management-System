package com.bank.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bank.entity.Account;

public interface BankRepository extends JpaRepository<Account, Integer> {

	Account findByAccno(Long accno);

}