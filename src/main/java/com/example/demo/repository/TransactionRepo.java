package com.example.demo.repository;

import com.example.demo.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface TransactionRepo extends JpaRepository<Transaction, Long> {

    // Find all involved transactions (Sent OR Received)
    List<Transaction> findBySenderAccountNumberOrReceiverAccountNumberOrderByDateTimeDesc(String senderAcc,
            String receiverAcc);

    // For Monthly Statements
    List<Transaction> findBySenderAccountNumberOrReceiverAccountNumberAndDateTimeBetween(
            String senderAcc, String receiverAcc, LocalDateTime start, LocalDateTime end);
}
