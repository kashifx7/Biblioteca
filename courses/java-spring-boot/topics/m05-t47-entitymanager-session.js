(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t47", {
    title: "Topic 47 – EntityManager and Hibernate Session",
    summary:
      "Core EntityManager operations (persist, find, merge, remove, detach, clear, flush, refresh), flush() vs commit, and comparing standard JPA EntityManager vs Hibernate Session.",
    classHierarchy: {
      type: "hierarchy",
      title: "EntityManager vs Hibernate Session API",
      subtitle:
        "EntityManager and EntityManagerFactory belong to the standard JPA specification; Hibernate's Session and SessionFactory extend/implement those contracts.",
      tiers: [
        {
          nodes: [
            {
              name: "EntityManagerFactory",
              kind: "interface",
              sub: "jakarta.persistence",
              detail: "Creates EntityManager instances configured for a persistence unit.",
            },
            {
              name: "EntityManager",
              kind: "interface",
              sub: "jakarta.persistence",
              detail: "Standard JPA interface for persist(), find(), merge(), remove(), flush(), detach(), clear(), refresh().",
            },
          ],
        },
        {
          relation: "extends (Hibernate ORM)",
          nodes: [
            {
              name: "SessionFactory",
              kind: "interface",
              sub: "org.hibernate",
              detail: "Extends EntityManagerFactory; opens Hibernate Session objects.",
            },
            {
              name: "Session",
              kind: "interface",
              sub: "org.hibernate",
              detail: "Extends EntityManager with Hibernate-specific persistence features.",
            },
          ],
        },
      ],
    },
    markdown: `## 1. What is EntityManager?

\`EntityManager\` is a core JPA interface used to manage entity objects.

It provides methods for:
- Persisting entities
- Finding entities
- Updating entity state
- Removing entities
- Executing JPQL queries
- Managing the persistence context

Example:

\`\`\`java
Employee employee = new Employee();

employee.setName("Alex");

entityManager.persist(employee);
\`\`\`

### Important \`EntityManager\` methods

| Method | Purpose |
| --- | --- |
| \`persist()\` | Makes a new entity managed |
| \`find()\` | Retrieves an entity by primary key |
| \`merge()\` | Copies detached state into a managed entity |
| \`remove()\` | Marks a managed entity for deletion |
| \`detach()\` | Detaches an entity |
| \`clear()\` | Detaches all managed entities |
| \`flush()\` | Synchronizes pending changes with the database |
| \`refresh()\` | Reloads entity state from the database |

## 2. Understanding \`find()\`

\`\`\`java
Employee employee =
    entityManager.find(Employee.class, 1L);
\`\`\`

This retrieves the employee whose primary key is \`1\`.

## 3. Understanding \`flush()\`

Suppose you update an employee:

\`\`\`java
employee.setSalary(new BigDecimal("90000"));

entityManager.flush();
\`\`\`

Hibernate synchronizes pending changes with the database by executing the required SQL.

> **Important:** \`flush()\` does not mean commit. The transaction can still be rolled back.

## 4. What is Hibernate Session?

Hibernate also provides its own API called \`Session\`.

\`\`\`java
Session session =
    sessionFactory.openSession();
\`\`\`

The \`Session\` provides functionality similar to \`EntityManager\`.

### EntityManager vs Session

| \`EntityManager\` | Hibernate \`Session\` |
| --- | --- |
| JPA standard interface | Hibernate-specific interface |
| Portable across JPA providers | Tied to Hibernate |
| Provides persistence operations | Provides persistence operations and Hibernate-specific features |
| Commonly used in Spring Boot | Used when Hibernate-specific functionality is needed |

> **Remember:** \`EntityManager\` is the standard JPA API. Hibernate \`Session\` is Hibernate's native API.`,
  });
})();
