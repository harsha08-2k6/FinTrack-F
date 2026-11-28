package com.spendwise.report.controller;

import com.spendwise.report.dto.BudgetDto;
import com.spendwise.report.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final ReportService reportService;

    public BudgetController(ReportService reportService) {
        this.reportService = reportService;
    }

    private void validateUser(Long userId) {
        if (userId == null || userId <= 0) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User authentication required");
        }
    }

    @PostMapping("/department")
    public ResponseEntity<BudgetDto> setDepartmentBudget(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @Valid @RequestBody BudgetDto dto
    ) {
        validateUser(userId);
        if (!"ROLE_ADMIN".equalsIgnoreCase(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Administrator privileges required to assign budgets");
        }
        BudgetDto result = reportService.setDepartmentBudget(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @GetMapping("/department")
    public ResponseEntity<List<BudgetDto>> getDepartmentBudgets(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestParam(value = "month", required = false) String month
    ) {
        validateUser(userId);
        return ResponseEntity.ok(reportService.getBudgetsForMonth(month));
    }
}
