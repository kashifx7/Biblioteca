(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t41", {
    title: "Topic 41 – JPA Entity Mapping and Annotations",
    summary:
      "Mapping Java entities to PostgreSQL tables using @Entity, @Table, @Id, @GeneratedValue (IDENTITY vs SEQUENCE), @Column, @Transient, @Enumerated, Java Date/Time mapping, @Lob, and Field vs Property access.",
    classHierarchy: {
      type: "hierarchy",
      title: "JPA Entity Mapping Annotations & Types",
      subtitle:
        "JPA mapping annotations (@Entity, @Table, @Id, @Column, @Enumerated, @Transient) are annotation interfaces in jakarta.persistence applied to entity classes, fields, or getters.",
      tiers: [
        {
          nodes: [
            {
              name: "Annotation",
              kind: "interface",
              sub: "java.lang.annotation",
              detail: "Root interface of all Jakarta Persistence mapping annotations.",
            },
            {
              name: "GenerationType / EnumType",
              kind: "class",
              sub: "jakarta.persistence enums",
              detail: "Enum configurations: IDENTITY/SEQUENCE/TABLE/AUTO and EnumType.STRING/ORDINAL.",
            },
          ],
        },
        {
          relation: "jakarta.persistence mapping annotations",
          nodes: [
            {
              name: "@Entity / @Table",
              kind: "interface",
              sub: "Class-level metadata",
              detail: "Marks a Java class as a persistent entity and maps it to a table & schema.",
            },
            {
              name: "@Id / @GeneratedValue",
              kind: "interface",
              sub: "Primary key metadata",
              detail: "Identifies the primary key field and configures PostgreSQL ID generation.",
            },
            {
              name: "@Column / @Enumerated / @Lob",
              kind: "interface",
              sub: "Column mapping metadata",
              detail: "Controls column name, nullable, length, precision/scale, enum storage, and large objects.",
            },
            {
              name: "@Transient",
              kind: "interface",
              sub: "Excluded field",
              detail: "Marks derived/in-memory fields that JPA must not store in the database.",
            },
          ],
        },
      ],
    },
    markdown: `In Topic 40, we learned that JPA maps Java classes to database tables.

Now we'll understand exactly how to perform that mapping using JPA annotations. These annotations are important because you'll use them frequently while developing Spring Boot applications.

We'll cover:
1. \`@Entity\`
2. \`@Table\`
3. \`@Id\`
4. \`@GeneratedValue\`
5. \`@Column\`
6. \`@Transient\`
7. \`@Enumerated\`
8. \`@Temporal\` and modern date/time mapping
9. \`@Lob\`
10. Complete Employee entity example

## 1. @Entity

The \`@Entity\` annotation tells JPA that a Java class represents a database entity.

Example:

\`\`\`java
import jakarta.persistence.Entity;

@Entity
public class Employee {

    private Long id;
    private String name;
    private double salary;
}
\`\`\`

Here, JPA understands that \`Employee\` is a persistent entity.

> **Important:** Every entity must have a primary key. We'll add that using \`@Id\`.

## 2. @Table

By default, JPA derives a table name from the entity class name. But what if your database table has a different name? We use \`@Table\`.

\`\`\`java
@Entity
@Table(name = "employees")
public class Employee {

    @Id
    private Long id;

    private String name;
}
\`\`\`

Now the \`Employee\` class is mapped to the \`employees\` table.

You can also specify a schema:

\`\`\`java
@Entity
@Table(
    name = "employees",
    schema = "public"
)
public class Employee {
}
\`\`\`

This is useful when working with multiple PostgreSQL schemas.

## 3. @Id

\`@Id\` identifies the primary key of an entity. A primary key uniquely identifies each record.

\`\`\`java
@Entity
public class Employee {

    @Id
    private Long id;

    private String name;
}
\`\`\`

Corresponding database structure:

\`\`\`sql
CREATE TABLE employees (
    id BIGINT PRIMARY KEY,
    name VARCHAR(100)
);
\`\`\`

Here:
- \`id\` is the primary key.
- Every employee has a unique ID.

## 4. @GeneratedValue

What if we don't want to manually assign employee IDs? For example, instead of writing:

\`\`\`java
Employee emp = new Employee();

emp.setId(101L);
\`\`\`

We want PostgreSQL to generate the ID automatically. We use \`@GeneratedValue\`.

\`\`\`java
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;
\`\`\`

### Generation strategies

| Strategy | Explanation |
| --- | --- |
| \`IDENTITY\` | Database identity/auto-generated column |
| \`SEQUENCE\` | Uses a database sequence |
| \`TABLE\` | Uses a separate table to generate IDs |
| \`AUTO\` | Provider chooses a suitable strategy |

### PostgreSQL example: IDENTITY

\`\`\`java
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;
\`\`\`

Corresponding PostgreSQL table:

\`\`\`sql
CREATE TABLE employees (
    id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    name VARCHAR(100)
);
\`\`\`

PostgreSQL generates the ID when a new record is inserted.

### PostgreSQL example: SEQUENCE

\`\`\`java
@Id
@GeneratedValue(strategy = GenerationType.SEQUENCE)
private Long id;
\`\`\`

A sequence is a database object that generates numeric values. For more control, you can define one explicitly:

\`\`\`java
@Id
@SequenceGenerator(
    name = "employee_seq_generator",
    sequenceName = "employee_sequence",
    allocationSize = 1
)
@GeneratedValue(
    strategy = GenerationType.SEQUENCE,
    generator = "employee_seq_generator"
)
private Long id;
\`\`\`

> **Remember:** \`IDENTITY\` and \`SEQUENCE\` are both valid choices for PostgreSQL. The best option depends on your database design and application requirements.

## 5. @Column

The \`@Column\` annotation allows you to customize how a Java field maps to a database column.

Example:

\`\`\`java
@Column(
    name = "employee_name",
    nullable = false,
    length = 100
)
private String name;
\`\`\`

Let's understand the properties.

| Property | Meaning |
| --- | --- |
| \`name\` | Database column name |
| \`nullable\` | Whether NULL is allowed |
| \`unique\` | Whether values must be unique |
| \`length\` | Maximum length for string columns |
| \`precision\` | Total digits for decimal numbers |
| \`scale\` | Digits after the decimal point |
| \`insertable\` | Whether included in INSERT statements |
| \`updatable\` | Whether included in UPDATE statements |

### Example: Salary

\`\`\`java
@Column(
    name = "salary",
    precision = 10,
    scale = 2
)
private BigDecimal salary;
\`\`\`

This is suitable for a PostgreSQL \`NUMERIC(10,2)\` column. For money-related values, prefer \`BigDecimal\` over \`double\` because floating-point arithmetic can introduce precision errors.

## 6. @Transient

Sometimes you want a field in your Java class that should NOT be stored in the database. For this, we use \`@Transient\`.

Example:

\`\`\`java
@Entity
public class Employee {

    @Id
    private Long id;

    private String name;

    private double salary;

    @Transient
    private double annualSalary;
}
\`\`\`

Here:
- \`id\` is stored in the database.
- \`name\` is stored in the database.
- \`salary\` is stored in the database.
- \`annualSalary\` is not persisted by JPA.

You can calculate it in Java:

\`\`\`java
employee.setAnnualSalary(
    employee.getSalary() * 12
);
\`\`\`

> **Important:** JPA's \`@Transient\` is different from Java's \`transient\` keyword, although both can affect persistence or serialization in different ways.

## 7. @Enumerated

Suppose an employee can have one of three statuses:
- \`ACTIVE\`
- \`INACTIVE\`
- \`ON_LEAVE\`

Instead of storing random strings, we can use a Java enum.

### Step 1: Create an enum

\`\`\`java
public enum EmployeeStatus {
    ACTIVE,
    INACTIVE,
    ON_LEAVE
}
\`\`\`

### Step 2: Use it in the Entity

\`\`\`java
@Enumerated(EnumType.STRING)
private EmployeeStatus status;
\`\`\`

This stores the enum name as a string. Example database value:

\`\`\`text
ACTIVE
\`\`\`

There are two common options:

| Strategy | Stored value |
| --- | --- |
| \`EnumType.STRING\` | Enum name, e.g. \`ACTIVE\` |
| \`EnumType.ORDINAL\` | Numeric position, e.g. \`0\` |

> **Recommended:** Prefer \`EnumType.STRING\` in most application designs.

Why? Imagine your enum is:

\`\`\`java
enum EmployeeStatus {
    ACTIVE,
    INACTIVE,
    ON_LEAVE
}
\`\`\`

With \`ORDINAL\`, \`ACTIVE\` is stored as \`0\`. If you later change the order:

\`\`\`java
enum EmployeeStatus {
    INACTIVE,
    ACTIVE,
    ON_LEAVE
}
\`\`\`

The meaning of existing numeric values can change. With \`STRING\`, the stored value remains \`ACTIVE\`.

## 8. Date and Time Mapping

We already learned Java's Date and Time API in Module 3. JPA supports modern Java date/time types.

Example:

\`\`\`java
private LocalDate joiningDate;

private LocalDateTime createdAt;

private LocalTime officeStartTime;
\`\`\`

Typical PostgreSQL mappings:

| Java Type | PostgreSQL Type |
| --- | --- |
| \`LocalDate\` | \`DATE\` |
| \`LocalTime\` | \`TIME\` |
| \`LocalDateTime\` | \`TIMESTAMP\` |
| \`Instant\` | Typically \`TIMESTAMP WITH TIME ZONE\` |
| \`OffsetDateTime\` | \`TIMESTAMP WITH TIME ZONE\` |

### What about \`@Temporal\`?

Older JPA code often uses \`@Temporal\` with \`java.util.Date\` and \`java.util.Calendar\`.

Example:

\`\`\`java
@Temporal(TemporalType.DATE)
private Date joiningDate;
\`\`\`

However, you generally do not need \`@Temporal\` with modern Java types such as \`LocalDate\` and \`LocalDateTime\`.

## 9. @Lob

\`@Lob\` means **Large Object**. It is used when you need to persist large text or binary data.

Examples:
- Large documents
- Text content
- Binary file content

Example:

\`\`\`java
@Lob
private String description;
\`\`\`

For binary content:

\`\`\`java
@Lob
private byte[] document;
\`\`\`

In PostgreSQL, large text and binary data can be represented using types such as \`TEXT\` and \`BYTEA\`. The exact mapping depends on the JPA provider and database configuration.

## 10. Complete Employee Entity Example

Now let's combine what we learned. Imagine we are building an Employee Management application using Spring Boot and PostgreSQL.

\`\`\`java
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
        name = "employee_name",
        nullable = false,
        length = 100
    )
    private String name;

    @Column(
        precision = 10,
        scale = 2
    )
    private BigDecimal salary;

    @Enumerated(EnumType.STRING)
    private EmployeeStatus status;

    private LocalDate joiningDate;

    @Transient
    private BigDecimal annualSalary;

    public Employee() {
    }

    // Getters and setters
}
\`\`\`

Enum:

\`\`\`java
public enum EmployeeStatus {
    ACTIVE,
    INACTIVE,
    ON_LEAVE
}
\`\`\`

### How does this map to PostgreSQL?

Conceptually, the table could look like this:

\`\`\`sql
CREATE TABLE employees (
    id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    employee_name VARCHAR(100) NOT NULL,
    salary NUMERIC(10,2),
    status VARCHAR(20),
    joining_date DATE
);
\`\`\`

Notice that \`annualSalary\` is missing. That's because we marked it with \`@Transient\`.

### Java Entity → PostgreSQL Table

| Java field | Database column |
| --- | --- |
| \`id\` | \`id\` |
| \`name\` | \`employee_name\` |
| \`salary\` | \`salary\` |
| \`status\` | \`status\` |
| \`joiningDate\` | \`joining_date\` |
| \`annualSalary\` | Not stored |

## 11. Field Access vs Property Access

One additional concept worth understanding. JPA can access entity properties in two ways.

**Field access:** Annotations are placed directly on fields.

\`\`\`java
@Entity
public class Employee {

    @Id
    private Long id;
}
\`\`\`

**Property access:** Annotations are placed on getter methods.

\`\`\`java
@Entity
public class Employee {

    private Long id;

    @Id
    public Long getId() {
        return id;
    }
}
\`\`\`

The placement of \`@Id\` generally determines the default access strategy for the entity. Avoid mixing both approaches unintentionally. For most of our upcoming examples, we'll use field access because it is straightforward.

## Quick Revision

| Annotation | Purpose |
| --- | --- |
| \`@Entity\` | Marks a Java class as an entity |
| \`@Table\` | Specifies the database table |
| \`@Id\` | Defines the primary key |
| \`@GeneratedValue\` | Generates primary key values |
| \`@Column\` | Customizes column mapping |
| \`@Transient\` | Excludes a field from JPA persistence |
| \`@Enumerated\` | Maps enum values |
| \`@Temporal\` | Maps legacy date/time types |
| \`@Lob\` | Maps large object data |

## Interview Questions

**Q1. What is the purpose of \`@Entity\`?**
It marks a Java class as a persistent entity that JPA maps to a database table.

**Q2. Difference between \`@Column\` and \`@Transient\`?**
\`@Column\` customizes database column mapping, while \`@Transient\` excludes a field from JPA persistence.

**Q3. Difference between \`IDENTITY\` and \`SEQUENCE\`?**
\`IDENTITY\` relies on database-generated identity values, while \`SEQUENCE\` obtains values from a database sequence.

**Q4. Why should we use \`EnumType.STRING\`?**
It stores enum names rather than numeric positions, avoiding problems when enum declaration order changes.

**Q5. Can an Entity have multiple primary key fields?**
Yes, through composite primary key mapping using \`@EmbeddedId\` or \`@IdClass\`. We'll cover this when discussing advanced entity mapping.

## Practice Exercises

Try these five questions:

1. What is the difference between \`@Entity\` and \`@Table\`?
2. Which annotation would you use to generate employee IDs automatically?
3. If you don't want \`annualSalary\` to be stored in PostgreSQL, which annotation should you use?
4. Why is \`EnumType.STRING\` generally preferred over \`EnumType.ORDINAL\`?
5. What is the difference between \`LocalDate\` and \`LocalDateTime\` when mapping database columns?`,
  });
})();
