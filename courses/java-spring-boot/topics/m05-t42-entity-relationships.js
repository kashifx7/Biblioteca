(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t42", {
    title: "Topic 42 – Entity Relationships in JPA",
    summary:
      "Mapping related PostgreSQL tables in JPA using @OneToOne, @OneToMany, @ManyToOne, @JoinColumn, bidirectional navigation, mappedBy, and owning vs inverse sides.",
    classHierarchy: {
      type: "hierarchy",
      title: "JPA Entity Relationship Annotations & Entity Classes",
      subtitle:
        "Relationship mapping annotations (@OneToOne, @OneToMany, @ManyToOne, @JoinColumn) are annotation interfaces in jakarta.persistence applied to entity classes.",
      tiers: [
        {
          nodes: [
            {
              name: "@OneToOne",
              kind: "interface",
              sub: "1:1 mapping annotation",
              detail: "Associates one entity instance with exactly one instance of another entity.",
            },
            {
              name: "@OneToMany",
              kind: "interface",
              sub: "1:N mapping annotation",
              detail: "Associates one parent entity with a List<E> or Set<E> of child entities (supports mappedBy).",
            },
            {
              name: "@ManyToOne",
              kind: "interface",
              sub: "N:1 mapping annotation",
              detail: "Associates many child entities with one parent entity (typically the owning side).",
            },
            {
              name: "@JoinColumn",
              kind: "interface",
              sub: "Foreign key column",
              detail: "Specifies the foreign key column name (e.g. profile_id, department_id) on the owning side.",
            },
          ],
        },
        {
          relation: "applied to JPA entity classes",
          nodes: [
            {
              name: "Department",
              kind: "class",
              sub: "@Entity · @OneToMany(mappedBy)",
              detail: "Inverse side holding List<Employee> employees.",
            },
            {
              name: "Employee",
              kind: "class",
              sub: "@Entity · @ManyToOne / @OneToOne",
              detail: "Owning side containing @JoinColumn(name = \"department_id\") and @OneToOne EmployeeProfile.",
            },
            {
              name: "EmployeeProfile",
              kind: "class",
              sub: "@Entity",
              detail: "Target entity referenced by Employee via profile_id.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "one-to-one-flow": {
        type: "grid",
        title: "One-to-One Relationship (1:1)",
        cols: 2,
        items: [
          { kicker: "Entity A", title: "Employee", sub: "1 employee ↔ 1 profile (@OneToOne)", tone: "info" },
          { kicker: "Entity B", title: "EmployeeProfile", sub: "Foreign key profile_id UNIQUE", tone: "success" },
        ],
      },
      "one-to-many-flow": {
        type: "grid",
        title: "One-to-Many / Many-to-One Relationship (1:N)",
        cols: 2,
        items: [
          { kicker: "Parent (1 side)", title: "Department", sub: "1 department → many employees", tone: "info" },
          { kicker: "Child (N side)", title: "Employee", sub: "Foreign key department_id", tone: "accent" },
        ],
      },
      "relationship-ownership": {
        type: "grid",
        title: "Relationship Ownership",
        cols: 2,
        items: [
          {
            kicker: "Owning side",
            title: "Employee",
            sub: "@ManyToOne · Contains @JoinColumn · department_id foreign key",
            tone: "accent",
          },
          {
            kicker: "Inverse side",
            title: "Department",
            sub: "@OneToMany(mappedBy = \"department\")",
            tone: "info",
          },
        ],
      },
    },
    markdown: `In real-world applications, database tables are rarely independent.

For example:
- An employee belongs to a department.
- A customer can have multiple orders.
- A user has a profile.
- A student can enroll in multiple courses.

These tables are connected through relationships. JPA provides annotations to represent these relationships between Java entities.

We'll understand three important relationships:
1. One-to-One
2. One-to-Many
3. Many-to-One

## 1. One-to-One Relationship

**Meaning:** One record in Table A is associated with exactly one record in Table B, and vice versa.

Example: Employee and Employee Profile. One employee has one profile, and each profile belongs to one employee.

{{diagram:one-to-one-flow}}

### Database structure

**employees table**

| id | name |
| --- | --- |
| 1 | Alex |
| 2 | David |

**employee_profiles table**

| id | address | employee_id |
| --- | --- | --- |
| 101 | Bangalore | 1 |
| 102 | Mumbai | 2 |

Notice that \`employee_id\` in \`employee_profiles\` references the employee.

### JPA implementation

**Employee.java**

\`\`\`java
@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @OneToOne
    @JoinColumn(name = "profile_id")
    private EmployeeProfile profile;
}
\`\`\`

**EmployeeProfile.java**

\`\`\`java
@Entity
@Table(name = "employee_profiles")
public class EmployeeProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String address;
}
\`\`\`

Here, \`@JoinColumn\` specifies the foreign key column. In this example, the foreign key is stored in the \`employees\` table as \`profile_id\`.

The database might look like:

\`\`\`sql
CREATE TABLE employee_profiles (
    id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    address VARCHAR(200)
);

CREATE TABLE employees (
    id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    name VARCHAR(100),
    profile_id BIGINT UNIQUE,
    FOREIGN KEY (profile_id)
        REFERENCES employee_profiles(id)
);
\`\`\`

The \`UNIQUE\` constraint ensures that multiple employees cannot reference the same profile.

---

## 2. One-to-Many Relationship

**Meaning:** One record in Table A can be associated with multiple records in Table B.

Example: One department can have multiple employees.

{{diagram:one-to-many-flow}}

### Database structure

**departments table**

| id | department_name |
| --- | --- |
| 1 | IT |
| 2 | HR |

**employees table**

| id | name | department_id |
| --- | --- | --- |
| 101 | Alex | 1 |
| 102 | David | 1 |
| 103 | John | 2 |

One department can have multiple employees.

### JPA implementation

**Department.java**

\`\`\`java
@Entity
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String departmentName;

    @OneToMany
    @JoinColumn(name = "department_id")
    private List<Employee> employees;
}
\`\`\`

**Employee.java**

\`\`\`java
@Entity
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
}
\`\`\`

Here, \`@OneToMany\` tells JPA that one department can have multiple employees.

\`@JoinColumn\` identifies the foreign key column in the employee table.

This is a valid unidirectional mapping.

---

## 3. Many-to-One Relationship

This is the reverse perspective of One-to-Many.

**Meaning:** Multiple records in Table A can belong to one record in Table B.

Example:
- Alex belongs to IT.
- David belongs to IT.
- John belongs to HR.

Multiple employees can belong to the same department.

### JPA implementation

**Employee.java**

\`\`\`java
@Entity
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @ManyToOne
    @JoinColumn(name = "department_id")
    private Department department;
}
\`\`\`

**Department.java**

\`\`\`java
@Entity
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String departmentName;
}
\`\`\`

Here, the foreign key is in the employee table. This is the most common way to represent an employee's department.

---

## 4. Bidirectional Relationship

So far, we've seen relationships from one side. But what if we want to navigate from both sides?

For example:
- From Employee, find its Department.
- From Department, find all its Employees.

This is called a bidirectional relationship.

### Implementation

**Department.java**

\`\`\`java
@Entity
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String departmentName;

    @OneToMany(mappedBy = "department")
    private List<Employee> employees;
}
\`\`\`

**Employee.java**

\`\`\`java
@Entity
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @ManyToOne
    @JoinColumn(name = "department_id")
    private Department department;
}
\`\`\`

Now let's understand something very important.

### What is \`mappedBy\`?

\`\`\`java
@OneToMany(mappedBy = "department")
\`\`\`

It tells JPA:

"The Employee entity already manages this relationship through its \`department\` field. Don't create another foreign key for this relationship."

In this example:
- Employee owns the relationship.
- Department is the inverse side.
- \`department_id\` is stored in the employees table.

{{diagram:relationship-ownership}}

> **Important:** In a bidirectional relationship, the owning side controls the database relationship. You should update both Java object references when creating or changing the relationship to keep the in-memory objects consistent.

For example:

\`\`\`java
employee.setDepartment(department);
department.getEmployees().add(employee);
\`\`\`

---

## 5. Comparison of all three relationships

| Relationship | Example | Annotation |
| --- | --- | --- |
| One-to-One | Employee ↔ Profile | \`@OneToOne\` |
| One-to-Many | Department → Employees | \`@OneToMany\` |
| Many-to-One | Employees → Department | \`@ManyToOne\` |

## 6. How this is used in Spring Boot

Imagine your Employee Management API has two entities:
- Employee
- Department

When you retrieve an employee, you may also want their department information.

\`\`\`java
Employee employee = employeeRepository.findById(1L)
        .orElseThrow();

System.out.println(employee.getDepartment().getDepartmentName());
\`\`\`

Hibernate manages the relationship and retrieves the associated department according to the configured fetch strategy. We'll understand fetch strategies in Topic 45.

---

## Quick Revision

- \`@OneToOne\`: One entity is associated with one other entity.
- \`@OneToMany\`: One entity is associated with multiple entities.
- \`@ManyToOne\`: Multiple entities are associated with one entity.
- \`@JoinColumn\`: Specifies the foreign key column.
- \`mappedBy\`: Identifies the inverse side of a bidirectional relationship.
- Owning side: Controls the database relationship.

## Practice Exercises

1. A department has 20 employees. Which relationship should we use?
2. Multiple employees belong to one department. Which annotation is used in Employee?
3. What is the purpose of \`mappedBy\`?
4. In our Employee–Department example, where is the foreign key stored?
5. What is the difference between a unidirectional and bidirectional relationship?`,
  });
})();
