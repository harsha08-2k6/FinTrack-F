package com.spendwise.transaction.controller;

import com.spendwise.transaction.dto.TransactionRequest;
import com.spendwise.transaction.dto.TransactionResponse;
import com.spendwise.transaction.entity.TransactionType;
import com.spendwise.transaction.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    private void validateUser(Long userId) {
        if (userId == null || userId <= 0) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User authentication required");
        }
    }

    // ==========================================
    // Unified Transaction Endpoints: /api/transactions
    // ==========================================

    @PostMapping("/api/transactions")
    public ResponseEntity<TransactionResponse> createTransaction(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Department-Id", required = false) Long departmentId,
            @Valid @RequestBody TransactionRequest request) {
        validateUser(userId);
        TransactionResponse response = transactionService.createTransaction(userId, departmentId, request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PatchMapping("/api/transactions/{id}/approve")
    public ResponseEntity<TransactionResponse> approveExpense(
            @PathVariable Long id,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @RequestHeader(value = "X-Auth-Department-Id", required = false) Long departmentId) {
        validateUser(userId);
        TransactionResponse response = transactionService.approveExpense(userId, role, departmentId, id);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/api/transactions/{id}/reject")
    public ResponseEntity<TransactionResponse> rejectExpense(
            @PathVariable Long id,
            @RequestBody(required = false) com.spendwise.transaction.dto.RejectionRequest rejectionRequest,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @RequestHeader(value = "X-Auth-Department-Id", required = false) Long departmentId) {
        validateUser(userId);
        String reason = (rejectionRequest != null) ? rejectionRequest.getReason() : "Rejected by manager";
        TransactionResponse response = transactionService.rejectExpense(userId, role, departmentId, id, reason);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/api/transactions/department")
    public ResponseEntity<List<TransactionResponse>> getDepartmentExpenses(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @RequestHeader(value = "X-Auth-Department-Id", required = false) Long departmentId,
            @RequestParam(value = "departmentId", required = false) Long targetDeptId,
            @RequestParam(value = "status", required = false) com.spendwise.transaction.entity.ApprovalStatus status) {
        validateUser(userId);
        List<TransactionResponse> list = transactionService.getDepartmentExpenses(userId, role, departmentId, targetDeptId, status);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/api/transactions")
    public ResponseEntity<List<TransactionResponse>> getTransactions(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestParam(value = "type", required = false) TransactionType type,
            @RequestParam(value = "categoryId", required = false) Long categoryId,
            @RequestParam(value = "startDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(value = "endDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        validateUser(userId);
        List<TransactionResponse> list = transactionService.getTransactions(userId, type, categoryId, startDate, endDate);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/api/transactions/page")
    public ResponseEntity<Page<TransactionResponse>> getTransactionsPaged(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestParam(value = "type", required = false) TransactionType type,
            @RequestParam(value = "categoryId", required = false) Long categoryId,
            @RequestParam(value = "startDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(value = "endDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size,
            @RequestParam(value = "sortBy", defaultValue = "transactionDate") String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc") String sortDir) {
        validateUser(userId);
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<TransactionResponse> result = transactionService.getTransactionsPaged(userId, type, categoryId, startDate, endDate, pageable);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/api/transactions/{id}")
    public ResponseEntity<TransactionResponse> getTransactionById(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @PathVariable("id") Long id) {
        validateUser(userId);
        TransactionResponse response = transactionService.getTransactionById(userId, id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/api/transactions/{id}")
    public ResponseEntity<TransactionResponse> updateTransaction(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @PathVariable("id") Long id,
            @Valid @RequestBody TransactionRequest request) {
        validateUser(userId);
        TransactionResponse response = transactionService.updateTransaction(userId, id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/api/transactions/{id}")
    public ResponseEntity<Void> deleteTransaction(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @PathVariable("id") Long id) {
        validateUser(userId);
        transactionService.deleteTransaction(userId, id);
        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // Income Specific Endpoints: /api/income & /api/transactions/income
    // Restricted strictly to Corporate Administrators (ROLE_ADMIN)
    // ==========================================

    @GetMapping({"/api/income", "/api/transactions/income"})
    public ResponseEntity<List<TransactionResponse>> getIncome(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @RequestParam(value = "startDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(value = "endDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        validateUser(userId);
        if (role != null && !role.equalsIgnoreCase("ROLE_ADMIN") && !role.equalsIgnoreCase("ADMIN")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Income management is restricted to Corporate Administrators.");
        }
        List<TransactionResponse> list = transactionService.getTransactions(userId, TransactionType.INCOME, null, startDate, endDate);
        return ResponseEntity.ok(list);
    }

    @PostMapping({"/api/income", "/api/transactions/income"})
    public ResponseEntity<TransactionResponse> createIncome(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @Valid @RequestBody TransactionRequest request) {
        validateUser(userId);
        if (role != null && !role.equalsIgnoreCase("ROLE_ADMIN") && !role.equalsIgnoreCase("ADMIN")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Income management is restricted to Corporate Administrators.");
        }
        request.setType(TransactionType.INCOME);
        TransactionResponse response = transactionService.createTransaction(userId, request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping({"/api/income/{id}"})
    public ResponseEntity<TransactionResponse> getIncomeById(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @PathVariable("id") Long id) {
        validateUser(userId);
        if (role != null && !role.equalsIgnoreCase("ROLE_ADMIN") && !role.equalsIgnoreCase("ADMIN")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Income management is restricted to Corporate Administrators.");
        }
        TransactionResponse response = transactionService.getTransactionById(userId, id);
        if (response.getType() != TransactionType.INCOME) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Income record not found with id: " + id);
        }
        return ResponseEntity.ok(response);
    }

    @PutMapping({"/api/income/{id}"})
    public ResponseEntity<TransactionResponse> updateIncome(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @PathVariable("id") Long id,
            @Valid @RequestBody TransactionRequest request) {
        validateUser(userId);
        if (role != null && !role.equalsIgnoreCase("ROLE_ADMIN") && !role.equalsIgnoreCase("ADMIN")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Income management is restricted to Corporate Administrators.");
        }
        TransactionResponse existing = transactionService.getTransactionById(userId, id);
        if (existing.getType() != TransactionType.INCOME) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Income record not found with id: " + id);
        }
        request.setType(TransactionType.INCOME);
        TransactionResponse response = transactionService.updateTransaction(userId, id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping({"/api/income/{id}"})
    public ResponseEntity<Void> deleteIncome(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @PathVariable("id") Long id) {
        validateUser(userId);
        if (role != null && !role.equalsIgnoreCase("ROLE_ADMIN") && !role.equalsIgnoreCase("ADMIN")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Income management is restricted to Corporate Administrators.");
        }
        TransactionResponse existing = transactionService.getTransactionById(userId, id);
        if (existing.getType() != TransactionType.INCOME) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Income record not found with id: " + id);
        }
        transactionService.deleteTransaction(userId, id);
        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // Expense Specific Endpoints: /api/expenses & /api/transactions/expenses
    // ==========================================

    @GetMapping({"/api/expenses", "/api/transactions/expenses"})
    public ResponseEntity<List<TransactionResponse>> getExpenses(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestParam(value = "categoryId", required = false) Long categoryId,
            @RequestParam(value = "startDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(value = "endDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        validateUser(userId);
        List<TransactionResponse> list = transactionService.getTransactions(userId, TransactionType.EXPENSE, categoryId, startDate, endDate);
        return ResponseEntity.ok(list);
    }

    @PostMapping({"/api/expenses", "/api/transactions/expenses"})
    public ResponseEntity<TransactionResponse> createExpense(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @Valid @RequestBody TransactionRequest request) {
        validateUser(userId);
        request.setType(TransactionType.EXPENSE);
        TransactionResponse response = transactionService.createTransaction(userId, request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping({"/api/expenses/summary", "/api/transactions/expenses/summary"})
    public ResponseEntity<Map<String, Object>> getExpenseSummary(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId) {
        validateUser(userId);
        return ResponseEntity.ok(transactionService.getExpenseSummary(userId));
    }

    @GetMapping({"/api/expenses/{id}"})
    public ResponseEntity<TransactionResponse> getExpenseById(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @PathVariable("id") Long id) {
        validateUser(userId);
        TransactionResponse response = transactionService.getTransactionById(userId, id);
        if (response.getType() != TransactionType.EXPENSE) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found with id: " + id);
        }
        return ResponseEntity.ok(response);
    }

    @PutMapping({"/api/expenses/{id}"})
    public ResponseEntity<TransactionResponse> updateExpense(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @PathVariable("id") Long id,
            @Valid @RequestBody TransactionRequest request) {
        validateUser(userId);
        TransactionResponse existing = transactionService.getTransactionById(userId, id);
        if (existing.getType() != TransactionType.EXPENSE) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found with id: " + id);
        }
        request.setType(TransactionType.EXPENSE);
        TransactionResponse response = transactionService.updateTransaction(userId, id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping({"/api/expenses/{id}"})
    public ResponseEntity<Void> deleteExpense(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @PathVariable("id") Long id) {
        validateUser(userId);
        TransactionResponse existing = transactionService.getTransactionById(userId, id);
        if (existing.getType() != TransactionType.EXPENSE) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found with id: " + id);
        }
        transactionService.deleteTransaction(userId, id);
        return ResponseEntity.noContent().build();
    }
}
