package com.bank.service;

import com.bank.entity.Admin;

public interface AdminService {

	Admin login(String email, String password);

}