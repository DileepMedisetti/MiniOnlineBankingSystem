package com.example.demo.dto;

import java.math.BigDecimal;

public class TransferRequest {
    private String senderAccountNumber; // From context usually, but good to have explicit or derived
    private String pin;

    // For specific operations
    private String receiverAccountNumber;
    private String receiverName;
    private String receiverMobile;
    private BigDecimal amount;

    // Getters/Setters
    public String getSenderAccountNumber() {
        return senderAccountNumber;
    }

    public void setSenderAccountNumber(String s) {
        this.senderAccountNumber = s;
    }

    public String getPin() {
        return pin;
    }

    public void setPin(String p) {
        this.pin = p;
    }

    public String getReceiverAccountNumber() {
        return receiverAccountNumber;
    }

    public void setReceiverAccountNumber(String r) {
        this.receiverAccountNumber = r;
    }

    public String getReceiverName() {
        return receiverName;
    }

    public void setReceiverName(String n) {
        this.receiverName = n;
    }

    public String getReceiverMobile() {
        return receiverMobile;
    }

    public void setReceiverMobile(String m) {
        this.receiverMobile = m;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal a) {
        this.amount = a;
    }
}
