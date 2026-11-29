package com.bank.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import com.bank.entity.Admin;
import com.bank.repository.AdminRepository;

@Configuration
public class AdminDataInitializer {

	@Bean
	CommandLineRunner createDefaultAdmin(AdminRepository repository) {

		return args -> {

			if (repository.findByEmail("admin@bank.com") == null) {

				BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

				Admin admin = new Admin();

				admin.setName("Bank Administrator");
				admin.setEmail("admin@bank.com");
				admin.setPassword(encoder.encode("BankAdmin@123"));

				repository.save(admin);

				System.out.println("Default Admin Account Created!");
			}
		};
	}
}