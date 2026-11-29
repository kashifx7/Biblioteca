(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t40", {
    title: "Topic 40 – Introduction to ORM, Hibernate and JPA",
    summary:
      "Object Relational Mapping (ORM), Hibernate vs JDBC, JPA (Jakarta Persistence) specification vs Hibernate implementation, Spring Data JPA repositories, @Entity fundamentals, internal save() flow, and Spring Boot layered architecture.",
    classHierarchy: {
      type: "hierarchy",
      title: "JPA, Hibernate & Spring Data JPA Abstraction Layers",
      subtitle:
        "JPA and Spring Data JPA define standard interfaces (EntityManager, JpaRepository); Hibernate provides concrete ORM implementations (Session / SessionImpl) backed by JDBC.",
      tiers: [
        {
          nodes: [
            {
              name: "JpaRepository<T, ID>",
              kind: "interface",
              sub: "Spring Data JPA",
              detail: "High-level repository interface — Spring generates CRUD implementations at runtime (save, findById, findAll).",
            },
            {
              name: "EntityManager",
              kind: "interface",
              sub: "jakarta.persistence (JPA)",
              detail: "Standard JPA specification interface for persisting, finding, merging, and removing entities.",
            },
          ],
        },
        {
          relation: "extends / implements JPA specification",
          nodes: [
            {
              name: "Session",
              kind: "interface",
              sub: "org.hibernate (extends EntityManager)",
              detail: "Hibernate's primary ORM interface implementing JPA EntityManager operations.",
            },
            {
              name: "SimpleJpaRepository",
              kind: "class",
              sub: "implements JpaRepository",
              detail: "Spring Data JPA runtime implementation that delegates repository calls to EntityManager.",
            },
          ],
        },
        {
          relation: "communicates via JDBC Driver",
          nodes: [
            {
              name: "Connection / PreparedStatement",
              kind: "interface",
              sub: "java.sql (JDBC)",
              detail: "Hibernate generates SQL and executes it against PostgreSQL using JDBC under the hood.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "orm-mapping": {
        type: "flow",
        title: "ORM Mapping — Java Class to Database Table",
        steps: [
          {
            cols: 2,
            grid: [
              {
                kicker: "Java Class",
                title: "Employee",
                sub: "id · name · salary",
                tone: "info",
              },
              {
                kicker: "Database Table",
                title: "employees",
                sub: "id · name · salary",
                tone: "success",
              },
            ],
          },
          {
            kicker: "ORM Mapping",
            title: "Connects Java objects with database records",
            tone: "accent",
          },
        ],
      },
      "jpa-hibernate-flow": {
        type: "flow",
        title: "Relationship Between JPA and Hibernate",
        steps: [
          { kicker: "Layer 1", title: "Your Java Application", tone: "info" },
          { kicker: "Specification", title: "JPA / Jakarta Persistence", sub: "Standard APIs and annotations", tone: "accent" },
          { kicker: "ORM Provider", title: "Hibernate", sub: "Implements the persistence specification" },
          { kicker: "Driver Layer", title: "JDBC", sub: "Communicates with the database" },
          { kicker: "Database", title: "PostgreSQL", tone: "success" },
        ],
      },
      "spring-boot-layers": {
        type: "flow",
        title: "Employee Management REST API Architecture",
        steps: [
          { kicker: "HTTP Layer", title: "EmployeeController", sub: "Handles HTTP requests", tone: "info" },
          { kicker: "Business Layer", title: "EmployeeService", sub: "Contains business logic" },
          { kicker: "Data Layer", title: "EmployeeRepository", sub: "Handles database operations", tone: "accent" },
          { kicker: "Spring Abstraction", title: "Spring Data JPA" },
          { kicker: "ORM", title: "Hibernate", sub: "Performs ORM operations" },
          { kicker: "Connectivity", title: "JDBC", sub: "Communicates with PostgreSQL" },
          { kicker: "Database", title: "PostgreSQL", tone: "success" },
        ],
      },
    },
    markdown: `So far, we've learned how Java communicates with PostgreSQL using JDBC.

We manually wrote:
- SQL queries
- Database connection logic
- \`PreparedStatement\`
- \`ResultSet\`
- Object mapping
- Transaction management

But imagine building a large application with 100 database tables. Would you want to manually write SQL queries and convert every database record into Java objects? Probably not!

This is where **ORM, Hibernate and JPA** come into the picture. Let's understand them step by step.

## 1. What is ORM?

ORM stands for **Object Relational Mapping**. It is a technique that connects Java objects with relational database tables.

In simple words:
- Java works with classes and objects.
- PostgreSQL works with tables and rows.
- ORM maps Java objects to database records.

### Understand with an example

Suppose we have this Java class:

\`\`\`java
public class Employee {

    private int id;
    private String name;
    private double salary;
}
\`\`\`

And this PostgreSQL table:

\`\`\`sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    salary NUMERIC(10,2)
);
\`\`\`

ORM maps them like this:

{{diagram:orm-mapping}}

For example, you create an object:

\`\`\`java
Employee emp = new Employee();

emp.setName("Alex");
emp.setSalary(50000);
\`\`\`

ORM can translate this object into an SQL \`INSERT\` operation. Conceptually:

\`\`\`sql
INSERT INTO employees (name, salary)
VALUES ('Alex', 50000);
\`\`\`

You work with Java objects, while the ORM handles much of the SQL and mapping work.

> **Important:** ORM doesn't eliminate SQL. It reduces the need to write routine SQL manually. You can still write SQL when required.

## 2. What is Hibernate?

Hibernate ORM is a popular Java ORM framework. Its job is to map Java objects to database tables and manage their persistence.

It handles many operations, such as:
- Inserting records
- Updating records
- Deleting records
- Retrieving records
- Managing object relationships
- Tracking changes to objects

### JDBC vs Hibernate

Let's compare both.

**Using JDBC:**

\`\`\`java
String sql =
    "INSERT INTO employees (name, salary) VALUES (?, ?)";

PreparedStatement ps = connection.prepareStatement(sql);

ps.setString(1, "Alex");
ps.setDouble(2, 50000);

ps.executeUpdate();
\`\`\`

**Using Hibernate:**

\`\`\`java
Employee emp = new Employee();

emp.setName("Alex");
emp.setSalary(50000);

session.persist(emp);
\`\`\`

Notice the difference? With JDBC, we manually write the SQL and set its parameters. With Hibernate, we work with Java objects and ask Hibernate to persist them. Hibernate generates the required SQL behind the scenes.

## 3. What is JPA?

JPA stands for **Java Persistence API**. It is now commonly referred to as **Jakarta Persistence**.

JPA is a specification, not an ORM implementation.

Think of it this way:
- JPA defines the rules and standard interfaces.
- Hibernate provides an implementation of those rules.

**An analogy:** Imagine a mobile phone charger standard.
- The standard defines how the charger should work.
- Different manufacturers can create chargers that follow that standard.

Similarly, JPA defines persistence standards, and Hibernate implements them.

### JPA vs Hibernate

| JPA | Hibernate |
| --- | --- |
| Specification | ORM implementation |
| Defines standard APIs and annotations | Implements persistence functionality |
| Defines interfaces and rules | Provides actual implementation |
| Does not independently perform ORM work | Performs ORM work |

Other JPA implementations include EclipseLink.

{{diagram:jpa-hibernate-flow}}

This is the typical conceptual flow when using Hibernate as your JPA provider. Hibernate internally uses JDBC to communicate with the database.

## 4. What is the difference between JPA, Hibernate and Spring Data JPA?

This is one of the most important distinctions to understand before learning Spring Boot.

Let's introduce one more technology: **Spring Data JPA**. Spring Data JPA is a Spring project that makes working with JPA much easier by providing repository abstractions.

| Technology | Responsibility |
| --- | --- |
| JPA | Defines the persistence standard |
| Hibernate | Implements ORM functionality |
| Spring Data JPA | Simplifies database access through repositories |

### Example

Without Spring Data JPA, you might write:

\`\`\`java
session.persist(employee);
\`\`\`

Or use JPA's \`EntityManager\`:

\`\`\`java
entityManager.persist(employee);
\`\`\`

With Spring Data JPA, you can write:

\`\`\`java
employeeRepository.save(employee);
\`\`\`

You don't need to manually implement the basic save operation. Spring Data JPA provides the repository implementation at runtime. We'll explore repositories in detail later.

## 5. What is an Entity?

Now let's understand the first important JPA concept.

An **Entity** is a Java class that represents a database table. We use the \`@Entity\` annotation to tell JPA that a class should be mapped to a database table.

### Example

\`\`\`java
import jakarta.persistence.*;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private double salary;

    // Getters and setters
}
\`\`\`

Let's understand each annotation.

| Annotation | Purpose |
| --- | --- |
| \`@Entity\` | Marks the class as a JPA entity |
| \`@Table\` | Specifies the database table name |
| \`@Id\` | Identifies the primary key |
| \`@GeneratedValue\` | Configures primary key generation |

### Understanding \`@GeneratedValue\`

\`\`\`java
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;
\`\`\`

This tells JPA that the database should generate the ID. For PostgreSQL, this commonly works with an identity column.

Other generation strategies include:
- \`IDENTITY\`
- \`SEQUENCE\`
- \`TABLE\`
- \`AUTO\`

For PostgreSQL, \`SEQUENCE\` is also a common choice.

### Important rules for entities

Generally, a JPA entity should:
1. Have an \`@Entity\` annotation.
2. Have a primary key marked with \`@Id\`.
3. Have a public or protected no-argument constructor.
4. Not be declared \`final\`.
5. Have persistent fields that JPA can access through field or property access.

## 6. What happens internally when we save an Entity?

Let's say we write:

\`\`\`java
Employee emp = new Employee();

emp.setName("Alex");
emp.setSalary(50000);

employeeRepository.save(emp);
\`\`\`

What happens internally?
1. **Java creates an Employee object** — The object exists in application memory.
2. **Spring Data JPA receives the object** — The repository's \`save()\` method is called.
3. **Hibernate manages the persistence operation** — It determines the SQL operation and tracks the entity.
4. **Hibernate generates SQL** — For example, an \`INSERT\` statement.
5. **JDBC executes SQL** — The SQL is sent to PostgreSQL.
6. **PostgreSQL stores the record** — The transaction is committed according to the transaction configuration.

This is the overall flow you'll encounter when developing Spring Boot applications with Spring Data JPA.

## 7. Why do we use Hibernate and JPA?

Let's summarize their advantages.

| Advantage | Explanation |
| --- | --- |
| Less boilerplate | Less repetitive JDBC code |
| Object mapping | Maps Java classes to database tables |
| Relationships | Supports one-to-one, one-to-many and many-to-many |
| Database portability | Reduces database-specific code in many cases |
| Automatic SQL | Generates SQL for common operations |
| Caching | Supports caching mechanisms |
| Transaction integration | Works with transaction management |

> **One important point:** Hibernate doesn't automatically make every query faster. Poor entity mappings, unnecessary queries and inefficient fetching can actually hurt performance. Understanding how it works is important.

## 8. Where will we use this in Spring Boot?

Eventually, we'll build an Employee Management REST API. The structure will look something like this:

{{diagram:spring-boot-layers}}

Each layer has a responsibility:
- **Controller:** Handles HTTP requests.
- **Service:** Contains business logic.
- **Repository:** Handles database operations.
- **Hibernate:** Performs ORM operations.
- **JDBC:** Communicates with PostgreSQL.

This is the architecture we'll gradually build.

## Quick Revision

| Term | Remember this |
| --- | --- |
| ORM | Maps Java objects to database tables |
| Hibernate | Java ORM framework |
| JPA | Persistence specification |
| Entity | Java class mapped to a database table |
| \`@Entity\` | Marks a persistent entity |
| \`@Id\` | Marks the primary key |
| Spring Data JPA | Simplifies database operations through repositories |

## Interview Questions

**Q1. What is ORM?**
ORM is a technique that maps object-oriented programming objects to relational database tables.

**Q2. Is Hibernate the same as JPA?**
No. JPA is a specification, while Hibernate is an implementation of that specification.

**Q3. Does Hibernate use JDBC?**
Yes. Hibernate typically uses JDBC internally to communicate with relational databases.

**Q4. What is an Entity?**
An entity is a Java class mapped to a database table using JPA.

**Q5. What is Spring Data JPA?**
It is a Spring project that simplifies database operations by providing repository abstractions.

## Practice Exercises

Try answering these in your own words.

1. What is the main difference between JDBC and ORM?
2. Is JPA a framework or a specification?
3. What is the relationship between Hibernate and JPA?
4. What does the \`@Entity\` annotation do?
5. When you call \`employeeRepository.save(employee)\`, which technologies are involved before the record reaches PostgreSQL?`,
  });
})();
