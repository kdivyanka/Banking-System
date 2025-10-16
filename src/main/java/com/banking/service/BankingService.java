package com.banking.service;

import com.banking.dao.AccountDAO;
import com.banking.dao.TransactionDAO;
import com.banking.model.Account;
import com.banking.model.Transaction;

import java.math.BigDecimal;
import java.util.List;

public class BankingService {
    private AccountDAO accountDAO;
    private TransactionDAO transactionDAO;

    public BankingService() {
        this.accountDAO = new AccountDAO();
        this.transactionDAO = new TransactionDAO();
    }

    // Create a new account
    public boolean createAccount(Account account) {
        return accountDAO.createAccount(account);
    }

    // Get account details
    public Account getAccount(String accountNumber) {
        return accountDAO.getAccount(accountNumber);
    }

    // Deposit money
    public boolean deposit(String accountNumber, BigDecimal amount, String description) {
        Account account = accountDAO.getAccount(accountNumber);
        if (account == null) {
            return false;
        }

        BigDecimal newBalance = account.getBalance().add(amount);
        boolean success = accountDAO.updateBalance(accountNumber, newBalance);
        
        if (success) {
            // Record the transaction
            Transaction transaction = new Transaction(
                accountNumber,
                "DEPOSIT",
                amount,
                description
            );
            transactionDAO.recordTransaction(transaction);
        }
        
        return success;
    }

    // Withdraw money
    public boolean withdraw(String accountNumber, BigDecimal amount, String description) {
        Account account = accountDAO.getAccount(accountNumber);
        if (account == null || account.getBalance().compareTo(amount) < 0) {
            return false; // Insufficient balance or account doesn't exist
        }

        BigDecimal newBalance = account.getBalance().subtract(amount);
        boolean success = accountDAO.updateBalance(accountNumber, newBalance);
        
        if (success) {
            // Record the transaction
            Transaction transaction = new Transaction(
                accountNumber,
                "WITHDRAWAL",
                amount,
                description
            );
            transactionDAO.recordTransaction(transaction);
        }
        
        return success;
    }

    // Transfer money between accounts
    public boolean transfer(String fromAccountNumber, String toAccountNumber, BigDecimal amount, String description) {
        // Start transaction
        boolean success = withdraw(fromAccountNumber, amount, 
            "Transfer to " + toAccountNumber + ": " + description);
        
        if (success) {
            success = deposit(toAccountNumber, amount, 
                "Transfer from " + fromAccountNumber + ": " + description);
            
            if (!success) {
                // Rollback the withdrawal if deposit fails
                deposit(fromAccountNumber, amount, "Transfer rollback");
                return false;
            }
        }
        
        return success;
    }

    // Get account balance
    public BigDecimal getBalance(String accountNumber) {
        Account account = accountDAO.getAccount(accountNumber);
        return (account != null) ? account.getBalance() : null;
    }

    // Get all transactions for an account
    public List<Transaction> getTransactions(String accountNumber) {
        return transactionDAO.getAccountTransactions(accountNumber);
    }

    // Get all accounts for a customer
    public List<Account> getCustomerAccounts(int customerId) {
        return accountDAO.getCustomerAccounts(customerId);
    }
}
