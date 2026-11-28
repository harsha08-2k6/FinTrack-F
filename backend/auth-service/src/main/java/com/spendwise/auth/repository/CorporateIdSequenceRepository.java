package com.spendwise.auth.repository;

import com.spendwise.auth.entity.CorporateIdSequence;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CorporateIdSequenceRepository extends JpaRepository<CorporateIdSequence, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM CorporateIdSequence s WHERE s.sequenceKey = :sequenceKey")
    Optional<CorporateIdSequence> findBySequenceKeyForUpdate(@Param("sequenceKey") String sequenceKey);
}
