package com.spendwise.auth.repository;

import com.spendwise.auth.entity.AccountStatus;
import com.spendwise.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    Optional<User> findByEmail(String email);

    Optional<User> findByUsernameIgnoreCase(String username);

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    boolean existsByUsernameIgnoreCase(String username);

    boolean existsByEmailIgnoreCase(String email);

    List<User> findByAccountStatusOrderByCreatedAtDesc(AccountStatus status);

    List<User> findAllByOrderByCreatedAtDesc();

    @Query("SELECT u.employeeId FROM User u WHERE u.employeeId LIKE :pattern")
    List<String> findEmployeeIdsMatching(@Param("pattern") String pattern);
}
