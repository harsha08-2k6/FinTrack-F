package com.spendwise.auth.repository;

import com.spendwise.auth.entity.PasswordSetupToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface PasswordSetupTokenRepository extends JpaRepository<PasswordSetupToken, Long> {

    Optional<PasswordSetupToken> findByTokenHash(String tokenHash);

    Optional<PasswordSetupToken> findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(Long userId);

    @Modifying
    @Transactional
    void deleteByUserId(Long userId);
}

