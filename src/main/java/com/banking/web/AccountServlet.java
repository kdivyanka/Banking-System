package com.banking.web;

import com.banking.model.Account;
import com.banking.service.BankingService;
import com.google.gson.Gson;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.math.BigDecimal;

@WebServlet("/api/accounts/*")
public class AccountServlet extends HttpServlet {
    private BankingService bankingService = new BankingService();
    private Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");
        PrintWriter out = resp.getWriter();
        
        String pathInfo = req.getPathInfo();
        
        if (pathInfo == null || pathInfo.equals("/")) {
            // Get all accounts (in a real app, you'd want pagination)
            resp.setStatus(HttpServletResponse.SC_NOT_IMPLEMENTED);
            out.print("{\"error\": \"Listing all accounts is not implemented\"}");
            return;
        }
        
        // Extract account number from URL
        String[] pathParts = pathInfo.split("/");
        if (pathParts.length < 2) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "Invalid account number");
            return;
        }
        
        String accountNumber = pathParts[1];
        
        // Check if balance is requested
        if (pathParts.length > 2 && "balance".equals(pathParts[2])) {
            BigDecimal balance = bankingService.getBalance(accountNumber);
            if (balance == null) {
                resp.sendError(HttpServletResponse.SC_NOT_FOUND, "Account not found");
                return;
            }
            out.print("{\"balance\": " + balance + "}");
            return;
        }
        
        // Check if transactions are requested
        if (pathParts.length > 2 && "transactions".equals(pathParts[2])) {
            String transactionsJson = gson.toJson(bankingService.getTransactions(accountNumber));
            out.print(transactionsJson);
            return;
        }
        
        // Return account details
        Account account = bankingService.getAccount(accountNumber);
        if (account == null) {
            resp.sendError(HttpServletResponse.SC_NOT_FOUND, "Account not found");
            return;
        }
        
        String accountJson = gson.toJson(account);
        out.print(accountJson);
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");
        PrintWriter out = resp.getWriter();
        
        String pathInfo = req.getPathInfo();
        
        if (pathInfo == null || pathInfo.equals("/")) {
            // Create new account
            try {
                Account account = gson.fromJson(req.getReader(), Account.class);
                boolean success = bankingService.createAccount(account);
                
                if (success) {
                    resp.setStatus(HttpServletResponse.SC_CREATED);
                    out.print(gson.toJson(account));
                } else {
                    resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                    out.print("{\"error\": \"Failed to create account\"}");
                }
            } catch (Exception e) {
                resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"error\": \"Invalid account data\"}");
            }
            return;
        }
        
        // Handle other POST operations (deposit, withdraw, transfer)
        String[] pathParts = pathInfo.split("/");
        if (pathParts.length < 3) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "Invalid operation");
            return;
        }
        
        String accountNumber = pathParts[1];
        String operation = pathParts[2];
        
        // Parse request body
        String requestBody = req.getReader().lines()
                .reduce("", (accumulator, actual) -> accumulator + actual);
        
        try {
            switch (operation) {
                case "deposit":
                    handleDeposit(accountNumber, requestBody, resp);
                    break;
                case "withdraw":
                    handleWithdraw(accountNumber, requestBody, resp);
                    break;
                case "transfer":
                    handleTransfer(accountNumber, requestBody, resp);
                    break;
                default:
                    resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "Invalid operation");
            }
        } catch (Exception e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.print("{\"error\": \"" + e.getMessage() + "\"}");
        }
    }
    
    private void handleDeposit(String accountNumber, String requestBody, HttpServletResponse resp) 
            throws IOException {
        PrintWriter out = resp.getWriter();
        TransactionRequest request = gson.fromJson(requestBody, TransactionRequest.class);
        
        if (request.getAmount() == null || request.getAmount().isEmpty()) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "Amount is required");
            return;
        }
        
        try {
            BigDecimal amount = new BigDecimal(request.getAmount());
            String description = request.getDescription() != null ? request.getDescription() : "Deposit";
            
            boolean success = bankingService.deposit(accountNumber, amount, description);
            
            if (success) {
                resp.setStatus(HttpServletResponse.SC_OK);
                out.print("{\"status\": \"success\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
                out.print("{\"error\": \"Account not found\"}");
            }
        } catch (NumberFormatException e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.print("{\"error\": \"Invalid amount format\"}");
        }
    }
    
    private void handleWithdraw(String accountNumber, String requestBody, HttpServletResponse resp) 
            throws IOException {
        PrintWriter out = resp.getWriter();
        TransactionRequest request = gson.fromJson(requestBody, TransactionRequest.class);
        
        if (request.getAmount() == null || request.getAmount().isEmpty()) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "Amount is required");
            return;
        }
        
        try {
            BigDecimal amount = new BigDecimal(request.getAmount());
            String description = request.getDescription() != null ? request.getDescription() : "Withdrawal";
            
            boolean success = bankingService.withdraw(accountNumber, amount, description);
            
            if (success) {
                resp.setStatus(HttpServletResponse.SC_OK);
                out.print("{\"status\": \"success\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"error\": \"Withdrawal failed: Insufficient funds or invalid account\"}");
            }
        } catch (NumberFormatException e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.print("{\"error\": \"Invalid amount format\"}");
        }
    }
    
    private void handleTransfer(String fromAccountNumber, String requestBody, HttpServletResponse resp) 
            throws IOException {
        PrintWriter out = resp.getWriter();
        TransferRequest request = gson.fromJson(requestBody, TransferRequest.class);
        
        if (request.getAmount() == null || request.getAmount().isEmpty()) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "Amount is required");
            return;
        }
        
        if (request.getToAccount() == null || request.getToAccount().isEmpty()) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "Destination account is required");
            return;
        }
        
        try {
            BigDecimal amount = new BigDecimal(request.getAmount());
            String description = request.getDescription() != null ? request.getDescription() : "Transfer";
            
            boolean success = bankingService.transfer(
                fromAccountNumber, 
                request.getToAccount(), 
                amount, 
                description
            );
            
            if (success) {
                resp.setStatus(HttpServletResponse.SC_OK);
                out.print("{\"status\": \"success\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"error\": \"Transfer failed: Insufficient funds or invalid accounts\"}");
            }
        } catch (NumberFormatException e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.print("{\"error\": \"Invalid amount format\"}");
        }
    }
    
    // Helper classes for request parsing
    private static class TransactionRequest {
        private String amount;
        private String description;

        public String getAmount() { return amount; }
        public void setAmount(String amount) { this.amount = amount; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    private static class TransferRequest extends TransactionRequest {
        private String toAccount;

        public String getToAccount() { return toAccount; }
        public void setToAccount(String toAccount) { this.toAccount = toAccount; }
    }
}
