package com.bank.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.bank.entity.Admin;
import com.bank.security.JwtUtil;
import com.bank.service.AdminService;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = {
	    "http://localhost:5173",
	    "https://bank-management-system-brown.vercel.app"
	})
public class AdminController {

	private final AdminService adminService;
	private final JwtUtil jwtUtil;

	public AdminController(AdminService adminService, JwtUtil jwtUtil) {
		this.adminService = adminService;
		this.jwtUtil = jwtUtil;
	}

	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody Map<String, String> request) {

		String email = request.get("email");
		String password = request.get("password");

		if (email == null || password == null || email.isBlank() || password.isBlank()) {

			return ResponseEntity.badRequest().body(Map.of("message", "Email and password are required."));
		}

		Admin admin = adminService.login(email.trim(), password);

		if (admin == null) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid email or password."));
		}

		String token = jwtUtil.generateAdminToken(admin.getId(), admin.getEmail());

		Map<String, Object> adminData = Map.of("id", admin.getId(), "name", admin.getName(), "email", admin.getEmail());

		return ResponseEntity.ok(Map.of("message", "Admin login successful.", "token", token, "admin", adminData));
	}
}