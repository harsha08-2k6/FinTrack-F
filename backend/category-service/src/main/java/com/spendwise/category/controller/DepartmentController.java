package com.spendwise.category.controller;

import com.spendwise.category.dto.DepartmentRequest;
import com.spendwise.category.dto.DepartmentResponse;
import com.spendwise.category.service.DepartmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    private void validateUser(Long userId) {
        if (userId == null || userId <= 0) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User authentication required");
        }
    }

    private void requireAdminRole(String role) {
        if (!"ROLE_ADMIN".equalsIgnoreCase(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Administrator privileges required");
        }
    }

    @GetMapping
    public ResponseEntity<List<DepartmentResponse>> getAllDepartments() {
        return ResponseEntity.ok(departmentService.getAllDepartments());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DepartmentResponse> getDepartmentById(@PathVariable Long id) {
        return ResponseEntity.ok(departmentService.getDepartmentById(id));
    }

    @GetMapping("/{id}/employees")
    public ResponseEntity<List<Object>> getDepartmentEmployees(@PathVariable Long id) {
        return ResponseEntity.ok(departmentService.getDepartmentEmployees(id));
    }

    @GetMapping("/{id}/manager")
    public ResponseEntity<Object> getDepartmentManager(@PathVariable Long id) {
        return ResponseEntity.ok(departmentService.getDepartmentManager(id));
    }

    @PostMapping
    public ResponseEntity<DepartmentResponse> createDepartment(
            @Valid @RequestBody DepartmentRequest request,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role
    ) {
        validateUser(userId);
        requireAdminRole(role);
        DepartmentResponse created = departmentService.createDepartment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DepartmentResponse> updateDepartment(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentRequest request,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role
    ) {
        validateUser(userId);
        requireAdminRole(role);
        DepartmentResponse updated = departmentService.updateDepartment(id, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDepartment(
            @PathVariable Long id,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role
    ) {
        validateUser(userId);
        requireAdminRole(role);
        departmentService.deleteDepartment(id);
        return ResponseEntity.noContent().build();
    }
}
