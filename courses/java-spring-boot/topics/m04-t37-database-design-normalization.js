(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m04-t37", {
    title: "Topic 37 – Database Design and Normalization",
    summary:
      "Designing relational schemas, One-to-One / One-to-Many / Many-to-Many relationships & junction tables, Normalization (1NF, 2NF, 3NF), insertion/update/deletion anomalies, ER diagrams, and Spring Boot JPA relationship mapping.",
    diagrams: {
      "better-db-structure": {
        type: "grid",
        title: "A Better Database Structure (Separated Tables)",
        cols: 4,
        items: [
          { kicker: "Table", title: "Employees", sub: "id, name, department_id", tone: "info" },
          { kicker: "Table", title: "Departments", sub: "id, department_name", tone: "success" },
          { kicker: "Table", title: "Projects", sub: "id, project_name", tone: "success" },
          { kicker: "Junction Table", title: "Employee_Projects", sub: "employee_id, project_id", tone: "accent" },
        ],
      },
      "normalization-progression": {
        type: "flow",
        title: "Normalization Progression",
        steps: [
          { kicker: "1NF", title: "Remove repeating groups and non-atomic values", tone: "info" },
          { kicker: "2NF", title: "Remove partial dependencies", tone: "accent" },
          { kicker: "3NF", title: "Remove transitive dependencies", tone: "success" },
        ],
      },
      "employee-er-schema": {
        type: "grid",
        title: "Employee Management Database Schema",
        cols: 2,
        items: [
          {
            kicker: "departments (PK: id)",
            title: "id · department_name · location",
            sub: "1 department → many employees",
            tone: "info",
          },
          {
            kicker: "employees (PK: id · FK: department_id)",
            title: "id · name · email · salary · department_id",
            sub: "Foreign key points to departments(id)",
            tone: "accent",
          },
          {
            kicker: "projects (PK: id)",
            title: "id · project_name",
            sub: "Many-to-many with employees",
            tone: "success",
          },
          {
            kicker: "employee_projects (Composite PK)",
            title: "employee_id · project_id",
            sub: "Junction table connecting employees & projects",
            tone: "accent",
          },
        ],
      },
    },
    markdown: `In the previous topic, we learned SQL queries, JOINs, primary keys, foreign keys, and indexes.

Now let's understand something equally important: **How do we design database tables properly before writing SQL queries?**

Imagine you're building an Employee Management System. You need to store:
- Employee information.
- Department information.
- Employee addresses.
- Projects assigned to employees.
- Employee salaries.

Should we store everything in one table? Or should we create multiple related tables? That's exactly what database design helps us understand.

## 1. What is Database Design?

Database design is the process of organizing information into tables and defining relationships between those tables.

Consider this example of a poorly designed table:

**employees**

| id | name | department | manager | project |
| --- | --- | --- | --- | --- |
| 1 | Alex | IT | John | Website |
| 2 | David | IT | John | Website, Mobile App |
| 3 | Sarah | HR | Michael | Recruitment |

There are several problems:
1. Department information is repeated.
2. Multiple projects are stored in one column.
3. Manager information is repeated.
4. Updating information becomes difficult.
5. Searching individual projects becomes complicated.

We need a better structure. Instead of storing everything in one table, we divide information into related tables.

{{diagram:better-db-structure}}

Each table handles a specific responsibility. This makes the database easier to maintain and query.

## 2. Understanding Database Relationships

There are three major types of relationships in relational databases.
1. One-to-One
2. One-to-Many
3. Many-to-Many

Let's understand each with real-world examples.

### A. One-to-One Relationship (1:1)

One employee has one identity card, and each identity card belongs to one employee.

Example tables:

**employees**

| id | name |
| --- | --- |
| 1 | Alex |
| 2 | John |

**employee_cards**

| id | card_number | employee_id |
| --- | --- | --- |
| 101 | CARD001 | 1 |
| 102 | CARD002 | 2 |

SQL:

\`\`\`sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100)
);

CREATE TABLE employee_cards (
    id SERIAL PRIMARY KEY,
    card_number VARCHAR(50) UNIQUE,
    employee_id INT UNIQUE REFERENCES employees(id)
);
\`\`\`

Notice:

\`\`\`sql
employee_id INT UNIQUE REFERENCES employees(id)
\`\`\`

The \`UNIQUE\` constraint ensures that one employee cannot have multiple cards in this table.

**When is it useful?**
- Employee and identity card.
- User and user profile.
- Person and passport.

### B. One-to-Many Relationship (1:N)

One department can have many employees, but each employee belongs to one department.

Example:

**departments**

| id | department_name |
| --- | --- |
| 1 | IT |
| 2 | HR |

**employees**

| id | name | department_id |
| --- | --- | --- |
| 101 | Alex | 1 |
| 102 | David | 1 |
| 103 | John | 2 |

Here:
- IT has Alex and David.
- HR has John.

SQL:

\`\`\`sql
CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    department_name VARCHAR(100)
);

CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    department_id INT REFERENCES departments(id)
);
\`\`\`

> **Important rule:** In a one-to-many relationship, the foreign key is generally placed on the many side. Here, \`department_id\` is stored in the \`employees\` table.

**When is it useful?**
- Department → Employees.
- Customer → Orders.
- Category → Products.
- Blog → Comments.

### C. Many-to-Many Relationship (M:N)

One employee can work on multiple projects, and one project can have multiple employees.

Example:

**employees**

| id | name |
| --- | --- |
| 1 | Alex |
| 2 | John |

**projects**

| id | project_name |
| --- | --- |
| 101 | Website |
| 102 | Mobile App |

**employee_projects**

| employee_id | project_id |
| --- | --- |
| 1 | 101 |
| 1 | 102 |
| 2 | 101 |

Meaning:
- Alex works on Website and Mobile App.
- John works on Website.

We need a third table called a **junction table** or **mapping table**.

SQL:

\`\`\`sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100)
);

CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    project_name VARCHAR(100)
);

CREATE TABLE employee_projects (
    employee_id INT REFERENCES employees(id),
    project_id INT REFERENCES projects(id),

    PRIMARY KEY (employee_id, project_id)
);
\`\`\`

Notice:

\`\`\`sql
PRIMARY KEY (employee_id, project_id)
\`\`\`

This is called a **composite primary key**. It ensures that the same employee-project combination cannot be inserted twice.

**When is it useful?**
- Students ↔ Courses.
- Employees ↔ Projects.
- Products ↔ Orders.
- Users ↔ Roles.

## 3. What is Normalization?

Now let's understand normalization.

**Normalization is the process of organizing database tables to reduce unnecessary duplication and prevent data inconsistencies.**

Let's understand through an example. Suppose we have this table:

| employee_id | employee_name | department | department_location |
| --- | --- | --- | --- |
| 1 | Alex | IT | Bangalore |
| 2 | David | IT | Bangalore |
| 3 | John | HR | Mumbai |
| 4 | Sarah | HR | Mumbai |

Notice something? The department name and location are repeated. If the IT department moves to Hyderabad, we need to update multiple records. If we forget one row, our data becomes inconsistent.

Normalization helps solve such problems. There are several normal forms, but we'll focus on:
- First Normal Form (1NF)
- Second Normal Form (2NF)
- Third Normal Form (3NF)

## 4. First Normal Form (1NF)

**Rule: Every column should contain atomic (indivisible) values, with no repeating groups.**

Consider this table:

**Not in 1NF**

| employee_id | name | skills |
| --- | --- | --- |
| 1 | Alex | Java, SQL, Spring |
| 2 | John | Python, AWS |

The \`skills\` column contains multiple values. This creates difficulties when searching or updating individual skills.

A better structure:

**In 1NF**

| employee_id | name | skill |
| --- | --- | --- |
| 1 | Alex | Java |
| 1 | Alex | SQL |
| 1 | Alex | Spring |
| 2 | John | Python |
| 2 | John | AWS |

Now each cell contains a single value. An even better relational design would separate employees and skills into different tables, connected by an employee-skills mapping table.

> **Remember:** 1NF means atomic values and no repeating groups.

## 5. Second Normal Form (2NF)

**Rule: The table must be in 1NF, and every non-key column must depend on the entire candidate key, not just part of a composite key.**

Let's understand this carefully. Consider a table:

**employee_projects**

| employee_id | project_id | employee_name | project_name |
| --- | --- | --- | --- |
| 1 | 101 | Alex | Website |
| 1 | 102 | Alex | Mobile App |
| 2 | 101 | John | Website |

Suppose the primary key is:

\`\`\`text
(employee_id, project_id)
\`\`\`

This is a composite key. But notice:
- \`employee_name\` depends only on \`employee_id\`.
- \`project_name\` depends only on \`project_id\`.

Neither depends on the entire composite key. This is called a **partial dependency**.

We should split the table.

**employees**

| employee_id | employee_name |
| --- | --- |
| 1 | Alex |
| 2 | John |

**projects**

| project_id | project_name |
| --- | --- |
| 101 | Website |
| 102 | Mobile App |

**employee_projects**

| employee_id | project_id |
| --- | --- |
| 1 | 101 |
| 1 | 102 |
| 2 | 101 |

Now employee information and project information are stored separately. The mapping table only stores the relationship.

> **Remember:** 2NF eliminates partial dependencies on a composite candidate key.

## 6. Third Normal Form (3NF)

**Rule: The table must be in 2NF, and non-key attributes must not depend transitively on a candidate key.**

Let's understand using an example. Consider this table:

| employee_id | employee_name | department_id | department_name |
| --- | --- | --- | --- |
| 1 | Alex | 10 | IT |
| 2 | David | 10 | IT |
| 3 | John | 20 | HR |

Here:
- \`employee_id\` determines \`employee_name\` and \`department_id\`.
- \`department_id\` determines \`department_name\`.

Therefore:

\`\`\`text
employee_id
     ↓
department_id
     ↓
department_name
\`\`\`

This is a **transitive dependency**. Department information should be stored separately.

**employees**

| employee_id | employee_name | department_id |
| --- | --- | --- |
| 1 | Alex | 10 |
| 2 | David | 10 |
| 3 | John | 20 |

**departments**

| department_id | department_name |
| --- | --- |
| 10 | IT |
| 20 | HR |

Now department details are maintained in one place.

> **Remember:** 3NF eliminates transitive dependencies of non-key attributes on candidate keys.

## 7. Comparing 1NF, 2NF and 3NF

| Normal Form | Main rule |
| --- | --- |
| 1NF | Atomic values; no repeating groups |
| 2NF | No partial dependency on a composite candidate key |
| 3NF | No transitive dependency of non-key attributes on candidate keys |

{{diagram:normalization-progression}}

## 8. What are Database Anomalies?

Normalization also helps prevent three common problems.

### A. Insertion Anomaly
You cannot insert information without inserting unrelated information. Example: You want to create a new department, but the table requires an employee record too.

### B. Update Anomaly
The same information appears in multiple rows. If the IT department location changes, you must update every employee record containing IT. Missing one row causes inconsistent information.

### C. Deletion Anomaly
Deleting one record accidentally removes other useful information. For example, deleting the only employee in a department might also remove the only stored information about that department. Separating tables helps avoid these problems.

## 9. What is an ER Diagram?

ER stands for **Entity Relationship**. An ER diagram visually represents database entities, their attributes, and their relationships.

In an ER diagram:
- **Entity** represents a table.
- **Attribute** represents a column.
- **Primary key** uniquely identifies a record.
- **Foreign key** connects related tables.
- **Relationships** show how entities are associated.

This is useful when designing a database before implementing it.

## 10. Normalization in Real Spring Boot Projects

Let's say we're developing an Employee Management REST API. A reasonable database structure could look like this:

{{diagram:employee-er-schema}}

Later, in Hibernate and JPA, we will map these relationships to Java classes using annotations:

| Database relationship | JPA annotation |
| --- | --- |
| One-to-One | \`@OneToOne\` |
| One-to-Many | \`@OneToMany\` |
| Many-to-One | \`@ManyToOne\` |
| Many-to-Many | \`@ManyToMany\` |
| Join table | \`@JoinTable\` |

For example:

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

This represents the many-to-one relationship between employees and departments. We'll study these annotations in detail when we reach JPA.

## 11. Interview Questions

**Q1. What is normalization?**
Normalization is the process of organizing database tables to reduce redundancy and prevent insertion, update, and deletion anomalies.

**Q2. What is 1NF?**
Every column should contain atomic values, and there should be no repeating groups.

**Q3. What is 2NF?**
A table must be in 1NF, and every non-key attribute must depend on the entire candidate key rather than just part of it.

**Q4. What is 3NF?**
A table must be in 2NF and have no transitive dependencies of non-key attributes on candidate keys.

**Q5. What is a composite primary key?**
A primary key consisting of two or more columns.

**Q6. What is a junction table?**
A table used to represent a many-to-many relationship between two tables.

**Q7. What is the difference between 1:1, 1:N and M:N?**
- **1:1** – One record relates to one record.
- **1:N** – One record relates to multiple records.
- **M:N** – Multiple records relate to multiple records.

**Q8. Why do we normalize databases?**
To reduce unnecessary duplication, improve consistency, and make data easier to maintain.

## 12. Practical Exercises

Let's test your understanding.

### Exercise 1 – Identify Relationships
Identify the relationship type:
1. One department has many employees.
2. One employee has one identity card.
3. One student can enroll in many courses, and one course can have many students.
4. One customer can place many orders.

### Exercise 2 – Identify Normal Forms
Identify which normal form is being violated.
1. A column stores \`Java, SQL, Python\` in a single cell.
2. A composite primary key consists of \`(student_id, course_id)\`, but \`student_name\` depends only on \`student_id\`.
3. \`employee_id\` determines \`department_id\`, and \`department_id\` determines \`department_name\`.

### Exercise 3 – Database Design
Design two tables for the following scenario: A company has multiple departments. Each department has multiple employees.
Your tables should contain:
- \`departments\`: id, department_name
- \`employees\`: id, name, salary, department_id

Identify the primary and foreign keys.

### Exercise 4 – Many-to-Many
Design tables for:
- Students
- Courses
- Student_Courses

A student can enroll in multiple courses, and a course can contain multiple students.

### Exercise 5 – Conceptual
Explain in your own words:
1. Why do we use normalization?
2. Why do we need a junction table?
3. What is the difference between a primary key and a foreign key?

## Topic 37 – Quick Revision

| Concept | Remember |
| --- | --- |
| Database Design | Organizing data into related tables |
| One-to-One | One record relates to one record |
| One-to-Many | One record relates to multiple records |
| Many-to-Many | Multiple records relate to multiple records |
| Junction Table | Connects many-to-many relationships |
| 1NF | Atomic values |
| 2NF | No partial dependency |
| 3NF | No transitive dependency |
| Anomalies | Insertion, update, deletion problems |
| ER Diagram | Visual representation of database structure |`,
  });
})();
