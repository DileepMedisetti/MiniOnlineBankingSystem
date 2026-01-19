package com.example.demo.service;

import com.example.demo.model.Admin;
import com.example.demo.model.User;
import com.example.demo.repository.AdminRepo;
import com.example.demo.repository.TransactionRepo;
import com.example.demo.repository.UserRepo;
import com.example.demo.repository.AccountRepo;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class AdminService {

    private final AdminRepo adminRepo;
    private final UserRepo userRepo;
    private final TransactionRepo transactionRepo;
    private final AccountRepo accountRepo;

    public AdminService(AdminRepo adminRepo, UserRepo userRepo, TransactionRepo transactionRepo,
            AccountRepo accountRepo) {
        this.adminRepo = adminRepo;
        this.userRepo = userRepo;
        this.transactionRepo = transactionRepo;
        this.accountRepo = accountRepo;
    }

    @PostConstruct
    public void seedAdmin() {
        Admin admin = adminRepo.findByUsername("admin@bank.com").orElse(new Admin());
        admin.setUsername("admin@bank.com");
        admin.setPassword("admin123");
        adminRepo.save(admin);
        System.out.println("ADMIN CREDENTIALS ENFORCED: admin@bank.com / admin123");
    }

    public void login(String username, String password) {
        System.out.println("AdminService: Attempting login for user: '" + username + "'");

        Admin admin = adminRepo.findByUsername(username)
                .orElseThrow(() -> {
                    System.out.println("AdminService: User NOT FOUND in DB.");
                    return new RuntimeException("Invalid Admin Credentials (User not found)");
                });

        System.out.println(
                "AdminService: User FOUND. DB Password: '" + admin.getPassword() + "' vs Provided: '" + password + "'");

        if (!admin.getPassword().equals(password)) {
            System.out.println("AdminService: Password MISMATCH.");
            throw new RuntimeException("Invalid Admin Credentials (Password mismatch)");
        }
        System.out.println("AdminService: Login SUCCESS.");
    }

    public Map<String, Object> getDashboardStats() {
        long totalUsers = userRepo.count();
        long activeUsers = userRepo.countByStatus("ACTIVE");
        long blockedUsers = userRepo.countByStatus("BLOCKED");
        long totalTx = transactionRepo.count();

        // Sum total balances
        BigDecimal totalMoney = accountRepo.findAll().stream()
                .map(a -> a.getBalance())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("activeUsers", activeUsers);
        stats.put("blockedUsers", blockedUsers);
        stats.put("totalTransactions", totalTx);
        stats.put("totalSystemMoney", totalMoney);
        return stats;
    }

    public List<com.example.demo.dto.UserDTO> getAllUsers() {
        List<User> users = userRepo.findAll();
        Map<Long, String> accMap = accountRepo.findAll().stream()
                .collect(java.util.stream.Collectors.toMap(
                        a -> a.getUser().getId(),
                        a -> a.getAccountNumber()));

        return users.stream().map(u -> {
            com.example.demo.dto.UserDTO dto = new com.example.demo.dto.UserDTO();
            dto.setId(u.getId());
            dto.setFullName(u.getFullName());
            dto.setEmail(u.getEmail());
            dto.setMobileNumber(u.getMobileNumber());
            dto.setStatus(u.getStatus());
            dto.setCreatedAt(u.getCreatedAt());
            dto.setAccountNumber(accMap.getOrDefault(u.getId(), "N/A"));
            return dto;
        }).collect(java.util.stream.Collectors.toList());
    }

    public void toggleUserBlocking(Long userId) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        // Logic change: If ACTIVE, change to BLOCKED. Otherwise (BLOCKED or NULL),
        // change to ACTIVE.
        if ("ACTIVE".equals(user.getStatus())) {
            user.setStatus("BLOCKED");
        } else {
            user.setStatus("ACTIVE");
        }
        userRepo.save(user);
    }

    public void resetUserPin(Long userId) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        user.setPin("123456"); // Default Reset PIN
        userRepo.save(user);
    }

    public List<com.example.demo.dto.TransactionDTO> getAllTransactions() {
        List<com.example.demo.model.Transaction> txs = transactionRepo.findAll();
        // Pre-fetch all accounts to minimize queries (optimization)
        Map<String, String> accountOwnerMap = accountRepo.findAll().stream()
                .collect(java.util.stream.Collectors.toMap(
                        a -> a.getAccountNumber(),
                        a -> a.getUser().getFullName()));

        return txs.stream().map(tx -> {
            com.example.demo.dto.TransactionDTO dto = new com.example.demo.dto.TransactionDTO();
            dto.setId(tx.getId());
            dto.setType(tx.getType().toString());
            dto.setAmount(tx.getAmount());
            dto.setStatus(tx.getStatus().toString());
            dto.setTimestamp(tx.getDateTime().toString()); // ISO String is fine for JS Date constructor

            dto.setSourceAccountNumber(tx.getSenderAccountNumber());
            dto.setSourceUserName(accountOwnerMap.getOrDefault(tx.getSenderAccountNumber(), "System / Unknown"));

            dto.setTargetAccountNumber(tx.getReceiverAccountNumber());
            if (tx.getReceiverAccountNumber() != null) {
                dto.setTargetUserName(
                        accountOwnerMap.getOrDefault(tx.getReceiverAccountNumber(), "External / Unknown"));
            } else {
                dto.setTargetUserName("N/A");
            }

            return dto;
        }).collect(java.util.stream.Collectors.toList());
    }
}
