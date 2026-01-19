package com.example.demo.service;

import com.example.demo.dto.TransferRequest;
import com.example.demo.model.Account;
import com.example.demo.model.Transaction;
import com.example.demo.model.User;
import com.example.demo.repository.AccountRepo;
import com.example.demo.repository.TransactionRepo;
import com.example.demo.repository.UserRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class TransactionService {

    private final AccountRepo accountRepo;
    private final TransactionRepo transactionRepo;
    private final UserRepo userRepo;

    public TransactionService(AccountRepo accountRepo, TransactionRepo transactionRepo, UserRepo userRepo) {
        this.accountRepo = accountRepo;
        this.transactionRepo = transactionRepo;
        this.userRepo = userRepo;
    }

    public void deposit(String accountNumber, BigDecimal amount, String pin) {
        Account acc = getAccountAndValidatePin(accountNumber, pin);

        // Limit Check
        if (amount.compareTo(new BigDecimal("200000")) > 0) {
            throw new RuntimeException("Deposit limit exceeded (Max 200,000)");
        }
        if (acc.getBalance().add(amount).compareTo(new BigDecimal("500000")) > 0) {
            throw new RuntimeException("Account max balance exceeded (Max 500,000)");
        }

        acc.setBalance(acc.getBalance().add(amount));
        accountRepo.save(acc);

        saveTransaction(accountNumber, null, amount, Transaction.TransactionType.DEPOSIT,
                Transaction.TransactionStatus.SUCCESS);
    }

    public void transfer(String senderAccNum, String receiverAccNum, String receiverName, BigDecimal amount,
            String pin) {
        Account sender = getAccountAndValidatePin(senderAccNum, pin);
        Account receiver = accountRepo.findByAccountNumber(receiverAccNum)
                .orElseThrow(() -> new RuntimeException("Receiver account not found"));

        if (sender.getAccountNumber().equals(receiver.getAccountNumber())) {
            throw new RuntimeException("Cannot transfer to self");
        }

        // Name Check
        if (!receiver.getUser().getFullName().equalsIgnoreCase(receiverName)) {
            throw new RuntimeException("Receiver name mismatch");
        }

        validateTransferLimits(sender, amount);

        // Execute
        sender.setBalance(sender.getBalance().subtract(amount));
        receiver.setBalance(receiver.getBalance().add(amount));

        accountRepo.save(sender);
        accountRepo.save(receiver);

        saveTransaction(senderAccNum, receiverAccNum, amount, Transaction.TransactionType.TRANSFER,
                Transaction.TransactionStatus.SUCCESS);
    }

    public void contactPay(String senderAccNum, String receiverMobile, BigDecimal amount, String pin) {
        Account sender = getAccountAndValidatePin(senderAccNum, pin);

        User receiverUser = userRepo.findByMobileNumber(receiverMobile)
                .orElseThrow(() -> new RuntimeException("Receiver mobile not registered"));

        Account receiver = accountRepo.findByUserId(receiverUser.getId())
                .orElseThrow(() -> new RuntimeException("Receiver account not found"));

        if (sender.getAccountNumber().equals(receiver.getAccountNumber())) {
            throw new RuntimeException("Cannot pay to self");
        }

        validateTransferLimits(sender, amount);

        // Execute
        sender.setBalance(sender.getBalance().subtract(amount));
        receiver.setBalance(receiver.getBalance().add(amount));

        accountRepo.save(sender);
        accountRepo.save(receiver);

        Transaction tx = new Transaction();
        tx.setSenderAccountNumber(senderAccNum);
        tx.setReceiverAccountNumber(receiver.getAccountNumber());
        tx.setReceiverMobile(receiverMobile);
        tx.setAmount(amount);
        tx.setType(Transaction.TransactionType.CONTACT_PAY);
        tx.setStatus(Transaction.TransactionStatus.SUCCESS);
        transactionRepo.save(tx);
    }

    public BigDecimal checkBalance(String accountNumber, String pin) {
        Account acc = getAccountAndValidatePin(accountNumber, pin);
        return acc.getBalance();
    }

    public List<Transaction> getHistory(String accountNumber) {
        return transactionRepo.findBySenderAccountNumberOrReceiverAccountNumberOrderByDateTimeDesc(accountNumber,
                accountNumber);
    }

    // --- Helpers ---

    private Account getAccountAndValidatePin(String accountNumber, String pin) {
        Account acc = accountRepo.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        if (!acc.getUser().getPin().equals(pin)) {
            throw new RuntimeException("Invalid PIN");
        }
        if ("BLOCKED".equals(acc.getUser().getStatus())) {
            throw new RuntimeException("Account Blocked. Transaction Rejected.");
        }
        return acc;
    }

    private void validateTransferLimits(Account sender, BigDecimal amount) {
        if (amount.compareTo(new BigDecimal("10000")) > 0) {
            throw new RuntimeException("Max transfer per transaction is 10,000");
        }
        if (sender.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient funds");
        }

        // Daily Limit Check (Simple approximation for now, strict sum query required
        // for production)
        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0);
        List<Transaction> todayTx = transactionRepo.findBySenderAccountNumberOrReceiverAccountNumberAndDateTimeBetween(
                sender.getAccountNumber(), "", startOfDay, LocalDateTime.now());

        BigDecimal dailySent = todayTx.stream()
                .filter(t -> t.getSenderAccountNumber().equals(sender.getAccountNumber())
                        && t.getType() != Transaction.TransactionType.DEPOSIT)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (dailySent.add(amount).compareTo(new BigDecimal("100000")) > 0) {
            throw new RuntimeException("Daily transfer limit (100,000) exceeded");
        }
    }

    private void saveTransaction(String from, String to, BigDecimal amount, Transaction.TransactionType type,
            Transaction.TransactionStatus status) {
        Transaction tx = new Transaction();
        tx.setSenderAccountNumber(from);
        tx.setReceiverAccountNumber(to);
        tx.setAmount(amount);
        tx.setType(type);
        tx.setStatus(status);
        transactionRepo.save(tx);
    }
}
