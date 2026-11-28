package com.spendwise.report.controller;

import com.spendwise.report.dto.*;
import com.spendwise.report.entity.BudgetAlert;
import com.spendwise.report.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    private void validateUser(Long userId) {
        if (userId == null || userId <= 0) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User authentication required");
        }
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardReportDto> getDashboardReport(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId
    ) {
        validateUser(userId);
        return ResponseEntity.ok(reportService.getDashboardReport(userId));
    }

    @GetMapping("/category-breakdown")
    public ResponseEntity<List<CategoryBreakdownDto>> getCategoryBreakdown(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestParam(value = "yearMonth", required = false) String yearMonth
    ) {
        validateUser(userId);
        return ResponseEntity.ok(reportService.getCategoryBreakdown(userId, yearMonth));
    }

    @GetMapping("/monthly-trends")
    public ResponseEntity<List<MonthlyTrendDto>> getMonthlyTrends(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId
    ) {
        validateUser(userId);
        return ResponseEntity.ok(reportService.getMonthlyTrends(userId));
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<BudgetAlert>> getBudgetAlerts(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId
    ) {
        validateUser(userId);
        return ResponseEntity.ok(reportService.getBudgetAlerts(userId));
    }

    // ==========================================
    // Corporate Financial Expense Analytics & Budget Endpoints
    // ==========================================

    @GetMapping("/department-summary")
    public ResponseEntity<DepartmentSummaryDto> getDepartmentSummary(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @RequestHeader(value = "X-Auth-Department-Id", required = false) Long departmentId,
            @RequestParam(value = "departmentId", required = false) Long targetDeptId,
            @RequestParam(value = "month", required = false) String month
    ) {
        validateUser(userId);
        DepartmentSummaryDto summary = reportService.getDepartmentSummary(userId, role, departmentId, targetDeptId, month);
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/company-summary")
    public ResponseEntity<CompanySummaryDto> getCompanySummary(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @RequestParam(value = "month", required = false) String month
    ) {
        validateUser(userId);
        CompanySummaryDto summary = reportService.getCompanySummary(userId, role, month);
        return ResponseEntity.ok(summary);
    }

    @PostMapping("/budgets/department")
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

    @GetMapping("/budgets/department")
    public ResponseEntity<List<BudgetDto>> getDepartmentBudgets(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestParam(value = "month", required = false) String month
    ) {
        validateUser(userId);
        return ResponseEntity.ok(reportService.getBudgetsForMonth(month));
    }

    @GetMapping({"/budget-forecast", "/financial-prediction", "/prediction"})
    public ResponseEntity<BudgetForecastDto> getBudgetForecast(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @RequestHeader(value = "X-Auth-Department-Id", required = false) Long departmentId,
            @RequestParam(value = "departmentId", required = false) Long targetDeptId,
            @RequestParam(value = "categoryId", required = false) Long categoryId,
            @RequestParam(value = "growthRate", required = false) java.math.BigDecimal growthRate,
            @RequestParam(value = "contingencyPercentage", required = false) java.math.BigDecimal contingencyPercentage,
            @RequestParam(value = "scenario", required = false) String scenario,
            @RequestParam(value = "historicalMonths", required = false) Integer historicalMonths,
            @RequestParam(value = "futureMonths", required = false) Integer futureMonths
    ) {
        validateUser(userId);
        BudgetForecastDto forecast = reportService.getBudgetForecast(userId, role, departmentId, targetDeptId, categoryId, growthRate, contingencyPercentage, scenario, historicalMonths, futureMonths);
        return ResponseEntity.ok(forecast);
    }
}
