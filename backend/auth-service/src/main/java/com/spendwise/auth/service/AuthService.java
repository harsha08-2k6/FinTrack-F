package com.spendwise.auth.service;

import com.spendwise.auth.dto.*;
import com.spendwise.auth.entity.AccountStatus;
import com.spendwise.auth.entity.CorporateIdSequence;
import com.spendwise.auth.entity.PasswordSetupToken;
import com.spendwise.auth.entity.User;
import com.spendwise.auth.repository.CorporateIdSequenceRepository;
import com.spendwise.auth.repository.PasswordSetupTokenRepository;
import com.spendwise.auth.repository.UserRepository;
import com.spendwise.auth.security.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final String PASSWORD_PATTERN = "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%!^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?]).{8,}$";

    private final UserRepository userRepository;
    private final PasswordSetupTokenRepository passwordSetupTokenRepository;
    private final com.spendwise.auth.repository.PasswordResetTokenRepository passwordResetTokenRepository;
    private final CorporateIdSequenceRepository corporateIdSequenceRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthEmailService authEmailService;
    private final SecureRandom secureRandom = new SecureRandom();

    @org.springframework.beans.factory.annotation.Value("${fintrack.auth.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public AuthService(UserRepository userRepository,
                       PasswordSetupTokenRepository passwordSetupTokenRepository,
                       com.spendwise.auth.repository.PasswordResetTokenRepository passwordResetTokenRepository,
                       CorporateIdSequenceRepository corporateIdSequenceRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AuthEmailService authEmailService) {
        this.userRepository = userRepository;
        this.passwordSetupTokenRepository = passwordSetupTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.corporateIdSequenceRepository = corporateIdSequenceRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authEmailService = authEmailService;
    }

    private static final Map<Long, String> DEPARTMENT_NAMES = Map.of(
            1L, "Information Technology (IT)",
            2L, "Human Resources (HR)",
            3L, "Marketing",
            4L, "Finance & Accounting",
            5L, "Operations & Facilities"
    );

    public String resolveDepartmentName(Long departmentId) {
        if (departmentId == null) return "General Corporate";
        return DEPARTMENT_NAMES.getOrDefault(departmentId, "Department #" + departmentId);
    }

    @Transactional
    public synchronized String generateNextCorporateId(String prefix) {
        int year = java.time.LocalDate.now().getYear();
        String sequenceKey = prefix + "-" + year;

        CorporateIdSequence sequence = corporateIdSequenceRepository.findBySequenceKeyForUpdate(sequenceKey)
                .orElseGet(() -> {
                    Long maxExisting = findMaxExistingSequenceNumber(prefix, year);
                    return corporateIdSequenceRepository.saveAndFlush(new CorporateIdSequence(sequenceKey, maxExisting));
                });

        long nextVal = sequence.getCurrentVal() + 1;
        sequence.setCurrentVal(nextVal);
        corporateIdSequenceRepository.saveAndFlush(sequence);

        return String.format("%s-%d-%04d", prefix, year, nextVal);
    }

    private Long findMaxExistingSequenceNumber(String prefix, int year) {
        String pattern = prefix + "-" + year + "-%";
        List<String> existingIds = userRepository.findEmployeeIdsMatching(pattern);
        long max = 0;
        for (String id : existingIds) {
            try {
                String[] parts = id.split("-");
                if (parts.length >= 3) {
                    long val = Long.parseLong(parts[2]);
                    if (val > max) max = val;
                }
            } catch (Exception ignored) {}
        }
        return max;
    }

    // ==========================================
    // 1. Manager Registration (No Password, PENDING_APPROVAL, Auto-generated Manager ID)
    // ==========================================
    @Transactional
    public RegistrationResponse registerManager(ManagerRegistrationRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email address is already registered in FinTrack.");
        }

        String generatedUsername = generateUniqueUsername(normalizedEmail);
        String generatedManagerId = generateNextCorporateId("MGR");

        User user = User.builder()
                .username(generatedUsername)
                .email(normalizedEmail)
                .password(null) // User creates password after admin approval
                .fullName(request.getFullName().trim())
                .phoneNumber(request.getPhoneNumber().trim())
                .employeeId(generatedManagerId)
                .departmentId(request.getDepartmentId())
                .designation(request.getDesignation().trim())
                .role("ROLE_MANAGER")
                .accountStatus(AccountStatus.PENDING_APPROVAL)
                .build();

        User savedUser = userRepository.save(user);
        log.info("Manager registration submitted: ID={}, Email={}, ManagerID={}", savedUser.getId(), savedUser.getEmail(), savedUser.getEmployeeId());

        RegistrationResponse response = new RegistrationResponse();
        response.setUserId(savedUser.getId());
        response.setEmail(savedUser.getEmail());
        response.setRole(savedUser.getRole());
        response.setAccountStatus(savedUser.getAccountStatus());
        response.setManagerId(generatedManagerId);
        response.setMessage("Your manager registration has been submitted successfully. Your Manager ID is " + generatedManagerId + ". Your account is awaiting Admin approval. Once approved, you will receive an email with a secure link to create your own password.");
        return response;
    }

    // ==========================================
    // 2. Employee Registration (No Password, PENDING_APPROVAL, Auto-generated Employee ID)
    // ==========================================
    @Transactional
    public RegistrationResponse registerEmployee(EmployeeRegistrationRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email address is already registered in FinTrack.");
        }

        String generatedUsername = generateUniqueUsername(normalizedEmail);
        String generatedEmployeeId = generateNextCorporateId("EMP");

        User user = User.builder()
                .username(generatedUsername)
                .email(normalizedEmail)
                .password(null) // User creates password after admin approval
                .fullName(request.getFullName().trim())
                .phoneNumber(request.getPhoneNumber().trim())
                .departmentId(request.getDepartmentId())
                .employeeId(generatedEmployeeId)
                .designation(request.getDesignation().trim())
                .role("ROLE_EMPLOYEE")
                .accountStatus(AccountStatus.PENDING_APPROVAL)
                .build();

        User savedUser = userRepository.save(user);
        log.info("Employee registration submitted: ID={}, Email={}, EmployeeID={}", savedUser.getId(), savedUser.getEmail(), savedUser.getEmployeeId());

        RegistrationResponse response = new RegistrationResponse();
        response.setUserId(savedUser.getId());
        response.setEmail(savedUser.getEmail());
        response.setRole(savedUser.getRole());
        response.setAccountStatus(savedUser.getAccountStatus());
        response.setEmployeeId(generatedEmployeeId);
        response.setMessage("Your employee registration has been submitted successfully. Your Employee ID is " + generatedEmployeeId + ". Your account is awaiting Admin approval. Once approved, you will receive an email with a secure link to create your own password.");
        return response;
    }

    // ==========================================
    // 3. Login with Strict AccountStatus Enforcement
    // ==========================================
    public AuthResponse login(LoginRequest request) {
        String identifier = request.getUsername().trim().toLowerCase();
        User user = userRepository.findByUsernameIgnoreCase(identifier)
                .or(() -> userRepository.findByEmailIgnoreCase(identifier))
                .orElse(null);

        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username/email or password.");
        }

        AccountStatus status = user.getAccountStatus() != null ? user.getAccountStatus() : AccountStatus.ACTIVE;

        switch (status) {
            case PENDING_APPROVAL:
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Your registration has been submitted and is waiting for administrator approval.");
            case APPROVED_AWAITING_PASSWORD:
            case APPROVED:
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Your account has been approved by the administrator, but you have not created your password yet. Please check your email to create your password.");
            case REJECTED:
                String reason = user.getRejectionReason() != null ? user.getRejectionReason() : "Requirements could not be validated.";
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Your registration request was rejected by the administrator. Reason: " + reason);
            case SUSPENDED:
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Your account has been suspended. Please contact the administrator.");
            case ACTIVE:
            default:
                break;
        }

        if (user.getPassword() == null || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username/email or password.");
        }

        String token = jwtService.generateToken(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                user.getDepartmentId()
        );

        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .user(mapToUserDto(user))
                .build();
    }

    // ==========================================
    // 4. Admin User Approval & Password Token Generation
    // ==========================================
    @Transactional
    public UserDto approveUser(Long adminUserId, String adminRole, Long targetUserId) {
        validateAdmin(adminRole);

        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with id: " + targetUserId));

        if (user.getAccountStatus() == AccountStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User account is already active.");
        }

        user.setAccountStatus(AccountStatus.APPROVED_AWAITING_PASSWORD);
        user.setApprovedBy(adminUserId);
        user.setApprovedAt(LocalDateTime.now());
        user.setRejectionReason(null);
        User savedUser = userRepository.save(user);

        // Invalidate previous unused setup tokens for this user
        passwordSetupTokenRepository.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId())
                .ifPresent(oldToken -> {
                    oldToken.setUsed(true);
                    passwordSetupTokenRepository.save(oldToken);
                });

        // Generate cryptographically secure single-use token (64 hex characters)
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);
        String rawToken = HexFormat.of().formatHex(randomBytes);
        String tokenHash = hashToken(rawToken);

        PasswordSetupToken setupToken = new PasswordSetupToken(
                savedUser.getId(),
                tokenHash,
                LocalDateTime.now().plusHours(24) // 24-hour expiry
        );
        passwordSetupTokenRepository.save(setupToken);

        String deptName = resolveDepartmentName(savedUser.getDepartmentId());

        String baseFrontend = (frontendUrl != null && !frontendUrl.isBlank()) ? frontendUrl.replaceAll("/+$", "") : "http://localhost:5173";
        String setupUrl = baseFrontend + "/create-password?token=" + rawToken;

        // Dispatch approval email with secure setup link
        authEmailService.sendAccountApprovedEmailAsync(
                savedUser.getEmail(),
                savedUser.getFullName(),
                savedUser.getRole(),
                deptName,
                rawToken
        );

        log.info("================================================================================");
        log.info("🔐 [PASSWORD CREATION LINK GENERATED]");
        log.info("User ID: {} | Name: {} | Email: {} | Role: {}", savedUser.getId(), savedUser.getFullName(), savedUser.getEmail(), savedUser.getRole());
        log.info("Setup URL: {}", setupUrl);
        log.info("================================================================================");

        UserDto dto = mapToUserDto(savedUser);
        dto.setSetupUrl(setupUrl);
        return dto;
    }

    // ==========================================
    // 5. Admin User Rejection
    // ==========================================
    @Transactional
    public UserDto rejectUser(Long adminUserId, String adminRole, Long targetUserId, String reason) {
        validateAdmin(adminRole);

        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with id: " + targetUserId));

        String rejectionReason = (reason != null && !reason.isBlank()) ? reason.trim() : "Registration requirements could not be verified";

        user.setAccountStatus(AccountStatus.REJECTED);
        user.setApprovedBy(adminUserId);
        user.setApprovedAt(LocalDateTime.now());
        user.setRejectionReason(rejectionReason);
        User savedUser = userRepository.save(user);

        authEmailService.sendAccountRejectedEmailAsync(savedUser.getEmail(), savedUser.getFullName(), rejectionReason);

        log.info("Administrator ID={} rejected User ID={}. Reason: {}", adminUserId, targetUserId, rejectionReason);
        return mapToUserDto(savedUser);
    }

    // ==========================================
    // 6. Resend Password Setup Link (Admin Only)
    // ==========================================
    @Transactional
    public void resendPasswordSetup(Long adminUserId, String adminRole, Long targetUserId, String targetEmail) {
        validateAdmin(adminRole);

        User user = null;
        if (targetUserId != null && targetUserId > 0) {
            user = userRepository.findById(targetUserId).orElse(null);
        } else if (targetEmail != null && !targetEmail.isBlank()) {
            user = userRepository.findByEmailIgnoreCase(targetEmail.trim()).orElse(null);
        }

        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found.");
        }

        AccountStatus st = user.getAccountStatus();
        if (st != AccountStatus.APPROVED_AWAITING_PASSWORD && st != AccountStatus.APPROVED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password setup link can only be resent for users awaiting password creation.");
        }

        // Invalidate old tokens
        passwordSetupTokenRepository.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId())
                .ifPresent(oldToken -> {
                    oldToken.setUsed(true);
                    passwordSetupTokenRepository.save(oldToken);
                });

        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);
        String rawToken = HexFormat.of().formatHex(randomBytes);
        String tokenHash = hashToken(rawToken);

        PasswordSetupToken setupToken = new PasswordSetupToken(
                user.getId(),
                tokenHash,
                LocalDateTime.now().plusHours(24)
        );
        passwordSetupTokenRepository.save(setupToken);

        String deptName = resolveDepartmentName(user.getDepartmentId());
        authEmailService.sendAccountApprovedEmailAsync(user.getEmail(), user.getFullName(), user.getRole(), deptName, rawToken);
        log.info("Resent password setup link to User ID={}", user.getId());
    }

    public void resendPasswordSetup(Long adminUserId, String adminRole, Long targetUserId) {
        resendPasswordSetup(adminUserId, adminRole, targetUserId, null);
    }

    // ==========================================
    // 6b. Validate Setup Token (Returns Email & Role for Create Password Page)
    // ==========================================
    public Map<String, Object> validateSetupToken(String rawToken) {
        if (rawToken == null || rawToken.trim().isEmpty()) {
            return Map.of("valid", false, "message", "Setup token is required.");
        }
        String tokenHash = hashToken(rawToken.trim());
        Optional<PasswordSetupToken> optToken = passwordSetupTokenRepository.findByTokenHash(tokenHash);
        if (optToken.isEmpty()) {
            return Map.of("valid", false, "message", "Invalid setup token.");
        }
        PasswordSetupToken setupToken = optToken.get();
        if (!setupToken.isValid()) {
            return Map.of("valid", false, "message", "This password setup link has expired or has already been used.");
        }
        User user = userRepository.findById(setupToken.getUserId()).orElse(null);
        if (user == null) {
            return Map.of("valid", false, "message", "Associated user account not found.");
        }
        String roleDisplay = "ROLE_MANAGER".equalsIgnoreCase(user.getRole()) ? "Manager" : "Employee";
        return Map.of(
                "valid", true,
                "email", user.getEmail(),
                "role", roleDisplay,
                "rawRole", user.getRole(),
                "fullName", user.getFullName(),
                "departmentName", resolveDepartmentName(user.getDepartmentId())
        );
    }

    // ==========================================
    // 7. Password Creation by Approved User
    // ==========================================
    @Transactional
    public Map<String, String> createPassword(CreatePasswordRequest request) {
        if (request.getNewPassword() == null || !request.getNewPassword().matches(PASSWORD_PATTERN)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character");
        }

        if (request.getConfirmPassword() != null && !request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Confirm Password does not match New Password.");
        }

        String rawToken = request.getToken().trim();
        String tokenHash = hashToken(rawToken);

        PasswordSetupToken setupToken = passwordSetupTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired password setup link."));

        if (!setupToken.isValid()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This password setup link has expired or has already been used. Please contact your administrator.");
        }

        User user = userRepository.findById(setupToken.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Associated user account not found."));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setAccountStatus(AccountStatus.ACTIVE);
        user.setActivatedAt(LocalDateTime.now());
        userRepository.save(user);

        setupToken.setUsed(true);
        setupToken.setUsedAt(LocalDateTime.now());
        passwordSetupTokenRepository.save(setupToken);

        log.info("Password created and account activated for User ID={}, Email={}", user.getId(), user.getEmail());

        return Map.of(
                "status", "SUCCESS",
                "message", "Your password has been created successfully. Your FinTrack account is now active. You can log in using your registered email address and password."
        );
    }

    // ==========================================
    // 8. Admin List of Registrations
    // ==========================================
    public List<UserDto> getPendingUsers(String adminRole, AccountStatus statusFilter) {
        validateAdmin(adminRole);

        List<User> users;
        if (statusFilter != null) {
            users = userRepository.findByAccountStatusOrderByCreatedAtDesc(statusFilter);
        } else {
            users = userRepository.findAllByOrderByCreatedAtDesc();
        }

        return users.stream().map(this::mapToUserDto).toList();
    }

    @Transactional
    public UserDto updateUserStatus(Long adminUserId, String adminRole, Long targetUserId, AccountStatus newStatus) {
        validateAdmin(adminRole);
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with id: " + targetUserId));
        user.setAccountStatus(newStatus);
        User saved = userRepository.save(user);
        log.info("Admin ID={} updated User ID={} status to {}", adminUserId, targetUserId, newStatus);
        return mapToUserDto(saved);
    }

    @Transactional
    public UserDto updateUserDepartment(Long adminUserId, String adminRole, Long targetUserId, Long departmentId) {
        validateAdmin(adminRole);
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with id: " + targetUserId));
        user.setDepartmentId(departmentId);
        User saved = userRepository.save(user);
        log.info("Admin ID={} assigned User ID={} to department ID={}", adminUserId, targetUserId, departmentId);
        return mapToUserDto(saved);
    }

    @Transactional
    public UserDto updateUserRole(Long adminUserId, String adminRole, Long targetUserId, String newRole) {
        validateAdmin(adminRole);
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with id: " + targetUserId));
        String formattedRole = newRole.startsWith("ROLE_") ? newRole.toUpperCase() : "ROLE_" + newRole.toUpperCase();
        user.setRole(formattedRole);
        if ("ROLE_MANAGER".equals(formattedRole) && (user.getEmployeeId() == null || user.getEmployeeId().startsWith("EMP-"))) {
            user.setEmployeeId(generateNextCorporateId("MGR"));
        } else if ("ROLE_EMPLOYEE".equals(formattedRole) && (user.getEmployeeId() == null || user.getEmployeeId().startsWith("MGR-"))) {
            user.setEmployeeId(generateNextCorporateId("EMP"));
        }
        User saved = userRepository.save(user);
        log.info("Admin ID={} updated User ID={} role to {} with ID={}", adminUserId, targetUserId, formattedRole, saved.getEmployeeId());
        return mapToUserDto(saved);
    }

    // ==========================================
    // Legacy / Existing Helper Methods
    // ==========================================
    public AuthResponse register(RegisterRequest request) {
        String normalizedUsername = request.getUsername().trim().toLowerCase();
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByUsernameIgnoreCase(normalizedUsername)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
        }
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        if (request.getPassword() == null || !request.getPassword().matches(PASSWORD_PATTERN)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character");
        }

        String assignedRole = (request.getRole() != null && !request.getRole().isBlank())
                ? request.getRole().trim().toUpperCase()
                : "ROLE_EMPLOYEE";
        if (!assignedRole.startsWith("ROLE_")) {
            assignedRole = "ROLE_" + assignedRole;
        }

        String corpId = "ROLE_MANAGER".equals(assignedRole)
                ? generateNextCorporateId("MGR")
                : generateNextCorporateId("EMP");

        User user = User.builder()
                .username(normalizedUsername)
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .employeeId(corpId)
                .role(assignedRole)
                .accountStatus(AccountStatus.ACTIVE)
                .departmentId(request.getDepartmentId())
                .build();

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(
                savedUser.getId(),
                savedUser.getUsername(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.getDepartmentId()
        );

        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .user(mapToUserDto(savedUser))
                .build();
    }

    public UserDto getCurrentUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return mapToUserDto(user);
    }

    public boolean validateToken(String token) {
        try {
            String username = jwtService.extractUsername(token);
            return userRepository.findByUsername(username)
                    .map(user -> jwtService.isTokenValid(token, user.getUsername()))
                    .orElse(false);
        } catch (Exception e) {
            return false;
        }
    }

    public void changePassword(Long userId, String currentPassword, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password does not match your existing password.");
        }

        if (newPassword == null || !newPassword.matches(PASSWORD_PATTERN)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    public UserDto updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (request.getEmail() != null && !request.getEmail().trim().isEmpty()) {
            String newEmail = request.getEmail().trim().toLowerCase();
            if (!newEmail.equalsIgnoreCase(user.getEmail())) {
                if (userRepository.existsByEmailIgnoreCase(newEmail)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Email address is already in use by another account.");
                }
                user.setEmail(newEmail);
            }
        }

        if (request.getFullName() != null && !request.getFullName().trim().isEmpty()) {
            user.setFullName(request.getFullName().trim());
        }

        User saved = userRepository.save(user);
        return mapToUserDto(saved);
    }

    public UserDto getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with id: " + userId));
        return mapToUserDto(user);
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with id: " + id));
        if ("ROLE_ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Administrator accounts cannot be deleted.");
        }
        passwordSetupTokenRepository.deleteByUserId(id);
        if (passwordResetTokenRepository != null) {
            passwordResetTokenRepository.deleteByUserId(id);
        }
        userRepository.delete(user);
        log.info("User ID={} ({}) successfully deleted by administrator.", id, user.getEmail());
    }

    public UserDto mapToUserDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .accountStatus(user.getAccountStatus() != null ? user.getAccountStatus() : AccountStatus.ACTIVE)
                .departmentId(user.getDepartmentId())
                .departmentName(resolveDepartmentName(user.getDepartmentId()))
                .designation(user.getDesignation())
                .phoneNumber(user.getPhoneNumber())
                .employeeId(user.getEmployeeId())
                .approvedBy(user.getApprovedBy())
                .approvedAt(user.getApprovedAt())
                .activatedAt(user.getActivatedAt())
                .rejectionReason(user.getRejectionReason())
                .createdAt(user.getCreatedAt())
                .build();
    }

    private void validateAdmin(String role) {
        if (role == null || !"ROLE_ADMIN".equalsIgnoreCase(role.trim())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Administrator privileges required.");
        }
    }

    private String generateUniqueUsername(String email) {
        String base = email.split("@")[0].toLowerCase().replaceAll("[^a-z0-9]", "");
        if (base.length() < 3) base = "user" + base;
        if (base.length() > 40) base = base.substring(0, 40);

        String candidate = base;
        int count = 1;
        while (userRepository.existsByUsernameIgnoreCase(candidate)) {
            candidate = base + count;
            count++;
        }
        return candidate;
    }

    public String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encodedhash = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(encodedhash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }
}
