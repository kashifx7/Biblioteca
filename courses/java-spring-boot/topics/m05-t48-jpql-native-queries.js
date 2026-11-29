(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t48", {
    title: "Topic 48 – JPQL and Native SQL Queries",
    summary:
      "Querying entities vs database tables using JPQL (Java Persistence Query Language), TypedQuery & named parameters, executing Native SQL queries via EntityManager, and when to choose JPQL vs Native SQL.",
    classHierarchy: {
      type: "hierarchy",
      title: "JPA Query Interfaces & @Query Annotation",
      subtitle:
        "Query and TypedQuery<X> are standard jakarta.persistence interfaces returned by EntityManager; @Query is the Spring Data JPA repository annotation interface.",
      tiers: [
        {
          nodes: [
            {
              name: "Query",
              kind: "interface",
              sub: "jakarta.persistence",
              detail: "Returned by createNativeQuery() and untyped queries; executes database queries with setParameter() and getResultList().",
            },
            {
              name: "@Query",
              kind: "interface",
              sub: "Spring Data JPA",
              detail: "Annotation interface used on repository methods for custom JPQL or nativeQuery = true SQL queries.",
            },
          ],
        },
        {
          relation: "extends Query",
          nodes: [
            {
              name: "TypedQuery<X>",
              kind: "interface",
              sub: "jakarta.persistence",
              detail: "Type-safe subinterface of Query returned by entityManager.createQuery(jpql, Employee.class).",
            },
          ],
        },
      ],
    },
    markdown: `We've already learned SQL in Module 4. Now let's understand how Hibernate provides another query language: **JPQL**.

## 1. What is JPQL?

JPQL stands for **Java Persistence Query Language**. It allows you to query entities instead of directly querying database tables.

Consider this entity:

\`\`\`java
@Entity
@Table(name = "employees")
public class Employee {

    @Id
    private Long id;

    private String name;

    private BigDecimal salary;
}
\`\`\`

### SQL query

\`\`\`sql
SELECT * FROM employees
WHERE salary > 50000;
\`\`\`

### JPQL query

\`\`\`sql
SELECT e FROM Employee e
WHERE e.salary > 50000
\`\`\`

Notice the difference:
- SQL uses the table name \`employees\`.
- JPQL uses the entity name \`Employee\`.
- SQL uses column names.
- JPQL uses Java entity properties.

## 2. JPQL example with EntityManager

\`\`\`java
List<Employee> employees =
    entityManager.createQuery(
        "SELECT e FROM Employee e WHERE e.salary > :salary",
        Employee.class
    )
    .setParameter("salary", new BigDecimal("50000"))
    .getResultList();
\`\`\`

Here:
- \`Employee.class\` specifies the result type.
- \`:salary\` is a named parameter.
- \`setParameter()\` supplies its value.
- \`getResultList()\` retrieves the results.

## 3. Native SQL

Sometimes you need database-specific functionality. For that, you can execute native SQL.

\`\`\`java
List<Employee> employees =
    entityManager.createNativeQuery(
        "SELECT * FROM employees WHERE salary > ?",
        Employee.class
    )
    .setParameter(1, 50000)
    .getResultList();
\`\`\`

### JPQL vs Native SQL

| JPQL | Native SQL |
| --- | --- |
| Works with entities | Works with database tables |
| Uses Java property names | Uses database column names |
| More database-independent | Can use database-specific features |
| JPA standard | Uses actual SQL |

**When to use which?**
- Use **JPQL** for normal entity-based queries.
- Use **native SQL** when you need complex PostgreSQL-specific queries or database features.`,
  });
})();
