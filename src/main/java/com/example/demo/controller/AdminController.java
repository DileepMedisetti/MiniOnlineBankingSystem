package com.example.demo.controller;

import com.example.demo.service.AdminService;
import com.example.demo.dto.LoginRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        System.out.println("ADMIN LOGIN ATTEMPT RECEIVED: Username=" + req.getEmail() + ", Password=" + req.getPin());
        adminService.login(req.getEmail(), req.getPin());
        return ResponseEntity.ok(Map.of("message", "Admin Login Success"));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<com.example.demo.dto.UserDTO>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PutMapping("/users/{id}/toggle-status")
    public ResponseEntity<?> toggleStatus(@PathVariable Long id) {
        adminService.toggleUserBlocking(id);
        return ResponseEntity.ok(Map.of("message", "User status updated"));
    }

    @PutMapping("/users/{id}/reset-pin")
    public ResponseEntity<?> resetPin(@PathVariable Long id) {
        adminService.resetUserPin(id);
        return ResponseEntity.ok(Map.of("message", "User PIN reset to 123456"));
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<com.example.demo.dto.TransactionDTO>> getAllTransactions() {
        return ResponseEntity.ok(adminService.getAllTransactions());
    }
}
