package com.spendwise.auth.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "corporate_id_sequences")
public class CorporateIdSequence {

    @Id
    @Column(name = "sequence_key", length = 30)
    private String sequenceKey; // e.g. "EMP-2026", "MGR-2026"

    @Column(name = "current_val", nullable = false)
    private Long currentVal;

    public CorporateIdSequence() {}

    public CorporateIdSequence(String sequenceKey, Long currentVal) {
        this.sequenceKey = sequenceKey;
        this.currentVal = currentVal;
    }

    public String getSequenceKey() {
        return sequenceKey;
    }

    public void setSequenceKey(String sequenceKey) {
        this.sequenceKey = sequenceKey;
    }

    public Long getCurrentVal() {
        return currentVal;
    }

    public void setCurrentVal(Long currentVal) {
        this.currentVal = currentVal;
    }
}
