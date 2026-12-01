(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t53", {
    title: "Topic 53 – Optimistic and Pessimistic Locking",
    summary:
      "Preventing lost updates during concurrent database transactions with Optimistic Locking (@Version) vs Pessimistic Locking (@Lock(LockModeType.PESSIMISTIC_WRITE)), plus complete Module 5 Final Revision.",
    classHierarchy: {
      type: "hierarchy",
      title: "JPA Locking Annotations, Enum & Exception Types",
      subtitle:
        "@Version and @Lock are annotation interfaces; LockModeType is an enum; OptimisticLockException extends PersistenceException/RuntimeException.",
      tiers: [
        {
          nodes: [
            {
              name: "@Version",
              kind: "interface",
              sub: "Optimistic locking field",
              detail: "Tracks entity version in WHERE id = ? AND version = ? updates to detect concurrent modifications.",
            },
            {
              name: "@Lock",
              kind: "interface",
              sub: "Spring Data JPA",
              detail: "Configures LockModeType on repository query methods.",
            },
            {
              name: "LockModeType",
              kind: "class",
              sub: "jakarta.persistence enum",
              detail: "Defines PESSIMISTIC_WRITE, PESSIMISTIC_READ, OPTIMISTIC, and NONE.",
            },
          ],
        },
        {
          relation: "throws on version mismatch (optimistic conflict)",
          nodes: [
            {
              name: "OptimisticLockException",
              kind: "class",
              sub: "extends PersistenceException",
              detail: "Thrown when an UPDATE with version check matches zero rows because another transaction modified the row.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "module5-final-architecture": {
        type: "flow",
        title: "Final Module 5 Architecture — What You've Learned",
        steps: [
          { kicker: "API", title: "Spring Boot Controller", sub: "Handles HTTP requests", tone: "info" },
          { kicker: "Business", title: "Service Layer", sub: "Business logic and transactions" },
          { kicker: "Repository", title: "Repository Layer", sub: "Spring Data JPA", tone: "accent" },
          { kicker: "ORM", title: "Hibernate / JPA", sub: "ORM, entity management and SQL generation" },
          { kicker: "Driver", title: "JDBC", sub: "Database connectivity" },
          { kicker: "Storage", title: "PostgreSQL", sub: "Stores application data", tone: "success" },
        ],
      },
    },
    markdown: `Finally, let's understand how databases and Hibernate handle simultaneous updates.

## 1. The problem: Concurrent updates

Suppose an employee has a salary of ₹50,000. Two users access the same record at almost the same time:
- User A reads ₹50,000.
- User B reads ₹50,000.
- User A changes it to ₹60,000.
- User B changes it to ₹70,000.

User B saves last, overwriting User A's update. This is called a **lost update problem**.

## 2. Optimistic Locking

Optimistic locking assumes conflicts are relatively uncommon. It uses a version field to detect whether another transaction has modified the record.

We use \`@Version\`.

\`\`\`java
@Entity
public class Employee {

    @Id
    private Long id;

    private String name;

    private BigDecimal salary;

    @Version
    private Long version;
}
\`\`\`

Suppose the current version is \`1\`. When Hibernate updates the employee, it conceptually executes:

\`\`\`sql
UPDATE employees
SET salary = 60000,
    version = 2
WHERE id = 1
  AND version = 1;
\`\`\`

If another transaction has already changed the version to \`2\`, this update affects zero rows. Hibernate detects the conflict and reports an optimistic locking exception.

## 3. Pessimistic Locking

Pessimistic locking assumes concurrent conflicts may happen and locks the selected database row while the transaction is active.

Example:

\`\`\`java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT e FROM Employee e WHERE e.id = :id")
Optional<Employee> findByIdForUpdate(Long id);
\`\`\`

This generally results in a database row lock, such as PostgreSQL's \`SELECT ... FOR UPDATE\`. Other transactions attempting conflicting writes may have to wait.

### Comparison

| Optimistic Locking | Pessimistic Locking |
| --- | --- |
| Uses version checking | Uses database locks |
| Doesn't normally lock the row for the whole operation | Locks data during the transaction |
| Detects conflicts when updating | Prevents conflicting operations while the lock is held |
| Good when conflicts are uncommon | Useful when conflicts are expected and must be serialized |

**Remember:**
- \`@Version\` → Optimistic locking.
- \`PESSIMISTIC_WRITE\` → Pessimistic locking.

---

## Module 5 – Final Revision

You've now covered the major Hibernate and JPA concepts required before starting Spring Boot development.

### Complete Module 5 topic checklist (Topics 40–53 Completed)

40. Introduction to ORM, Hibernate and JPA
41. JPA Entity Mapping and Annotations
42. One-to-One, One-to-Many and Many-to-One
43. Many-to-Many Relationships
44. Cascade Types and Orphan Removal
45. Lazy vs Eager Fetching
46. Entity Lifecycle and Persistence Context
47. EntityManager and Hibernate Session
48. JPQL and Native SQL
49. Spring Data JPA Repositories and CRUD
50. Pagination and Sorting
51. Transaction Management with \`@Transactional\`
52. N+1 Query Problem and Optimization
53. Optimistic and Pessimistic Locking

### Important annotations to remember

| Annotation | Purpose |
| --- | --- |
| \`@Entity\` | Marks entity class |
| \`@Table\` | Maps database table |
| \`@Id\` | Primary key |
| \`@GeneratedValue\` | Generates primary key |
| \`@Column\` | Configures column |
| \`@OneToOne\` | One-to-one relationship |
| \`@OneToMany\` | One-to-many relationship |
| \`@ManyToOne\` | Many-to-one relationship |
| \`@ManyToMany\` | Many-to-many relationship |
| \`@JoinColumn\` | Defines foreign key column |
| \`@JoinTable\` | Defines junction table |
| \`@Transient\` | Excludes field from persistence |
| \`@Enumerated\` | Maps enum |
| \`@Version\` | Optimistic locking |
| \`@Transactional\` | Manages transactions |
| \`@Query\` | Defines repository query |
| \`@EntityGraph\` | Controls relationship fetching |

### Important interview questions

Make sure you can explain these without looking at your notes:
1. What is the difference between JDBC, JPA, Hibernate and Spring Data JPA?
2. What is the difference between \`persist()\` and \`merge()\`?
3. What is the persistence context?
4. What is dirty checking?
5. What is the difference between Lazy and Eager loading?
6. What is the N+1 query problem?
7. What is the difference between \`JOIN FETCH\` and \`EntityGraph\`?
8. What is the purpose of \`@Transactional\`?
9. What is the difference between optimistic and pessimistic locking?
10. What is the difference between JPQL and native SQL?

### Final architecture – What you've learned

This is the overall database architecture you'll use in our upcoming Spring Boot projects.

{{diagram:module5-final-architecture}}

### Module 5 is complete!

You've now covered ORM, Hibernate, JPA, entity mapping, relationships, repositories, transactions and database performance.

**Next: Module 6 – Spring Framework Fundamentals**`,
  });
})();
