package com.spendwise.category.config;

import com.spendwise.category.entity.Category;
import com.spendwise.category.entity.Department;
import com.spendwise.category.repository.CategoryRepository;
import com.spendwise.category.repository.DepartmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class CorporateDataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(CorporateDataInitializer.class);

    private final DepartmentRepository departmentRepository;
    private final CategoryRepository categoryRepository;

    public CorporateDataInitializer(DepartmentRepository departmentRepository, CategoryRepository categoryRepository) {
        this.departmentRepository = departmentRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) {
        seedDepartments();
        seedCorporateCategories();
    }

    private void seedDepartments() {
        if (departmentRepository.count() == 0) {
            log.info("Seeding default enterprise departments...");
            List<Department> defaults = List.of(
                    Department.builder().departmentName("IT").description("Information Technology and Infrastructure").build(),
                    Department.builder().departmentName("HR").description("Human Resources and Talent Acquisition").build(),
                    Department.builder().departmentName("Marketing").description("Marketing, Branding and Advertising").build(),
                    Department.builder().departmentName("Finance").description("Corporate Finance and Accounting").build(),
                    Department.builder().departmentName("Operations").description("Business Operations and Logistics").build()
            );
            departmentRepository.saveAll(defaults);
            log.info("Enterprise departments seeded successfully: IT, HR, Marketing, Finance, Operations");
        }
    }

    private void seedCorporateCategories() {
        List<String> corporateCats = List.of(
                "Office Rent",
                "Employee Travel",
                "Marketing Campaigns",
                "Equipment Purchases",
                "Electricity and Internet",
                "Software Subscriptions",
                "Office Supplies"
        );

        for (String catName : corporateCats) {
            if (!categoryRepository.existsByNameIgnoreCaseAndUserIdIsNull(catName)) {
                Category cat = Category.builder()
                        .name(catName)
                        .description("Corporate business expense category for " + catName)
                        .icon("briefcase")
                        .colorCode("#0284c7")
                        .budgetLimit(BigDecimal.ZERO)
                        .userId(null) // global corporate category
                        .build();
                categoryRepository.save(cat);
            }
        }
    }
}
