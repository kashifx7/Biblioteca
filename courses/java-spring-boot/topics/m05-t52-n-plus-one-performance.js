(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t52", {
    title: "Topic 52 – N+1 Query Problem and Performance Optimization",
    summary:
      "Understanding the Hibernate N+1 Query Problem, solving it with JPQL JOIN FETCH, Spring Data @EntityGraph, and hibernate.default_batch_fetch_size, plus DTO projections, pagination, and SQL monitoring.",
    classHierarchy: {
      type: "hierarchy",
      title: "Spring Data JPA Fetch Optimization Annotations",
      subtitle:
        "@Query and @EntityGraph are Spring Data JPA annotation interfaces used on repository interfaces extending JpaRepository.",
      tiers: [
        {
          nodes: [
            {
              name: "@Query",
              kind: "interface",
              sub: "JOIN FETCH in JPQL",
              detail: "Executes custom JPQL such as SELECT e FROM Employee e JOIN FETCH e.department.",
            },
            {
              name: "@EntityGraph",
              kind: "interface",
              sub: "attributePaths = {\"department\"}",
              detail: "Declares which lazy associations should be fetched eagerly for a specific repository query.",
            },
          ],
        },
        {
          relation: "applied to repository methods",
          nodes: [
            {
              name: "EmployeeRepository",
              kind: "interface",
              sub: "extends JpaRepository<Employee, Long>",
              detail: "Declares findAllWithDepartment() and @EntityGraph-annotated findAll().",
            },
          ],
        },
      ],
    },
    diagrams: {
      "n-plus-one-flow": {
        type: "flow",
        title: "N+1 Query Execution vs Single JOIN FETCH",
        steps: [
          {
            kicker: "Problem (1 + N Queries)",
            title: "Query 1 – Fetch Employees",
            sub: "Then 1 extra query per employee to load Department: Query 2, Query 3, Query 4, Query 5, Query 6, Query 7...",
            tone: "warn",
          },
          {
            edgeLabel: "Fixed via JOIN FETCH or @EntityGraph",
            kicker: "Solution (1 Query)",
            title: "Single JOIN Query",
            sub: "Fetches employees along with their departments together",
            tone: "success",
          },
        ],
      },
    },
    markdown: `This is a very important Hibernate interview and production topic.

## 1. What is the N+1 problem?

Imagine you have:
- 1 Department
- 10 Employees belonging to that department

You retrieve all employees.

\`\`\`java
List<Employee> employees =
        employeeRepository.findAll();
\`\`\`

Now, for each employee, you access the department:

\`\`\`java
for (Employee employee : employees) {
    System.out.println(
        employee.getDepartment().getDepartmentName()
    );
}
\`\`\`

Depending on the fetch configuration and query plan, Hibernate might execute:
- 1 query to retrieve all employees.
- 10 additional queries to retrieve their departments.

Total: **11 queries**.

This is called the **N+1 Query Problem**.

{{diagram:n-plus-one-flow}}

## 2. How to solve it?

There are several approaches.

### Approach 1: JOIN FETCH

JPQL supports fetching associated entities in the same query.

\`\`\`java
@Query("""
    SELECT e FROM Employee e
    JOIN FETCH e.department
    """)
List<Employee> findAllWithDepartment();
\`\`\`

This retrieves employees along with their departments using a join.

### Approach 2: \`EntityGraph\`

\`\`\`java
@EntityGraph(attributePaths = {"department"})
List<Employee> findAll();
\`\`\`

This tells Spring Data JPA which relationships should be fetched for that repository operation.

### Approach 3: Batch fetching

Hibernate can retrieve multiple related entities in batches instead of issuing one query for each entity.

For example:

\`\`\`properties
spring.jpa.properties.hibernate.default_batch_fetch_size=20
\`\`\`

This is a Hibernate-specific optimization.

## 3. Other performance optimization techniques

- Use pagination instead of loading huge datasets.
- Fetch only the columns you need using DTO projections.
- Create appropriate database indexes.
- Avoid unnecessary EAGER relationships.
- Monitor generated SQL.
- Use batch operations for bulk processing.
- Avoid loading large object graphs unnecessarily.

> **Important:** \`JOIN FETCH\` and pagination over collection relationships need special care because they can produce duplicate rows or unexpected pagination behaviour.`,
  });
})();
