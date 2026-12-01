(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t49", {
    title: "Topic 49 – Spring Data JPA Repositories and CRUD",
    summary:
      "Extending JpaRepository<T, ID>, ready-made CRUD methods (save, findById, findAll, deleteById, existsById, count), implementing a Service CRUD layer, how save() chooses persist vs merge, and Derived Query Methods.",
    classHierarchy: {
      type: "hierarchy",
      title: "Spring Data JPA Repository Hierarchy",
      subtitle:
        "Repository, CrudRepository, ListCrudRepository, PagingAndSortingRepository, and JpaRepository are interfaces; Spring generates the concrete proxy class at runtime.",
      tiers: [
        {
          nodes: [
            {
              name: "Repository<T, ID>",
              kind: "interface",
              sub: "Marker interface",
              detail: "Root Spring Data repository interface capturing domain type T and ID type ID.",
            },
          ],
        },
        {
          relation: "extends Repository<T, ID>",
          nodes: [
            {
              name: "CrudRepository<T, ID>",
              kind: "interface",
              sub: "save / findById / deleteById / count",
              detail: "Provides core CRUD operations.",
            },
            {
              name: "PagingAndSortingRepository<T, ID>",
              kind: "interface",
              sub: "findAll(Pageable) / findAll(Sort)",
              detail: "Adds pagination and sorting capabilities.",
            },
          ],
        },
        {
          relation: "extends ListCrudRepository & ListPagingAndSortingRepository",
          nodes: [
            {
              name: "JpaRepository<T, ID>",
              kind: "interface",
              sub: "Spring Data JPA",
              detail: "Combines CRUD, List returns, pagination, sorting, flush(), and batch operations.",
            },
          ],
        },
        {
          relation: "implemented by developer / backed at runtime by SimpleJpaRepository",
          nodes: [
            {
              name: "EmployeeRepository",
              kind: "interface",
              sub: "extends JpaRepository<Employee, Long>",
              detail: "Your application repository interface — supports derived query methods like findBySalaryGreaterThan().",
            },
            {
              name: "SimpleJpaRepository<T, ID>",
              kind: "class",
              sub: "Runtime JPA implementation",
              detail: "Spring Data JPA class backing repository proxies using EntityManager.",
            },
          ],
        },
      ],
    },
    markdown: `Now we reach something you'll use regularly in Spring Boot projects.

## 1. What is Spring Data JPA?

Spring Data JPA simplifies database operations by providing repository interfaces.

Instead of manually implementing common CRUD methods, you can extend a Spring Data repository interface.

CRUD means:
- **Create**
- **Read**
- **Update**
- **Delete**

## 2. What is JpaRepository?

\`JpaRepository\` is an interface provided by Spring Data JPA. It gives you many ready-made database methods.

For example:

\`\`\`java
public interface EmployeeRepository
        extends JpaRepository<Employee, Long> {
}
\`\`\`

Here:
- \`Employee\` is the entity type.
- \`Long\` is the primary key type.

You don't need to implement the basic methods yourself. Spring Data JPA provides the implementation at runtime.

## 3. Important JpaRepository methods

| Method | Purpose |
| --- | --- |
| \`save()\` | Saves or updates an entity |
| \`findById()\` | Finds an entity by ID |
| \`findAll()\` | Retrieves all entities |
| \`deleteById()\` | Deletes an entity by ID |
| \`delete()\` | Deletes an entity |
| \`existsById()\` | Checks whether an ID exists |
| \`count()\` | Counts records |

## 4. Implementing CRUD

**EmployeeRepository.java**

\`\`\`java
@Repository
public interface EmployeeRepository
        extends JpaRepository<Employee, Long> {
}
\`\`\`

**EmployeeService.java**

\`\`\`java
@Service
public class EmployeeService {

    private final EmployeeRepository repository;

    public EmployeeService(EmployeeRepository repository) {
        this.repository = repository;
    }

    // CREATE
    public Employee create(Employee employee) {
        return repository.save(employee);
    }

    // READ
    public Employee getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Employee not found")
                );
    }

    // READ ALL
    public List<Employee> getAll() {
        return repository.findAll();
    }

    // UPDATE
    public Employee update(Long id, Employee updated) {

        Employee employee = getById(id);

        employee.setName(updated.getName());
        employee.setSalary(updated.getSalary());

        return repository.save(employee);
    }

    // DELETE
    public void delete(Long id) {
        repository.deleteById(id);
    }
}
\`\`\`

## 5. How does \`save()\` work?

An important detail: \`save()\` can be used for both new and existing entities.

Spring Data JPA determines whether to call the persistence operation \`persist()\` or \`merge()\` based on its entity-new detection strategy.

For a new employee:

\`\`\`java
Employee employee = new Employee();
employee.setName("Alex");

repository.save(employee);
\`\`\`

For an existing employee, retrieve it and modify it:

\`\`\`java
Employee employee = repository.findById(1L)
        .orElseThrow();

employee.setName("David");

repository.save(employee);
\`\`\`

When an entity is already managed inside a transaction, dirty checking can update it without an explicit \`save()\` call.

## 6. Derived Query Methods

This is another powerful Spring Data JPA feature. You can create queries simply by defining method names.

\`\`\`java
public interface EmployeeRepository
        extends JpaRepository<Employee, Long> {

    List<Employee> findByName(String name);

    List<Employee> findBySalaryGreaterThan(BigDecimal salary);

    List<Employee> findByNameContaining(String keyword);

    Optional<Employee> findByEmail(String email);

    List<Employee> findByDepartmentDepartmentName(String name);
}
\`\`\`

Spring Data JPA derives the query from the method name.

For example:

\`\`\`java
findBySalaryGreaterThan(new BigDecimal("50000"));
\`\`\`

Conceptually generates a query like:

\`\`\`sql
SELECT * FROM employees
WHERE salary > 50000;
\`\`\`

> **Remember:** \`JpaRepository\` is one of the interfaces you'll use most frequently in Spring Boot applications.`,
  });
})();
