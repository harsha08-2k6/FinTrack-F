package com.spendwise.report.repository;

import com.spendwise.report.entity.DepartmentBudget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DepartmentBudgetRepository extends JpaRepository<DepartmentBudget, Long> {
    Optional<DepartmentBudget> findByDepartmentIdAndBudgetMonth(Long departmentId, String budgetMonth);
    List<DepartmentBudget> findByBudgetMonth(String budgetMonth);
    List<DepartmentBudget> findByDepartmentId(Long departmentId);
}
