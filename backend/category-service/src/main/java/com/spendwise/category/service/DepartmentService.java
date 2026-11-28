package com.spendwise.category.service;

import com.spendwise.category.dto.DepartmentRequest;
import com.spendwise.category.dto.DepartmentResponse;
import com.spendwise.category.entity.Department;
import com.spendwise.category.repository.DepartmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DepartmentResponse getDepartmentById(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found with ID: " + id));
        return mapToResponse(dept);
    }

    public DepartmentResponse createDepartment(DepartmentRequest request) {
        String name = request.getDepartmentName().trim();
        if (departmentRepository.existsByDepartmentNameIgnoreCase(name)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Department already exists with name: " + name);
        }

        Department dept = Department.builder()
                .departmentName(name)
                .description(request.getDescription())
                .managerId(request.getManagerId())
                .build();

        Department saved = departmentRepository.save(dept);
        return mapToResponse(saved);
    }

    public DepartmentResponse updateDepartment(Long id, DepartmentRequest request) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found with ID: " + id));

        String newName = request.getDepartmentName().trim();
        if (!dept.getDepartmentName().equalsIgnoreCase(newName) && departmentRepository.existsByDepartmentNameIgnoreCase(newName)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Department already exists with name: " + newName);
        }

        dept.setDepartmentName(newName);
        dept.setDescription(request.getDescription());
        dept.setManagerId(request.getManagerId());

        Department updated = departmentRepository.save(dept);
        return mapToResponse(updated);
    }

    public void deleteDepartment(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found with ID: " + id));
        departmentRepository.delete(dept);
    }

    @Transactional(readOnly = true)
    public List<Object> getDepartmentEmployees(Long departmentId) {
        getDepartmentById(departmentId);
        return List.of();
    }

    @Transactional(readOnly = true)
    public Object getDepartmentManager(Long departmentId) {
        Department dept = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found with ID: " + departmentId));
        if (dept.getManagerId() == null) {
            return null;
        }
        return java.util.Map.of("managerId", dept.getManagerId(), "departmentId", dept.getId(), "departmentName", dept.getDepartmentName());
    }

    public DepartmentResponse mapToResponse(Department dept) {
        return new DepartmentResponse(
                dept.getId(),
                dept.getDepartmentName(),
                dept.getDescription(),
                dept.getManagerId(),
                dept.getCreatedAt()
        );
    }
}
