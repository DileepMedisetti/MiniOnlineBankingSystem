package com.example.demo.controller;

import com.example.demo.dto.TransferRequest;
import com.example.demo.model.Transaction;
import com.example.demo.service.TransactionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    private final TransactionService txService;

    public TransactionController(TransactionService txService) {
        this.txService = txService;
    }

    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(@RequestBody TransferRequest req) {
        txService.deposit(req.getSenderAccountNumber(), req.getAmount(), req.getPin());
        return ResponseEntity.ok(Map.of("message", "Deposit Successful"));
    }

    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(@RequestBody TransferRequest req) {
        txService.transfer(
                req.getSenderAccountNumber(),
                req.getReceiverAccountNumber(),
                req.getReceiverName(),
                req.getAmount(),
                req.getPin());
        return ResponseEntity.ok(Map.of("message", "Transfer Successful"));
    }

    @PostMapping("/contact-pay")
    public ResponseEntity<?> contactPay(@RequestBody TransferRequest req) {
        txService.contactPay(
                req.getSenderAccountNumber(),
                req.getReceiverMobile(),
                req.getAmount(),
                req.getPin());
        return ResponseEntity.ok(Map.of("message", "Payment Successful"));
    }

    @PostMapping("/balance")
    public ResponseEntity<?> checkBalance(@RequestBody TransferRequest req) {
        BigDecimal balance = txService.checkBalance(req.getSenderAccountNumber(), req.getPin());
        return ResponseEntity.ok(Map.of("balance", balance));
    }

    @GetMapping("/history/{accountNumber}")
    public ResponseEntity<List<Transaction>> getHistory(@PathVariable String accountNumber) {
        return ResponseEntity.ok(txService.getHistory(accountNumber));
    }
}
