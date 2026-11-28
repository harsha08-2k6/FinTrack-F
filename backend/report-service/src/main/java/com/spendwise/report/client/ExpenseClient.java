package com.spendwise.report.client;

import com.spendwise.report.dto.ExpenseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "transaction-service")
public interface ExpenseClient {

    @GetMapping("/api/transactions")
    List<ExpenseDto> getAllExpenses(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestParam(value = "type", required = false) String type,
            @RequestParam(value = "startDate", required = false) String startDate,
            @RequestParam(value = "endDate", required = false) String endDate
    );

    @GetMapping("/api/transactions/department")
    List<ExpenseDto> getDepartmentExpenses(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @RequestHeader(value = "X-Auth-Department-Id", required = false) Long departmentId,
            @RequestParam(value = "departmentId", required = false) Long targetDepartmentId,
            @RequestParam(value = "status", required = false) String status
    );
}
