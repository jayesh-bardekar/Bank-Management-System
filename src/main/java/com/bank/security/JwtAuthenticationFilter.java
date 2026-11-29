package com.bank.security;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.bank.repository.BankRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

	private final JwtUtil jwtUtil;
	private final BankRepository bankRepository;

	public JwtAuthenticationFilter(JwtUtil jwtUtil, BankRepository bankRepository) {

		this.jwtUtil = jwtUtil;
		this.bankRepository = bankRepository;
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {

		String authHeader = request.getHeader("Authorization");

		if (authHeader != null && authHeader.startsWith("Bearer ")) {

			String token = authHeader.substring(7);

			try {
				if (jwtUtil.isTokenValid(token) && SecurityContextHolder.getContext().getAuthentication() == null) {

					String role = jwtUtil.extractRole(token);
					String type = jwtUtil.extractTokenType(token);

					if ("ADMIN".equals(role) && "ADMIN".equals(type)) {

						String email = jwtUtil.extractSubject(token);

						UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
								email, null, List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

						SecurityContextHolder.getContext().setAuthentication(authentication);

					} else if ("CUSTOMER".equals(role) && "CUSTOMER".equals(type)) {

						Long accno = jwtUtil.extractAccountNumber(token);

						if (bankRepository.findByAccno(accno) != null) {

							UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
									String.valueOf(accno), null, List.of(new SimpleGrantedAuthority("ROLE_CUSTOMER")));

							SecurityContextHolder.getContext().setAuthentication(authentication);
						}
					}
				}

			} catch (Exception e) {
				SecurityContextHolder.clearContext();
			}
		}

		filterChain.doFilter(request, response);
	}
}