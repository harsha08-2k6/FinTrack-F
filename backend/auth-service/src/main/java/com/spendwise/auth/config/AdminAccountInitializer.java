package com.spendwise.auth.config;

import com.spendwise.auth.entity.AccountStatus;
import com.spendwise.auth.entity.User;
import com.spendwise.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
public class AdminAccountInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminAccountInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${FINTRACK_ADMIN_EMAIL:${fintrack.admin.email:admin@fintrack.corp}}")
    private String adminEmail;

    @Value("${FINTRACK_ADMIN_PASSWORD:${fintrack.admin.password:Admin@12345}}")
    private String adminPassword;

    @Value("${FINTRACK_ADMIN_NAME:${fintrack.admin.name:Corporate System Administrator}}")
    private String adminName;

    public AdminAccountInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String normalizedEmail = adminEmail.trim().toLowerCase();
        
        // Prevent duplicate Admin creation
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail) || userRepository.existsByUsernameIgnoreCase("admin")) {
            log.info("Corporate Admin account already initialized. Skipping creation.");
            return;
        }

        User adminUser = User.builder()
                .username("admin")
                .email(normalizedEmail)
                .fullName(adminName)
                .password(passwordEncoder.encode(adminPassword.trim()))
                .role("ROLE_ADMIN")
                .accountStatus(AccountStatus.ACTIVE)
                .departmentId(1L) // IT Department
                .designation("Chief Technology & Systems Officer")
                .phoneNumber("+1 (555) 019-2834")
                .activatedAt(LocalDateTime.now())
                .build();

        userRepository.save(adminUser);
        log.info("Default corporate Admin account successfully provisioned for: {} (ROLE_ADMIN)", normalizedEmail);
    }
}
