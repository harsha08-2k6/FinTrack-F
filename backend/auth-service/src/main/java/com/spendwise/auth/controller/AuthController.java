package com.spendwise.auth.controller;

import com.spendwise.auth.dto.*;
import com.spendwise.auth.service.AuthService;
import com.spendwise.auth.service.PasswordResetService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    @Value("${fintrack.internal.gateway-key:${INTERNAL_GATEWAY_KEY:}}")
    private String internalGatewayKey;

    public AuthController(AuthService authService, PasswordResetService passwordResetService) {
        this.authService = authService;
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request,
            HttpServletRequest httpRequest) {
        String clientIp = resolveClientIp(httpRequest);
        passwordResetService.processForgotPassword(request, clientIp);
        return ResponseEntity.ok(Map.of(
                "message", "Password reset instructions have been dispatched to your registered email address."));
    }

    @PostMapping("/validate-reset-token")
    public ResponseEntity<Map<String, Object>> validateResetToken(
            @Valid @RequestBody ValidateResetTokenRequest request) {
        boolean isValid = passwordResetService.validateToken(request.getToken());
        return ResponseEntity.ok(Map.of("valid", isValid));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(request);
        return ResponseEntity.ok(
                Map.of("message", "Password has been successfully reset. You can now log in with your new password."));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/register/manager")
    public ResponseEntity<RegistrationResponse> registerManager(
            @Valid @RequestBody ManagerRegistrationRequest request) {
        RegistrationResponse response = authService.registerManager(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/register/employee")
    public ResponseEntity<RegistrationResponse> registerEmployee(
            @Valid @RequestBody EmployeeRegistrationRequest request) {
        RegistrationResponse response = authService.registerEmployee(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/create-password")
    public ResponseEntity<Map<String, String>> createPassword(@Valid @RequestBody CreatePasswordRequest request) {
        Map<String, String> response = authService.createPassword(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping({"/admin/pending-users", "/admin/users"})
    public ResponseEntity<java.util.List<UserDto>> getPendingUsers(
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @RequestParam(value = "status", required = false) com.spendwise.auth.entity.AccountStatus status) {
        java.util.List<UserDto> users = authService.getPendingUsers(role, status);
        return ResponseEntity.ok(users);
    }

    @PutMapping("/admin/users/{userId}/status")
    public ResponseEntity<UserDto> updateUserStatus(
            @PathVariable("userId") Long targetUserId,
            @RequestParam("status") com.spendwise.auth.entity.AccountStatus status,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long adminUserId,
            @RequestHeader(value = "X-Auth-Role", required = false) String adminRole) {
        UserDto updated = authService.updateUserStatus(adminUserId, adminRole, targetUserId, status);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/admin/users/{userId}/department")
    public ResponseEntity<UserDto> updateUserDepartment(
            @PathVariable("userId") Long targetUserId,
            @RequestParam("departmentId") Long departmentId,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long adminUserId,
            @RequestHeader(value = "X-Auth-Role", required = false) String adminRole) {
        UserDto updated = authService.updateUserDepartment(adminUserId, adminRole, targetUserId, departmentId);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/admin/users/{userId}/role")
    public ResponseEntity<UserDto> updateUserRole(
            @PathVariable("userId") Long targetUserId,
            @RequestParam("role") String newRole,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long adminUserId,
            @RequestHeader(value = "X-Auth-Role", required = false) String adminRole) {
        UserDto updated = authService.updateUserRole(adminUserId, adminRole, targetUserId, newRole);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/admin/users/{userId}/approve")
    public ResponseEntity<UserDto> approveUser(
            @PathVariable("userId") Long targetUserId,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long adminUserId,
            @RequestHeader(value = "X-Auth-Role", required = false) String adminRole) {
        UserDto approved = authService.approveUser(adminUserId, adminRole, targetUserId);
        return ResponseEntity.ok(approved);
    }

    @PutMapping("/admin/users/{userId}/reject")
    public ResponseEntity<UserDto> rejectUser(
            @PathVariable("userId") Long targetUserId,
            @RequestBody(required = false) ApprovalDecisionRequest decisionRequest,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long adminUserId,
            @RequestHeader(value = "X-Auth-Role", required = false) String adminRole) {
        String reason = decisionRequest != null ? decisionRequest.getReason() : null;
        UserDto rejected = authService.rejectUser(adminUserId, adminRole, targetUserId, reason);
        return ResponseEntity.ok(rejected);
    }

    @GetMapping("/validate-setup-token")
    public ResponseEntity<Map<String, Object>> validateSetupToken(@RequestParam("token") String token) {
        Map<String, Object> response = authService.validateSetupToken(token);
        return ResponseEntity.ok(response);
    }

    @PostMapping({"/resend-password-setup", "/admin/resend-password-setup"})
    public ResponseEntity<Map<String, String>> resendPasswordSetup(
            @RequestParam(value = "userId", required = false) Long targetUserId,
            @RequestParam(value = "email", required = false) String targetEmail,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long adminUserId,
            @RequestHeader(value = "X-Auth-Role", required = false) String adminRole) {
        authService.resendPasswordSetup(adminUserId, adminRole, targetUserId, targetEmail);
        return ResponseEntity.ok(Map.of("message", "Password setup link has been resent successfully."));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUser(@AuthenticationPrincipal Object principal) {
        if (principal instanceof com.spendwise.auth.entity.User user) {
            return ResponseEntity.ok(authService.mapToUserDto(user));
        } else if (principal instanceof UserDetails userDetails) {
            return ResponseEntity.ok(authService.getCurrentUser(userDetails.getUsername()));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<UserDto> getUserById(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-Internal-Gateway-Key", required = false) String gatewayKey) {
        String expected = internalGatewayKey == null ? "" : internalGatewayKey.trim();
        if (!expected.isEmpty()) {
            if (gatewayKey == null || !MessageDigest.isEqual(
                    expected.getBytes(StandardCharsets.UTF_8),
                    gatewayKey.trim().getBytes(StandardCharsets.UTF_8))) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Internal service authentication required");
            }
        }
        return ResponseEntity.ok(authService.getUserById(id));
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long headerUserId,
            @AuthenticationPrincipal Object principal,
            @Valid @RequestBody ChangePasswordRequest request) {
        Long userId = resolveUserId(headerUserId, principal);
        authService.changePassword(userId, request.getCurrentPassword(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("message", "Password changed successfully."));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserDto> updateProfile(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long headerUserId,
            @AuthenticationPrincipal Object principal,
            @Valid @RequestBody UpdateProfileRequest request) {
        Long userId = resolveUserId(headerUserId, principal);
        UserDto updated = authService.updateProfile(userId, request);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/validate")
    public ResponseEntity<Map<String, Object>> validateToken(@RequestParam("token") String token) {
        boolean isValid = authService.validateToken(token);
        return ResponseEntity.ok(Map.of("valid", isValid));
    }

    @DeleteMapping("/me")
    public ResponseEntity<Map<String, String>> deleteMyAccount(
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long headerUserId,
            @AuthenticationPrincipal Object principal) {
        Long userId = resolveUserId(headerUserId, principal);
        authService.deleteUser(userId);
        return ResponseEntity.ok(Map.of("message", "User account deleted successfully."));
    }

    @DeleteMapping({"/admin/users/{id}", "/admin/delete/{id}", "/users/{id}/delete"})
    public ResponseEntity<Map<String, String>> deleteUserByAdminId(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-Authenticated-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-Auth-Role", required = false) String role,
            @AuthenticationPrincipal Object principal) {
        
        boolean isAdmin = (role != null && role.contains("ADMIN"));
        if (!isAdmin && principal instanceof com.spendwise.auth.entity.User user) {
            isAdmin = "ROLE_ADMIN".equalsIgnoreCase(user.getRole());
        }
        if (!isAdmin) {
            var auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().contains("ADMIN"))) {
                isAdmin = true;
            }
        }
        if (!isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Administrator privileges required");
        }

        if (headerUserId != null && headerUserId.equals(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Administrators cannot delete their own account.");
        }

        authService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User deleted successfully by administrator."));
    }

    private Long resolveUserId(Long headerUserId, Object principal) {
        if (principal instanceof com.spendwise.auth.entity.User user) {
            if (headerUserId != null && !headerUserId.equals(user.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Authenticated identity mismatch");
            }
            return user.getId();
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User authentication required");
    }

    private String resolveClientIp(HttpServletRequest request) {
        if (request == null)
            return "unknown";
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        String ip = (xForwardedFor != null && !xForwardedFor.isBlank())
                ? xForwardedFor.split(",")[0].trim()
                : request.getRemoteAddr();
        if (ip == null || ip.isBlank())
            return "unknown";
        return ip.length() > 45 ? ip.substring(0, 45) : ip;
    }
}
