package com.bank.security;

import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;

@Component
public class JwtUtil {

	@Value("${app.jwt.secret}")
	private String secretKey;

	private static final long EXPIRATION_TIME = 24 * 60 * 60 * 1000;

	private SecretKey getSigningKey() {
		byte[] keyBytes = Decoders.BASE64.decode(secretKey);
		return Keys.hmacShaKeyFor(keyBytes);
	}

	// Customer JWT
	public String generateToken(Long accno) {

		return Jwts.builder().subject(String.valueOf(accno)).claim("role", "CUSTOMER").claim("type", "CUSTOMER")
				.issuedAt(new Date()).expiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
				.signWith(getSigningKey()).compact();
	}

	// Admin JWT
	public String generateAdminToken(Integer adminId, String email) {

		return Jwts.builder().subject(email).claim("adminId", adminId).claim("role", "ADMIN").claim("type", "ADMIN")
				.issuedAt(new Date()).expiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
				.signWith(getSigningKey()).compact();
	}

	// Extract customer account number
	public Long extractAccountNumber(String token) {

		Claims claims = Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token).getPayload();

		return Long.parseLong(claims.getSubject());
	}

	// Extract role
	public String extractRole(String token) {

		Claims claims = Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token).getPayload();

		return claims.get("role", String.class);
	}

	// Extract token type
	public String extractTokenType(String token) {

		Claims claims = Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token).getPayload();

		return claims.get("type", String.class);
	}

	// Validate JWT
	public boolean isTokenValid(String token) {

		try {
			Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token);

			return true;

		} catch (Exception e) {
			return false;
		}
	}

	public String extractSubject(String token) {

		Claims claims = Jwts.parser()
				.verifyWith(getSigningKey())
				.build()
				.parseSignedClaims(token)
				.getPayload();

		return claims.getSubject();
	}
}