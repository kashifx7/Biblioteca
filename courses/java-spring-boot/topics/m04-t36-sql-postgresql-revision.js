(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m04-t36", {
    title: "Topic 36 – SQL Revision for Java Developers (PostgreSQL)",
    summary:
      "DDL/DML/DQL/DCL/TCL commands, SELECT/DISTINCT, WHERE/IN/BETWEEN/LIKE/ILIKE/IS NULL, ORDER BY, LIMIT/OFFSET pagination, aggregate functions, GROUP BY & HAVING, INNER/LEFT/RIGHT/FULL OUTER JOINs, PK/FK constraints, indexes, subqueries, and Spring Boot → PostgreSQL flow.",
    diagrams: {
      "pagination-diagram": {
        type: "grid",
        title: "Understanding Pagination (LIMIT & OFFSET)",
        cols: 2,
        items: [
          {
            kicker: "Page 1: LIMIT 2 OFFSET 0",
            title: "[1] [2]  3  4  5",
            sub: "Returns records 1 and 2",
            tone: "accent",
          },
          {
            kicker: "Page 2: LIMIT 2 OFFSET 2",
            title: "1  2  [3] [4]  5",
            sub: "Skips first 2, returns records 3 and 4",
            tone: "info",
          },
        ],
      },
      "joins-visual": {
        type: "grid",
        title: "Visual Understanding of SQL JOINs",
        cols: 2,
        items: [
          { kicker: "INNER JOIN", title: "A ∩ B", sub: "Only the overlapping records", tone: "accent" },
          { kicker: "LEFT JOIN", title: "A + (A ∩ B)", sub: "Everything from the left table", tone: "info" },
          { kicker: "RIGHT JOIN", title: "(A ∩ B) + B", sub: "Everything from the right table", tone: "info" },
          { kicker: "FULL OUTER JOIN", title: "A ∪ B", sub: "Everything from both tables", tone: "success" },
        ],
      },
      "index-vs-scan": {
        type: "grid",
        title: "Without an Index vs With an Index",
        cols: 2,
        items: [
          {
            kicker: "Without an index",
            title: "Table scan",
            sub: "May inspect many rows to find a match",
            tone: "warn",
          },
          {
            kicker: "With an index",
            title: "Index lookup",
            sub: "Can locate matching rows without scanning the entire table",
            tone: "success",
          },
        ],
      },
      "sql-spring-flow": {
        type: "flow",
        title: "How SQL Connects to JDBC and Spring Boot",
        steps: [
          { kicker: "Frontend", title: "JavaScript application", tone: "info" },
          { kicker: "Spring Boot Controller", title: "Receives GET /employees/1" },
          { kicker: "Service Layer", title: "Business logic" },
          { kicker: "Repository Layer", title: "Database operations", tone: "accent" },
          { kicker: "JDBC → PostgreSQL", title: "Executes SQL and retrieves records", tone: "success" },
        ],
      },
    },
    markdown: `Now that we understand JDBC, let's revise SQL.

Remember the relationship:
- **Java** handles application logic.
- **SQL** communicates with the database.
- **PostgreSQL** stores and manages the data.
- **JDBC** connects Java with PostgreSQL.

We'll use one example throughout this topic: an **Employee Management System**.

## 1. What is SQL?

SQL stands for **Structured Query Language**. It is used to communicate with relational databases such as PostgreSQL, MySQL, and Oracle.

For example, suppose we have an \`employees\` table:

| id | name | department | salary |
| --- | --- | --- | --- |
| 1 | Alex | IT | 50000 |
| 2 | John | HR | 45000 |
| 3 | David | IT | 65000 |
| 4 | Sarah | Finance | 55000 |
| 5 | Michael | HR | 40000 |

You can use SQL to:
- Insert new employees.
- Retrieve employee information.
- Update salaries.
- Delete records.
- Find employees based on conditions.
- Combine information from multiple tables.

## 2. Types of SQL Commands

SQL commands are commonly divided into five categories.

| Category | Full form | Purpose |
| --- | --- | --- |
| DDL | Data Definition Language | Defines database structure |
| DML | Data Manipulation Language | Changes table data |
| DQL | Data Query Language | Retrieves data |
| DCL | Data Control Language | Controls permissions |
| TCL | Transaction Control Language | Manages transactions |

Let's understand each.

### A. DDL – Data Definition Language

Used to create or modify database structures. Common commands: \`CREATE\`, \`ALTER\`, \`DROP\`, \`TRUNCATE\`.

Example:

\`\`\`sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    department VARCHAR(50),
    salary NUMERIC(10, 2)
);
\`\`\`

Add a new column:

\`\`\`sql
ALTER TABLE employees
ADD COLUMN email VARCHAR(150);
\`\`\`

Remove a table:

\`\`\`sql
DROP TABLE employees;
\`\`\`

### B. DML – Data Manipulation Language

Used to modify existing table data. Common commands: \`INSERT\`, \`UPDATE\`, \`DELETE\`.

Example:

\`\`\`sql
INSERT INTO employees (name, department, salary)
VALUES ('Alex', 'IT', 50000);
\`\`\`

Update salary:

\`\`\`sql
UPDATE employees
SET salary = 60000
WHERE id = 1;
\`\`\`

Delete an employee:

\`\`\`sql
DELETE FROM employees
WHERE id = 1;
\`\`\`

> **Important:** Always be careful with \`UPDATE\` and \`DELETE\`. Without a \`WHERE\` condition, they can affect every row in the table.

### C. DQL – Data Query Language

Used to retrieve information. Main command:

\`\`\`sql
SELECT * FROM employees;
\`\`\`

\`SELECT\` is commonly classified as DQL, although some references group it under DML.

### D. DCL – Data Control Language

Used to manage database permissions. Examples:

\`\`\`sql
GRANT SELECT ON employees TO app_user;
\`\`\`

\`\`\`sql
REVOKE SELECT ON employees FROM app_user;
\`\`\`

### E. TCL – Transaction Control Language

Used to manage transactions. Common commands: \`COMMIT\`, \`ROLLBACK\`, \`SAVEPOINT\`.

Example:

\`\`\`sql
BEGIN;

UPDATE employees
SET salary = 70000
WHERE id = 1;

COMMIT;
\`\`\`

If something goes wrong before committing:

\`\`\`sql
ROLLBACK;
\`\`\`

## 3. SELECT – Retrieving Data

\`SELECT\` is one of the most frequently used SQL commands.

Retrieve all columns:

\`\`\`sql
SELECT * FROM employees;
\`\`\`

Retrieve specific columns:

\`\`\`sql
SELECT name, salary
FROM employees;
\`\`\`

Result:

| name | salary |
| --- | --- |
| Alex | 50000 |
| John | 45000 |
| David | 65000 |
| Sarah | 55000 |
| Michael | 40000 |

You don't always need every column. Selecting only the required columns is generally better for application queries.

### DISTINCT

Used to retrieve unique values.

\`\`\`sql
SELECT DISTINCT department
FROM employees;
\`\`\`

Result:

| department |
| --- |
| IT |
| HR |
| Finance |

Even if multiple employees belong to IT, it appears only once.

## 4. WHERE – Filtering Records

\`WHERE\` is used to filter records based on conditions.

Example: Find employees whose salary is greater than 50,000.

\`\`\`sql
SELECT *
FROM employees
WHERE salary > 50000;
\`\`\`

Result:

| id | name | department | salary |
| --- | --- | --- | --- |
| 3 | David | IT | 65000 |
| 4 | Sarah | Finance | 55000 |

### Comparison Operators

| Operator | Meaning |
| --- | --- |
| \`=\` | Equal |
| \`<>\` | Not equal |
| \`>\` | Greater than |
| \`<\` | Less than |
| \`>=\` | Greater than or equal |
| \`<=\` | Less than or equal |

Examples:

\`\`\`sql
-- Salary greater than or equal to 50000
SELECT * FROM employees
WHERE salary >= 50000;

-- Employees not belonging to IT
SELECT * FROM employees
WHERE department <> 'IT';
\`\`\`

### AND, OR, NOT

**AND:** Both conditions must be true.

\`\`\`sql
SELECT *
FROM employees
WHERE department = 'IT'
AND salary > 50000;
\`\`\`

**OR:** At least one condition must be true.

\`\`\`sql
SELECT *
FROM employees
WHERE department = 'IT'
OR department = 'HR';
\`\`\`

**NOT:** Reverses a condition.

\`\`\`sql
SELECT *
FROM employees
WHERE NOT department = 'IT';
\`\`\`

## 5. IN, BETWEEN, LIKE and IS NULL

These are frequently used filtering operators.

### A. IN

Checks whether a value matches any value in a given list.

\`\`\`sql
SELECT *
FROM employees
WHERE department IN ('IT', 'HR');
\`\`\`

This is equivalent to:

\`\`\`sql
WHERE department = 'IT'
OR department = 'HR';
\`\`\`

### B. BETWEEN

Checks whether a value falls within a range, including both boundaries.

\`\`\`sql
SELECT *
FROM employees
WHERE salary BETWEEN 40000 AND 60000;
\`\`\`

Employees earning 40,000 and 60,000 are included.

### C. LIKE

Used for pattern matching.

\`\`\`sql
-- Names starting with A
SELECT * FROM employees
WHERE name LIKE 'A%';

-- Names ending with n
SELECT * FROM employees
WHERE name LIKE '%n';

-- Names containing a
SELECT * FROM employees
WHERE name LIKE '%a%';
\`\`\`

Common wildcards:

| Wildcard | Meaning |
| --- | --- |
| \`%\` | Zero or more characters |
| \`_\` | Exactly one character |

PostgreSQL also provides \`ILIKE\`, which performs case-insensitive pattern matching.

\`\`\`sql
SELECT *
FROM employees
WHERE name ILIKE 'a%';
\`\`\`

### D. IS NULL

Used to find missing or unknown values.

\`\`\`sql
SELECT *
FROM employees
WHERE email IS NULL;
\`\`\`

To find records where email exists:

\`\`\`sql
SELECT *
FROM employees
WHERE email IS NOT NULL;
\`\`\`

Remember: \`NULL\` is not the same as zero or an empty string.

## 6. ORDER BY – Sorting Records

Suppose you want to display employees from highest to lowest salary.

\`\`\`sql
SELECT *
FROM employees
ORDER BY salary DESC;
\`\`\`

Result:

| name | salary |
| --- | --- |
| David | 65000 |
| Sarah | 55000 |
| Alex | 50000 |
| John | 45000 |
| Michael | 40000 |

Two sorting options:
- \`ASC\` – Ascending order (default).
- \`DESC\` – Descending order.

You can sort using multiple columns:

\`\`\`sql
SELECT *
FROM employees
ORDER BY department ASC, salary DESC;
\`\`\`

First sorts by department, then by salary within each department.

## 7. LIMIT and OFFSET

These are particularly useful when building REST APIs with pagination. Suppose your database contains 1,000 employees. You don't want to retrieve all 1,000 records in one API response. Instead, retrieve records in smaller groups.

### LIMIT

Retrieve only the first two employees:

\`\`\`sql
SELECT *
FROM employees
LIMIT 2;
\`\`\`

### OFFSET

Skip the first two records:

\`\`\`sql
SELECT *
FROM employees
LIMIT 2 OFFSET 2;
\`\`\`

This retrieves the third and fourth records.

{{diagram:pagination-diagram}}

> **Spring Boot relevance:** Later, we'll use pagination through Spring Data JPA's \`Pageable\` and \`Page\` interfaces.

## 8. Aggregate Functions

Aggregate functions perform calculations on multiple rows and return a single result.

| Function | Purpose |
| --- | --- |
| \`COUNT()\` | Counts rows |
| \`SUM()\` | Calculates total |
| \`AVG()\` | Calculates average |
| \`MIN()\` | Finds minimum |
| \`MAX()\` | Finds maximum |

Examples:

**COUNT – Number of employees**

\`\`\`sql
SELECT COUNT(*)
FROM employees;
\`\`\`

Output:

\`\`\`text
5
\`\`\`

**SUM – Total salary**

\`\`\`sql
SELECT SUM(salary)
FROM employees;
\`\`\`

Output:

\`\`\`text
255000
\`\`\`

**AVG – Average salary**

\`\`\`sql
SELECT AVG(salary)
FROM employees;
\`\`\`

Output:

\`\`\`text
51000
\`\`\`

**MAX – Highest salary**

\`\`\`sql
SELECT MAX(salary)
FROM employees;
\`\`\`

Output:

\`\`\`text
65000
\`\`\`

**MIN – Lowest salary**

\`\`\`sql
SELECT MIN(salary)
FROM employees;
\`\`\`

Output:

\`\`\`text
40000
\`\`\`

## 9. GROUP BY – Grouping Records

This is an extremely important SQL concept. Suppose you want to calculate the average salary of each department. SQL provides \`GROUP BY\`.

\`\`\`sql
SELECT department, AVG(salary)
FROM employees
GROUP BY department;
\`\`\`

Result:

| department | average salary |
| --- | --- |
| IT | 57500 |
| HR | 42500 |
| Finance | 55000 |

How does it work?
1. PostgreSQL groups employees by department.
2. It calculates the average salary within each group.
3. It returns one result per department.

### Another example

Count employees in each department:

\`\`\`sql
SELECT department, COUNT(*)
FROM employees
GROUP BY department;
\`\`\`

Result:

| department | count |
| --- | --- |
| IT | 2 |
| HR | 2 |
| Finance | 1 |

## 10. HAVING – Filtering Groups

You already learned \`WHERE\`. So why do we need \`HAVING\`? Because \`WHERE\` filters individual rows, while \`HAVING\` filters groups after grouping.

Example: Find departments having more than one employee.

\`\`\`sql
SELECT department, COUNT(*)
FROM employees
GROUP BY department
HAVING COUNT(*) > 1;
\`\`\`

Result:

| department | count |
| --- | --- |
| IT | 2 |
| HR | 2 |

### WHERE vs HAVING

| \`WHERE\` | \`HAVING\` |
| --- | --- |
| Filters individual rows | Filters grouped results |
| Applied before grouping | Applied after grouping |
| Commonly used with normal conditions | Commonly used with aggregate conditions |

You can combine them:

\`\`\`sql
SELECT department, AVG(salary)
FROM employees
WHERE salary > 40000
GROUP BY department
HAVING AVG(salary) > 50000;
\`\`\`

This first filters employees earning more than 40,000, then groups them by department, then filters groups by average salary.

## 11. SQL JOINS – Combining Multiple Tables

This is one of the most important topics for backend development. In real applications, data is usually stored across multiple related tables.

Let's create another table.

**departments**

| id | department_name |
| --- | --- |
| 1 | IT |
| 2 | HR |
| 3 | Finance |
| 4 | Marketing |

Our \`employees\` table:

| id | name | department_id |
| --- | --- | --- |
| 1 | Alex | 1 |
| 2 | John | 2 |
| 3 | David | 1 |
| 4 | Sarah | 3 |

Notice that \`department_id\` connects the employee to a department.

### A. INNER JOIN

Returns only matching records from both tables.

\`\`\`sql
SELECT
    e.name,
    d.department_name
FROM employees e
INNER JOIN departments d
ON e.department_id = d.id;
\`\`\`

Result:

| name | department_name |
| --- | --- |
| Alex | IT |
| John | HR |
| David | IT |
| Sarah | Finance |

### B. LEFT JOIN

Returns all records from the left table and matching records from the right table.

\`\`\`sql
SELECT
    e.name,
    d.department_name
FROM employees e
LEFT JOIN departments d
ON e.department_id = d.id;
\`\`\`

If an employee has no matching department, the department columns contain \`NULL\`.

### C. RIGHT JOIN

Returns all records from the right table and matching records from the left table.

\`\`\`sql
SELECT
    e.name,
    d.department_name
FROM employees e
RIGHT JOIN departments d
ON e.department_id = d.id;
\`\`\`

This also returns Marketing, even though no employee belongs to it.

### D. FULL OUTER JOIN

Returns all matching and non-matching records from both tables.

\`\`\`sql
SELECT
    e.name,
    d.department_name
FROM employees e
FULL OUTER JOIN departments d
ON e.department_id = d.id;
\`\`\`

{{diagram:joins-visual}}

> **Important:** \`e\` and \`d\` are table aliases. They make queries shorter and easier to read.

## 12. Primary Key and Foreign Key

These concepts are fundamental to relational databases.

### Primary Key

A primary key uniquely identifies each row in a table.

\`\`\`sql
CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    department_name VARCHAR(50)
);
\`\`\`

Here, \`id\` is the primary key. A primary key:
- Must be unique.
- Cannot contain \`NULL\`.
- Identifies a specific record.

### Foreign Key

A foreign key creates a relationship between two tables.

\`\`\`sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    department_id INT,
    FOREIGN KEY (department_id)
        REFERENCES departments(id)
);
\`\`\`

Here, \`department_id\` references \`departments.id\`. This helps maintain referential integrity. In simple terms, you cannot assign an employee to a department ID that doesn't exist in the referenced department table, unless the constraint is otherwise configured.

## 13. Constraints

Constraints are rules applied to table columns to maintain data accuracy.

| Constraint | Purpose |
| --- | --- |
| \`PRIMARY KEY\` | Unique row identification |
| \`FOREIGN KEY\` | Maintains relationships |
| \`NOT NULL\` | Prevents NULL values |
| \`UNIQUE\` | Prevents duplicate values |
| \`CHECK\` | Enforces a condition |
| \`DEFAULT\` | Provides a default value |

Example:

\`\`\`sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE,
    salary NUMERIC(10,2) CHECK (salary >= 0),
    status VARCHAR(20) DEFAULT 'ACTIVE'
);
\`\`\`

Here:
- Name cannot be \`NULL\`.
- Email must be unique.
- Salary cannot be negative.
- Status defaults to \`ACTIVE\`.

## 14. Indexes – Improving Query Performance

Imagine your employee table contains 10 million records. You execute:

\`\`\`sql
SELECT *
FROM employees
WHERE email = 'alex@example.com';
\`\`\`

Without a suitable index, PostgreSQL may need to scan many rows to find the matching employee. An index helps PostgreSQL locate matching records more efficiently.

Create an index:

\`\`\`sql
CREATE INDEX idx_employee_email
ON employees(email);
\`\`\`

Now PostgreSQL can use that index when it determines that doing so is beneficial.

{{diagram:index-vs-scan}}

**Important points:**
- Indexes can improve \`SELECT\` query performance.
- Indexes consume additional storage.
- \`INSERT\`, \`UPDATE\`, and \`DELETE\` operations may become more expensive because indexes also need maintenance.
- An index does not guarantee that PostgreSQL will use it.

We'll explore query execution plans using \`EXPLAIN\` in a later database-performance topic.

## 15. Subqueries

A subquery is a query inside another SQL query.

Example: Find employees earning more than the average salary.

\`\`\`sql
SELECT *
FROM employees
WHERE salary > (
    SELECT AVG(salary)
    FROM employees
);
\`\`\`

How does it work?
1. The inner query calculates the average salary.
2. The outer query retrieves employees earning more than that average.

Another example: Find employees belonging to departments that have employees earning more than 60,000:

\`\`\`sql
SELECT *
FROM employees
WHERE department_id IN (
    SELECT department_id
    FROM employees
    WHERE salary > 60000
);
\`\`\`

Subqueries are useful when one query depends on the result of another query.

## 16. How SQL Connects to JDBC and Spring Boot

Let's connect everything we've learned. Suppose a user requests: \`GET /employees/1\`. Your Spring Boot application eventually needs to retrieve employee ID 1 from PostgreSQL. The flow looks like this:

{{diagram:sql-spring-flow}}

This is the kind of architecture we'll build when we reach Spring Boot.

## 17. Interview Questions

**Q1. What is the difference between \`DELETE\`, \`TRUNCATE\`, and \`DROP\`?**

| Command | Meaning |
| --- | --- |
| \`DELETE\` | Removes selected rows or all rows |
| \`TRUNCATE\` | Removes all rows efficiently |
| \`DROP\` | Removes the table itself |

**Q2. Difference between \`WHERE\` and \`HAVING\`?**
\`WHERE\` filters rows before grouping; \`HAVING\` filters groups after grouping.

**Q3. Difference between \`INNER JOIN\` and \`LEFT JOIN\`?**
\`INNER JOIN\` returns matching records. \`LEFT JOIN\` returns every left-table record and matching right-table records.

**Q4. What is a Primary Key?**
A column or combination of columns that uniquely identifies each record.

**Q5. What is a Foreign Key?**
A column or combination of columns that references a key in another table and helps maintain referential integrity.

**Q6. Why do we use indexes?**
To improve the efficiency of data retrieval for suitable queries.

**Q7. What is a subquery?**
A query nested inside another SQL query.

**Q8. What is the difference between \`UNION\` and \`UNION ALL\`?**
\`UNION\` combines results and removes duplicates. \`UNION ALL\` combines results without removing duplicates.

## 18. Practical Exercises

Use the \`employees\` table from this topic. Try answering these without looking at the examples.

### Exercise 1 – Basic SQL
Write queries to:
1. Retrieve all employees.
2. Retrieve only employee names and salaries.
3. Find employees earning more than 50,000.
4. Find employees belonging to IT or HR.
5. Display employees in descending salary order.

### Exercise 2 – Aggregate Functions
Write queries to:
1. Count all employees.
2. Calculate the average salary.
3. Find the highest salary.
4. Find the lowest salary.
5. Calculate the total salary paid by the company.

### Exercise 3 – GROUP BY and HAVING
Write a query to find departments having more than one employee.

### Exercise 4 – JOIN
We have two tables:

**employees**

| id | name | department_id |
| --- | --- | --- |
| 1 | Alex | 1 |
| 2 | John | 2 |
| 3 | David | 1 |

**departments**

| id | department_name |
| --- | --- |
| 1 | IT |
| 2 | HR |
| 3 | Finance |

Write an \`INNER JOIN\` query to display \`name\` and \`department_name\` (Alex/IT, John/HR, David/IT).

### Exercise 5 – Conceptual
Explain the difference between:
- Primary Key and Foreign Key.
- \`DELETE\` and \`TRUNCATE\`.
- \`WHERE\` and \`HAVING\`.
- \`Statement\` and \`PreparedStatement\`.

## Topic 36 – Quick Revision

| Concept | Remember |
| --- | --- |
| DDL | Defines database structure |
| DML | Modifies data |
| DQL | Retrieves data |
| DCL | Manages permissions |
| TCL | Manages transactions |
| \`WHERE\` | Filters rows |
| \`ORDER BY\` | Sorts records |
| \`GROUP BY\` | Groups records |
| \`HAVING\` | Filters groups |
| \`JOIN\` | Combines tables |
| Primary Key | Uniquely identifies rows |
| Foreign Key | Establishes relationships |
| Index | Helps improve query performance |
| Subquery | Query inside another query |
| \`LIMIT\` / \`OFFSET\` | Pagination |`,
  });
})();
