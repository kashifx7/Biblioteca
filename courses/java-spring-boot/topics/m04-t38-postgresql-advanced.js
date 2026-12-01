(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m04-t38", {
    title: "Topic 38 – PostgreSQL Advanced Concepts",
    summary:
      "PostgreSQL data types (NUMERIC, TIMESTAMPTZ, JSON vs JSONB), Sequences & SERIAL vs IDENTITY, Views & Materialized Views, B-tree / Unique / Composite / GIN indexes & EXPLAIN ANALYZE, Functions, Stored Procedures, and Triggers.",
    diagrams: {
      "trigger-flow": {
        type: "flow",
        title: "How a PostgreSQL Trigger Works",
        steps: [
          { kicker: "Java Application", title: "Updates employee salary", tone: "info" },
          { kicker: "UPDATE employees", title: "Database event occurs" },
          {
            kicker: "Trigger executes automatically",
            title: "Calls log_salary_change()",
            tone: "accent",
          },
          {
            kicker: "salary_audit",
            title: "Old and new salary are recorded",
            tone: "success",
          },
        ],
      },
    },
    markdown: `In the previous topics, we learned SQL, database relationships, normalization, and JDBC.

Now let's understand some important PostgreSQL features that you'll encounter while working with real-world Spring Boot applications. We'll cover:
1. PostgreSQL data types
2. Sequences
3. Views
4. Indexes
5. Functions
6. Stored Procedures
7. Triggers

## 1. PostgreSQL Data Types

A data type defines what kind of value a database column can store. For example, an employee's name should contain text, salary should contain a number, and joining date should contain a date. PostgreSQL provides several data types.

### A. Numeric Data Types

| Data type | Purpose | Example |
| --- | --- | --- |
| \`SMALLINT\` | Small integer | 100 |
| \`INTEGER\` | Standard integer | 50000 |
| \`BIGINT\` | Large integer | 9876543210 |
| \`DECIMAL\` | Exact decimal value | 50000.50 |
| \`NUMERIC\` | Exact decimal value | 50000.50 |
| \`REAL\` | Approximate decimal | 10.5 |
| \`DOUBLE PRECISION\` | Larger approximate decimal | 123.456 |

> **Important:** For financial values such as salary, use \`NUMERIC\` or \`DECIMAL\` rather than floating-point types.

Example:

\`\`\`sql
CREATE TABLE employees (
    id BIGINT PRIMARY KEY,
    name VARCHAR(100),
    salary NUMERIC(10, 2)
);
\`\`\`

Here, \`NUMERIC(10, 2)\` means:
- Maximum 10 digits in total.
- Maximum 2 digits after the decimal point (e.g., \`50000.50\`).

### B. Character Data Types

| Data type | Purpose |
| --- | --- |
| \`CHAR(n)\` | Fixed-length character data |
| \`VARCHAR(n)\` | Variable-length character data with a limit |
| \`TEXT\` | Variable-length text without a declared limit |

Example:

\`\`\`sql
name VARCHAR(100),
description TEXT
\`\`\`

### C. Date and Time Data Types

| Data type | Purpose |
| --- | --- |
| \`DATE\` | Date only |
| \`TIME\` | Time only |
| \`TIMESTAMP\` | Date and time without time zone |
| \`TIMESTAMPTZ\` | Date and time with time-zone-aware handling |
| \`INTERVAL\` | Duration or time interval |

Example:

\`\`\`sql
CREATE TABLE employee_attendance (
    id SERIAL PRIMARY KEY,
    employee_id BIGINT,
    attendance_date DATE,
    check_in TIMESTAMP,
    created_at TIMESTAMPTZ
);
\`\`\`

**Spring Boot connection:** These database types are commonly mapped to Java types:

| PostgreSQL | Java |
| --- | --- |
| \`INTEGER\` | \`Integer\` / \`int\` |
| \`BIGINT\` | \`Long\` / \`long\` |
| \`VARCHAR\` | \`String\` |
| \`NUMERIC\` | \`BigDecimal\` |
| \`DATE\` | \`LocalDate\` |
| \`TIME\` | \`LocalTime\` |
| \`TIMESTAMP\` | \`LocalDateTime\` |
| \`TIMESTAMPTZ\` | \`OffsetDateTime\` / \`Instant\` |

We'll explore these mappings in Hibernate and JPA.

### D. Boolean Data Type

Stores true or false values.

\`\`\`sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE
);
\`\`\`

Insert:

\`\`\`sql
INSERT INTO employees (name, is_active)
VALUES ('Alex', TRUE);
\`\`\`

Retrieve active employees:

\`\`\`sql
SELECT *
FROM employees
WHERE is_active = TRUE;
\`\`\`

### E. JSON and JSONB

PostgreSQL supports storing JSON documents. Two important types: \`JSON\` and \`JSONB\`.

Example:

\`\`\`sql
CREATE TABLE employee_details (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    additional_info JSONB
);
\`\`\`

Insert JSON data:

\`\`\`sql
INSERT INTO employee_details (name, additional_info)
VALUES (
    'Alex',
    '{"skills": ["Java", "SQL"], "experience": 4}'
);
\`\`\`

Retrieve a particular JSON value:

\`\`\`sql
SELECT additional_info ->> 'skills'
FROM employee_details;
\`\`\`

### JSON vs JSONB

| \`JSON\` | \`JSONB\` |
| --- | --- |
| Stores JSON text | Stores data in a decomposed binary format |
| Preserves input formatting and key order | Does not preserve key order or formatting |
| Generally requires reparsing for processing | Efficient for many JSON operations |
| No direct GIN indexing of the JSON value | Supports useful indexing options such as GIN |

In PostgreSQL, \`JSONB\` is often preferred when you need to query JSON data frequently.

## 2. What is a Sequence?

A sequence is a database object that generates numeric values, commonly used for primary keys. Imagine inserting 100 employees — you want PostgreSQL to generate IDs automatically. That's where sequences come in.

### Creating a Sequence

\`\`\`sql
CREATE SEQUENCE employee_id_seq
START WITH 1
INCREMENT BY 1;
\`\`\`

Use it:

\`\`\`sql
SELECT nextval('employee_id_seq');
\`\`\`

Output:

\`\`\`text
1
\`\`\`

Execute again:

\`\`\`sql
SELECT nextval('employee_id_seq');
\`\`\`

Output:

\`\`\`text
2
\`\`\`

The next value becomes 3, then 4, and so on.

### Using a Sequence in a Table

\`\`\`sql
CREATE TABLE employees (
    id BIGINT DEFAULT nextval('employee_id_seq')
    PRIMARY KEY,
    name VARCHAR(100)
);
\`\`\`

Now:

\`\`\`sql
INSERT INTO employees (name)
VALUES ('Alex');
\`\`\`

PostgreSQL automatically generates the ID.

### What is SERIAL?

You may have seen this:

\`\`\`sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100)
);
\`\`\`

\`SERIAL\` is PostgreSQL shorthand that creates an integer column with a sequence-backed default.

PostgreSQL also supports identity columns:

\`\`\`sql
CREATE TABLE employees (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100)
);
\`\`\`

Identity columns are the modern SQL-standard approach for automatically generated values.

> **Interview point:** A sequence generates numbers. It does not guarantee gapless numbering because rolled-back transactions and other operations can consume sequence values.

## 3. What is a View?

A view is a saved SQL query that behaves like a virtual table. Imagine you frequently need to retrieve employee names, department names, and salaries. Instead of writing the same JOIN query repeatedly, you can create a view.

Suppose we have:

**employees**

| id | name | department_id | salary |
| --- | --- | --- | --- |
| 1 | Alex | 10 | 50000 |
| 2 | John | 20 | 45000 |

**departments**

| id | department_name |
| --- | --- |
| 10 | IT |
| 20 | HR |

Create a view:

\`\`\`sql
CREATE VIEW employee_view AS
SELECT
    e.id,
    e.name,
    d.department_name,
    e.salary
FROM employees e
JOIN departments d
ON e.department_id = d.id;
\`\`\`

Now query it like a normal table:

\`\`\`sql
SELECT *
FROM employee_view;
\`\`\`

Result:

| id | name | department_name | salary |
| --- | --- | --- | --- |
| 1 | Alex | IT | 50000 |
| 2 | John | HR | 45000 |

### Why do we use Views?
1. Simplify complex SQL queries.
2. Reuse frequently required queries.
3. Restrict access to selected columns or rows through permissions.
4. Provide a convenient logical representation of data.

### What is a Materialized View?

A materialized view stores the result of a query physically. Unlike a normal view, its results need to be refreshed to reflect changes in the underlying tables.

\`\`\`sql
CREATE MATERIALIZED VIEW department_salary AS
SELECT
    department_id,
    AVG(salary) AS average_salary
FROM employees
GROUP BY department_id;
\`\`\`

Refresh it:

\`\`\`sql
REFRESH MATERIALIZED VIEW department_salary;
\`\`\`

**Difference:**

| View | Materialized View |
| --- | --- |
| Stores the query definition | Stores query results |
| Reads underlying data when queried | Reads stored results |
| Reflects current underlying data | Can become stale |
| Does not store result rows separately | Requires storage for result rows |

## 4. Indexes – Advanced Understanding

We already introduced indexes in Topic 36. Now let's understand how they work in more detail.

Imagine an employee table with 1 million records. You execute:

\`\`\`sql
SELECT *
FROM employees
WHERE email = 'alex@example.com';
\`\`\`

Without an index, PostgreSQL might need to scan a large number of rows. With an index, it can locate the matching record more efficiently.

### A. B-tree Index

This is PostgreSQL's default index type.

\`\`\`sql
CREATE INDEX idx_employee_email
ON employees(email);
\`\`\`

Useful for equality conditions, range conditions, and sorting in suitable cases.

### B. Unique Index

Ensures that indexed values are unique.

\`\`\`sql
CREATE UNIQUE INDEX idx_unique_email
ON employees(email);
\`\`\`

This prevents duplicate non-NULL email values.

### C. Composite Index

An index built using multiple columns.

\`\`\`sql
CREATE INDEX idx_department_salary
ON employees(department_id, salary);
\`\`\`

Useful for queries such as:

\`\`\`sql
SELECT *
FROM employees
WHERE department_id = 10
AND salary > 50000;
\`\`\`

The order of columns in a composite index matters. This index is generally most useful when queries filter by the leading column or by both columns.

### D. GIN Index

GIN stands for **Generalized Inverted Index**. It is useful for data types such as \`JSONB\` and arrays.

\`\`\`sql
CREATE INDEX idx_employee_info
ON employee_details
USING GIN (additional_info);
\`\`\`

Useful for certain JSONB containment and key-search operations.

### How do you check whether PostgreSQL uses an index?

Use \`EXPLAIN\`:

\`\`\`sql
EXPLAIN
SELECT *
FROM employees
WHERE email = 'alex@example.com';
\`\`\`

For actual execution statistics:

\`\`\`sql
EXPLAIN ANALYZE
SELECT *
FROM employees
WHERE email = 'alex@example.com';
\`\`\`

You'll see details such as:
- Sequential Scan
- Index Scan
- Bitmap Index Scan
- Execution Time

> **Important:** PostgreSQL does not always use an index. If scanning the table is cheaper, it may choose a sequential scan.

## 5. What is a Function in PostgreSQL?

A function is a reusable database program that performs an operation and returns a value or result. Think of a Java method:

\`\`\`java
public int add(int a, int b) {
    return a + b;
}
\`\`\`

PostgreSQL has a similar concept.

### Creating a Function

Let's create a function to calculate an employee's annual salary.

\`\`\`sql
CREATE OR REPLACE FUNCTION annual_salary(
    monthly_salary NUMERIC
)
RETURNS NUMERIC
LANGUAGE SQL
AS $$
    SELECT monthly_salary * 12;
$$;
\`\`\`

Execute it:

\`\`\`sql
SELECT annual_salary(50000);
\`\`\`

Output:

\`\`\`text
600000
\`\`\`

Another example: Find an employee's salary by ID.

\`\`\`sql
CREATE OR REPLACE FUNCTION get_employee_salary(
    emp_id BIGINT
)
RETURNS NUMERIC
LANGUAGE SQL
AS $$
    SELECT salary
    FROM employees
    WHERE id = emp_id;
$$;
\`\`\`

Execute:

\`\`\`sql
SELECT get_employee_salary(1);
\`\`\`

Output depends on the employee record.

### Java Method vs PostgreSQL Function

| Java Method | PostgreSQL Function |
| --- | --- |
| Defined inside a class | Defined inside a database |
| Called from Java code | Called using SQL |
| Can return a value | Can return a value or result set |
| Used for application logic | Used for database-side logic |

## 6. What is a Stored Procedure?

A stored procedure is a reusable database program that can perform operations such as \`INSERT\`, \`UPDATE\`, \`DELETE\`, and other procedural logic.

Let's create a procedure to update an employee's salary.

\`\`\`sql
CREATE OR REPLACE PROCEDURE update_salary(
    emp_id BIGINT,
    new_salary NUMERIC
)
LANGUAGE SQL
AS $$
    UPDATE employees
    SET salary = new_salary
    WHERE id = emp_id;
$$;
\`\`\`

Call it:

\`\`\`sql
CALL update_salary(1, 65000);
\`\`\`

This updates the salary of employee ID 1.

### Function vs Procedure

| Function | Procedure |
| --- | --- |
| Invoked using \`SELECT\` or in expressions | Invoked using \`CALL\` |
| Must have a return type | Does not have to return a value |
| Can be used in SQL expressions | Used as a standalone procedure call |
| Cannot perform transaction control in the same way as procedures | Can perform transaction control in supported contexts |

> **Important:** PostgreSQL functions and procedures have different rules for transaction control. A procedure called inside an explicit transaction block cannot perform transaction control commands.

## 7. What is a Trigger?

A trigger is a database mechanism that automatically executes a specified function when a particular database event occurs.

For example: Whenever an employee's salary is updated, we want to maintain a record of the old and new salary. We can use a trigger.

### Step 1: Create an Audit Table

\`\`\`sql
CREATE TABLE salary_audit (
    id SERIAL PRIMARY KEY,
    employee_id BIGINT,
    old_salary NUMERIC(10,2),
    new_salary NUMERIC(10,2),
    changed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

This table stores salary changes.

### Step 2: Create a Trigger Function

\`\`\`sql
CREATE OR REPLACE FUNCTION log_salary_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN

    INSERT INTO salary_audit (
        employee_id,
        old_salary,
        new_salary
    )
    VALUES (
        OLD.id,
        OLD.salary,
        NEW.salary
    );

    RETURN NEW;

END;
$$;
\`\`\`

Let's understand two important keywords:

| Keyword | Meaning |
| --- | --- |
| \`OLD\` | Previous row values |
| \`NEW\` | New row values |

For an \`UPDATE\` trigger, \`OLD\` represents the row before the update, and \`NEW\` represents the row after the update.

### Step 3: Create the Trigger

\`\`\`sql
CREATE TRIGGER salary_update_trigger
AFTER UPDATE OF salary
ON employees
FOR EACH ROW
WHEN (OLD.salary IS DISTINCT FROM NEW.salary)
EXECUTE FUNCTION log_salary_change();
\`\`\`

Now update an employee:

\`\`\`sql
UPDATE employees
SET salary = 70000
WHERE id = 1;
\`\`\`

PostgreSQL automatically inserts the salary change into \`salary_audit\`. You don't need to manually insert into the audit table in your Java code.

{{diagram:trigger-flow}}

### Common Trigger Events

| Event | Meaning |
| --- | --- |
| \`INSERT\` | New row inserted |
| \`UPDATE\` | Existing row modified |
| \`DELETE\` | Row deleted |
| \`TRUNCATE\` | Table truncated |

Triggers can run \`BEFORE\` or \`AFTER\` supported database events.

**Real-world uses:**
- Audit logging.
- Maintaining history.
- Automatically updating related information.
- Enforcing certain database-side rules.

## 8. How These Concepts Are Used in Spring Boot

Let's connect the concepts to your future Spring Boot applications.

| PostgreSQL Concept | Real-world use |
| --- | --- |
| Data Types | Mapping database columns to Java fields |
| Sequences | Generating primary keys |
| Views | Simplifying complex read queries |
| Indexes | Improving query performance |
| Functions | Reusable database calculations |
| Procedures | Database-side operations |
| Triggers | Automatic database actions |

> **One important distinction:** Not every operation needs to be implemented inside PostgreSQL. Business logic usually belongs in the Spring Boot service layer. Database functions and triggers are useful when there is a clear reason to execute logic close to the data, such as auditing or database-wide rules.

## 9. Important Interview Questions

**Q1. What is a sequence?**
A database object that generates numeric values, commonly used for primary keys.

**Q2. What is the difference between \`SERIAL\` and \`IDENTITY\`?**
Both support automatically generated numbers. \`SERIAL\` uses a sequence-backed default, while identity columns use SQL-standard identity syntax.

**Q3. What is a view?**
A saved SQL query that can be queried like a virtual table.

**Q4. What is a materialized view?**
A database object that stores the result of a query and must be refreshed to reflect underlying data changes.

**Q5. What is an index?**
A database structure that helps PostgreSQL locate records efficiently.

**Q6. What is a composite index?**
An index created using multiple columns.

**Q7. What is the difference between a function and a procedure?**
A function has a return type and can be used in SQL expressions, while a procedure is invoked using \`CALL\` and can perform operations without returning a function result.

**Q8. What is a trigger?**
A database mechanism that automatically executes a trigger function when a specified database event occurs.

**Q9. What are \`OLD\` and \`NEW\` in PostgreSQL triggers?**
They represent the previous and new row values in row-level triggers, depending on the operation.

**Q10. What is \`EXPLAIN ANALYZE\`?**
It executes a query and provides its execution plan along with actual runtime statistics.

## 10. Practical Exercises

Try these exercises to check your understanding.

### Exercise 1 – Data Types
Choose the appropriate PostgreSQL data type:
1. Employee name.
2. Employee salary.
3. Date of joining.
4. Employee active status.
5. Additional employee information stored as JSON.

### Exercise 2 – Sequence
Write SQL to create a sequence named \`order_id_seq\` that starts at 1000 and increments by 1.

### Exercise 3 – View
Create a view called \`active_employees\` that retrieves employees whose \`is_active\` column is \`TRUE\`.

### Exercise 4 – Index
Create an index on the \`email\` column of the \`employees\` table.

### Exercise 5 – Functions
Create a PostgreSQL function that accepts a monthly salary and returns the annual salary.

### Exercise 6 – Conceptual
Explain the difference between:
1. View and Materialized View.
2. Function and Procedure.
3. Function and Trigger.
4. Sequence and \`SERIAL\`.

## Topic 38 – Quick Revision

| Concept | Remember |
| --- | --- |
| \`NUMERIC\` | Exact decimal values |
| \`TIMESTAMPTZ\` | Time-zone-aware timestamp handling |
| \`JSONB\` | Binary JSON representation |
| Sequence | Generates numeric values |
| View | Saved SQL query |
| Materialized View | Stores query results |
| B-tree Index | Default PostgreSQL index type |
| GIN Index | Useful for JSONB and arrays |
| Function | Reusable database routine with a return type |
| Procedure | Reusable database routine invoked with \`CALL\` |
| Trigger | Automatically executes on database events |
| \`EXPLAIN ANALYZE\` | Shows execution plan and actual statistics |`,
  });
})();
