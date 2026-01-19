package com.example.demo.dto;

import java.math.BigDecimal;

public class AuthResponse {
    private String message;
    private String fullName;
    private String accountNumber;
    private BigDecimal balance;

    public AuthResponse(String message, String fullName, String accountNumber, BigDecimal balance) {
        this.message = message;
        this.fullName = fullName;
        this.accountNumber = accountNumber;
        this.balance = balance;
    }

    // Getters
    public String getMessage() {
        return message;
    }

    public String getFullName() {
        return fullName;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public BigDecimal getBalance() {
        return balance;
    }
}
