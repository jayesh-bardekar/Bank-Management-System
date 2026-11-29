package com.bank.service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import com.bank.entity.Admin;
import com.bank.repository.AdminRepository;

@Service
public class AdminServiceImpl implements AdminService {

	private final AdminRepository adminRepository;

	private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

	AdminServiceImpl(AdminRepository adminRepository) {
		this.adminRepository = adminRepository;
	}

	@Override
	public Admin login(String email, String password) {

		Admin admin = adminRepository.findByEmail(email);

		if (admin == null) {
			return null;
		}

		if (passwordEncoder.matches(password, admin.getPassword())) {
			return admin;
		}

		return null;
	}
}