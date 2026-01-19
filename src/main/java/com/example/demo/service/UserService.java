package com.example.demo.service;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.model.Account;
import com.example.demo.model.User;
import com.example.demo.repository.AccountRepo;
import com.example.demo.repository.UserRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Random;

@Service
@Transactional
public class UserService {

    private final UserRepo userRepo;
    private final AccountRepo accountRepo;

    public UserService(UserRepo userRepo, AccountRepo accountRepo) {
        this.userRepo = userRepo;
        this.accountRepo = accountRepo;
    }

    public AuthResponse register(RegisterRequest req) {
        // Validation
        if (!req.getPin().matches("\\d{6}")) {
            throw new RuntimeException("PIN must be 6 digits numeric only");
        }
        if (userRepo.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        if (userRepo.existsByMobileNumber(req.getMobileNumber())) {
            throw new RuntimeException("Mobile number already exists");
        }

        // Create User
        User user = new User();
        user.setFullName(req.getFullName());
        user.setEmail(req.getEmail());
        user.setMobileNumber(req.getMobileNumber());
        user.setPin(req.getPin());
        userRepo.save(user);

        // Generate Account
        String accNum = generateAccountNumber();
        Account account = new Account();
        account.setAccountNumber(accNum);
        account.setBalance(BigDecimal.ZERO);
        account.setUser(user);
        accountRepo.save(account);

        return new AuthResponse("Registration Successful", user.getFullName(), accNum, BigDecimal.ZERO);
    }

    public AuthResponse login(LoginRequest req) {
        System.out.println("USER LOGIN: " + req.getEmail());
        User user = userRepo.findByEmail(req.getEmail())
                .orElseThrow(() -> {
                    System.out.println("USER NOT FOUND: " + req.getEmail());
                    return new RuntimeException("User has no account. Please register first.");
                });

        System.out.println(
                "USER FOUND: " + user.getEmail() + " | Stored PIN: " + user.getPin() + " | Input PIN: " + req.getPin());
        System.out.println("USER STATUS: " + user.getStatus());

        if (!user.getPin().equals(req.getPin())) {
            System.out.println("PIN MISMATCH");
            throw new RuntimeException("Invalid credentials");
        }

        if ("BLOCKED".equals(user.getStatus())) {
            throw new RuntimeException("Your account is BLOCKED. Contact Support.");
        }

        Account acc = accountRepo.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Account not found"));

        return new AuthResponse("Login Successful", user.getFullName(), acc.getAccountNumber(), acc.getBalance());
    }

    private String generateAccountNumber() {
        Random rand = new Random();
        String accNum;
        do {
            accNum = String.format("%010d", Math.abs(rand.nextLong() % 10000000000L));
        } while (accountRepo.existsByAccountNumber(accNum));
        return accNum;
    }
}
