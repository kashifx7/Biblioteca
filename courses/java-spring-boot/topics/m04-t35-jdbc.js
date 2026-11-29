(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m04-t35", {
    title: "Topic 35 – JDBC (Java Database Connectivity)",
    summary:
      "JDBC architecture and PostgreSQL JDBC Driver, DriverManager, Connection, Statement vs PreparedStatement (SQL injection protection), ResultSet cursor movement, CRUD operations, JDBC transactions, connection pooling (HikariCP), and JDBC vs Hibernate vs JPA vs Spring Data JPA.",
    classHierarchy: {
      type: "hierarchy",
      title: "JDBC API Classes & Interfaces Hierarchy",
      subtitle:
        "DriverManager is a concrete utility class in java.sql; Driver, Connection, Statement, PreparedStatement, and ResultSet are interfaces (most extend AutoCloseable for try-with-resources).",
      tiers: [
        {
          nodes: [
            {
              name: "AutoCloseable",
              kind: "interface",
              sub: "java.lang.AutoCloseable",
              detail: "Extended by Connection, Statement, PreparedStatement, and ResultSet for automatic cleanup.",
            },
            {
              name: "DriverManager",
              kind: "class",
              sub: "java.sql.DriverManager",
              detail: "Establishes database connections via DriverManager.getConnection(url, user, password).",
            },
            {
              name: "Driver",
              kind: "interface",
              sub: "java.sql.Driver",
              detail: "Implemented by database-specific drivers such as the PostgreSQL JDBC Driver.",
            },
          ],
        },
        {
          relation: "extends AutoCloseable",
          nodes: [
            {
              name: "Connection",
              kind: "interface",
              sub: "Active DB session",
              detail: "Creates Statement/PreparedStatement objects and manages transactions (commit/rollback).",
            },
            {
              name: "Statement",
              kind: "interface",
              sub: "Static SQL execution",
              detail: "Executes SQL queries directly via executeQuery() and executeUpdate().",
            },
            {
              name: "ResultSet",
              kind: "interface",
              sub: "Tabular SELECT output",
              detail: "Cursor-based result table navigated row by row with rs.next().",
            },
          ],
        },
        {
          relation: "extends Statement",
          nodes: [
            {
              name: "PreparedStatement",
              kind: "interface",
              sub: "Parameterized SQL (?)",
              detail: "Binds parameters safely with setString()/setInt()/setBigDecimal() and helps prevent SQL injection.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "jdbc-flow": {
        type: "flow",
        title: "How Java Communicates with a Database",
        steps: [
          { kicker: "Java Application", title: "EmployeeService.java", tone: "info" },
          { kicker: "Standard API", title: "JDBC API" },
          { kicker: "JDBC Driver", title: "PostgreSQL JDBC Driver", tone: "accent" },
          { kicker: "PostgreSQL Database", title: "Stores employee records", tone: "success" },
        ],
      },
      "prepared-statement-flow": {
        type: "flow",
        title: "How PreparedStatement Works",
        steps: [
          { kicker: "SQL Query", title: "SELECT * FROM employees WHERE department = ?", tone: "info" },
          { kicker: "Parameter Binding", title: 'pstmt.setString(1, "IT")', tone: "accent" },
          {
            kicker: "Database executes the parameterized query",
            title: "Finds employees in the IT department",
            tone: "success",
          },
        ],
      },
      "connection-pooling-flow": {
        type: "flow",
        title: "Connection Pooling Architecture",
        steps: [
          { kicker: "Incoming Load", title: "Application requests", tone: "info" },
          {
            kicker: "Connection Pool (e.g. HikariCP)",
            title: "Connection 1 · Connection 2 · Connection 3",
            sub: "Reusable pooled connections",
            tone: "accent",
          },
          { kicker: "Database", title: "PostgreSQL Database", tone: "success" },
        ],
      },
      "orm-abstraction-stack": {
        type: "flow",
        title: "JDBC vs Hibernate vs JPA vs Spring Data JPA",
        steps: [
          { kicker: "App", title: "Your Java Application", tone: "info" },
          { kicker: "Spring Data JPA", title: "Repository interfaces", tone: "accent" },
          { kicker: "JPA Provider – Hibernate", title: "ORM implementation" },
          { kicker: "Connectivity", title: "JDBC + PostgreSQL Driver" },
          { kicker: "Storage", title: "PostgreSQL Database", tone: "success" },
        ],
      },
    },
    markdown: `Now we're moving from Core Java and Advanced Java into database connectivity.

This is an important step before learning **Spring JDBC, Hibernate, JPA, and Spring Data JPA**. Since we'll eventually use PostgreSQL, I'll use PostgreSQL in our examples.

## 1. What is JDBC?

**JDBC stands for Java Database Connectivity.** It is a Java API that allows Java applications to communicate with databases.

For example, imagine you're building an Employee Management application. You want to:
- Insert a new employee.
- Retrieve employee details.
- Update an employee's salary.
- Delete an employee.

Java alone cannot directly execute SQL against PostgreSQL. JDBC provides the mechanism to establish a connection and execute those SQL queries.

{{diagram:jdbc-flow}}

Think of JDBC as a translator between Java and the database. Java sends SQL commands through JDBC, and the database returns the results.

## 2. What is a JDBC Driver?

A JDBC Driver is a software component that allows Java applications to communicate with a particular database. Different databases have different drivers.

| Database | JDBC Driver |
| --- | --- |
| PostgreSQL | PostgreSQL JDBC Driver |
| MySQL | MySQL Connector/J |
| Oracle | Oracle JDBC Driver |
| SQL Server | Microsoft JDBC Driver |

For PostgreSQL, the Maven dependency is:

\`\`\`xml
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <version>42.7.8</version>
</dependency>
\`\`\`

This dependency makes the PostgreSQL JDBC driver available to your Java application. The version is an example; use a compatible current version for your project.

**Important distinction:**
- **JDBC** is the standard Java API.
- **JDBC Driver** is the database-specific implementation.

## 3. Important JDBC Classes and Interfaces

Before writing code, understand these five components.

| Component | Purpose |
| --- | --- |
| \`DriverManager\` | Establishes database connections |
| \`Connection\` | Represents a connection to the database |
| \`Statement\` | Executes SQL queries |
| \`PreparedStatement\` | Executes parameterized SQL queries |
| \`ResultSet\` | Holds the results returned by a SELECT query |

Let's understand them through an example. Suppose our PostgreSQL database has this table:

\`\`\`sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    department VARCHAR(50),
    salary NUMERIC(10, 2)
);
\`\`\`

Sample records:

| id | name | department | salary |
| --- | --- | --- | --- |
| 1 | Alex | IT | 50000 |
| 2 | John | HR | 45000 |
| 3 | David | Finance | 60000 |

Our Java application will communicate with this table.

## 4. Establishing a Database Connection

First, let's connect Java to PostgreSQL.

\`\`\`java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class Main {

    public static void main(String[] args) {

        String url = "jdbc:postgresql://localhost:5432/company";

        String username = "postgres";
        String password = "your_password";

        try {

            Connection con =
                DriverManager.getConnection(
                    url, username, password
                );

            System.out.println("Database connected!");

            con.close();

        } catch (SQLException e) {

            e.printStackTrace();
        }
    }
}
\`\`\`

Expected output:

\`\`\`text
Database connected!
\`\`\`

Let's understand the connection URL:

\`\`\`text
jdbc:postgresql://localhost:5432/company
\`\`\`

| Part | Meaning |
| --- | --- |
| \`jdbc\` | JDBC protocol |
| \`postgresql\` | Database type |
| \`localhost\` | Database server address |
| \`5432\` | PostgreSQL default port |
| \`company\` | Database name |

**Real-world understanding:** Your Java application is running on your computer. PostgreSQL is also running on your computer. Java connects to PostgreSQL through port \`5432\`. If PostgreSQL runs on another server, you would replace \`localhost\` with that server's hostname or IP address.

## 5. What is Connection?

\`Connection\` represents an active connection between your Java application and the database.

\`\`\`java
Connection con =
    DriverManager.getConnection(url, username, password);
\`\`\`

Once connected, you can:
- Execute SQL queries.
- Insert records.
- Update records.
- Delete records.
- Manage transactions.

Think of \`Connection\` as an active communication channel between Java and PostgreSQL.

## 6. What is Statement?

\`Statement\` is used to execute SQL queries.

Example: Retrieve all employees.

\`\`\`java
import java.sql.*;

public class Main {

    public static void main(String[] args) throws SQLException {

        String url = "jdbc:postgresql://localhost:5432/company";

        Connection con = DriverManager.getConnection(
            url, "postgres", "your_password"
        );

        Statement stmt = con.createStatement();

        ResultSet rs = stmt.executeQuery(
            "SELECT * FROM employees"
        );

        while (rs.next()) {

            System.out.println(
                rs.getInt("id") + " " +
                rs.getString("name") + " " +
                rs.getString("department") + " " +
                rs.getBigDecimal("salary")
            );
        }

        rs.close();
        stmt.close();
        con.close();
    }
}
\`\`\`

Output:

\`\`\`text
1 Alex IT 50000.00
2 John HR 45000.00
3 David Finance 60000.00
\`\`\`

Let's understand the important lines.

**Step 1: Create a Statement**

\`\`\`java
Statement stmt = con.createStatement();
\`\`\`

Creates an object used to send SQL queries to the database.

**Step 2: Execute the query**

\`\`\`java
ResultSet rs = stmt.executeQuery("SELECT * FROM employees");
\`\`\`

Executes a SELECT query and returns the result as a \`ResultSet\`.

**Step 3: Read the results**

\`\`\`java
while (rs.next()) {
\`\`\`

Moves the cursor to the next row. Initially, the cursor is positioned before the first row. Each call to \`next()\` moves it forward by one row.

**Step 4: Retrieve column values**

\`\`\`java
rs.getInt("id");
rs.getString("name");
rs.getBigDecimal("salary");
\`\`\`

Retrieves values from the current row.

## 7. Understanding ResultSet

\`ResultSet\` represents the tabular data returned by a SELECT query.

Imagine the database returns:

| id | name | department |
| --- | --- | --- |
| 1 | Alex | IT |
| 2 | John | HR |
| 3 | David | Finance |

The cursor moves through the records (after the first successful \`rs.next()\` call):

| Row | Employee | Cursor |
| --- | --- | --- |
| 1 | Alex | Current |
| 2 | John | Next |
| 3 | David | Next |

You can retrieve values using column names:

\`\`\`java
rs.getString("name");
\`\`\`

Or column indexes:

\`\`\`java
rs.getString(2);
\`\`\`

Here, column index \`2\` refers to the second column. Using column names is generally easier to understand and maintain.

## 8. Statement vs PreparedStatement

This is one of the most important JDBC concepts. Let's understand the difference.

### A. Statement

\`\`\`java
Statement stmt = con.createStatement();

String sql =
    "SELECT * FROM employees WHERE department = 'IT'";

ResultSet rs = stmt.executeQuery(sql);
\`\`\`

The SQL query is written directly as a string.

### B. PreparedStatement

Now suppose the department comes from user input. Instead of directly adding user input to the SQL string, use \`PreparedStatement\`.

\`\`\`java
String sql =
    "SELECT * FROM employees WHERE department = ?";

PreparedStatement pstmt = con.prepareStatement(sql);

pstmt.setString(1, "IT");

ResultSet rs = pstmt.executeQuery();
\`\`\`

Here:

\`\`\`java
pstmt.setString(1, "IT");
\`\`\`

The first \`?\` placeholder is replaced with the value \`"IT"\`.

{{diagram:prepared-statement-flow}}

### Why is PreparedStatement better?

**1. SQL Injection Protection**

Consider this unsafe code:

\`\`\`java
String department = userInput;

String sql =
    "SELECT * FROM employees WHERE department = '"
    + department + "'";
\`\`\`

If someone enters malicious SQL as input, the query can be manipulated. With \`PreparedStatement\`, input values are bound separately from SQL syntax, helping prevent SQL injection.

**2. Better handling of parameters**
You don't need to manually concatenate values into SQL strings.

**3. Reusability**
A prepared statement can be executed multiple times with different parameter values.

| \`Statement\` | \`PreparedStatement\` |
| --- | --- |
| SQL constructed directly | SQL uses placeholders |
| More error-prone with user input | Safer parameter binding |
| No parameter setters | Uses \`setString()\`, \`setInt()\`, etc. |
| Suitable for simple static SQL | Preferred for parameterized SQL |

> **Interview point:** In real applications, prefer \`PreparedStatement\` for SQL queries involving dynamic values.

## 9. JDBC CRUD Operations

CRUD stands for:
- **Create** – Insert records.
- **Read** – Retrieve records.
- **Update** – Modify records.
- **Delete** – Remove records.

Let's implement each using \`PreparedStatement\`.

### A. INSERT – Add an employee

\`\`\`java
String sql =
    "INSERT INTO employees (name, department, salary) VALUES (?, ?, ?)";

PreparedStatement pstmt = con.prepareStatement(sql);

pstmt.setString(1, "Michael");
pstmt.setString(2, "IT");
pstmt.setBigDecimal(3, new BigDecimal("55000.00"));

int rows = pstmt.executeUpdate();

System.out.println(rows + " employee inserted");
\`\`\`

Output:

\`\`\`text
1 employee inserted
\`\`\`

### B. SELECT – Retrieve employees

\`\`\`java
String sql = "SELECT * FROM employees";

PreparedStatement pstmt = con.prepareStatement(sql);

ResultSet rs = pstmt.executeQuery();

while (rs.next()) {

    System.out.println(rs.getString("name"));
}
\`\`\`

### C. UPDATE – Change employee salary

\`\`\`java
String sql =
    "UPDATE employees SET salary = ? WHERE id = ?";

PreparedStatement pstmt = con.prepareStatement(sql);

pstmt.setBigDecimal(1, new BigDecimal("65000.00"));
pstmt.setInt(2, 1);

int rows = pstmt.executeUpdate();

System.out.println(rows + " employee updated");
\`\`\`

### D. DELETE – Remove employee

\`\`\`java
String sql =
    "DELETE FROM employees WHERE id = ?";

PreparedStatement pstmt = con.prepareStatement(sql);

pstmt.setInt(1, 3);

int rows = pstmt.executeUpdate();

System.out.println(rows + " employee deleted");
\`\`\`

### Important: \`executeQuery()\` vs \`executeUpdate()\`

| Method | Used for | Return value |
| --- | --- | --- |
| \`executeQuery()\` | SELECT | \`ResultSet\` |
| \`executeUpdate()\` | INSERT, UPDATE, DELETE | Number of affected rows |
| \`execute()\` | General SQL execution | Boolean indicating whether the result is a \`ResultSet\` |

## 10. What is a JDBC Transaction?

A transaction is a group of database operations treated as one logical unit.

For example, imagine transferring ₹5,000 from Account A to Account B. Two operations are required:
1. Deduct ₹5,000 from Account A.
2. Add ₹5,000 to Account B.

What if the first operation succeeds but the second fails? The account balances become incorrect. Transactions solve this problem.

JDBC provides transaction management through \`Connection\`.

\`\`\`java
try {

    con.setAutoCommit(false);

    // Deduct amount from Account A
    PreparedStatement debit = con.prepareStatement(
        "UPDATE accounts SET balance = balance - ? WHERE id = ?"
    );

    debit.setBigDecimal(1, new BigDecimal("5000"));
    debit.setInt(2, 1);

    debit.executeUpdate();

    // Add amount to Account B
    PreparedStatement credit = con.prepareStatement(
        "UPDATE accounts SET balance = balance + ? WHERE id = ?"
    );

    credit.setBigDecimal(1, new BigDecimal("5000"));
    credit.setInt(2, 2);

    credit.executeUpdate();

    con.commit();

} catch (SQLException e) {

    con.rollback();

    e.printStackTrace();
}
\`\`\`

Let's understand the three important methods:

| Method | Meaning |
| --- | --- |
| \`setAutoCommit(false)\` | Disable automatic transaction commits |
| \`commit()\` | Save all transaction changes |
| \`rollback()\` | Undo uncommitted changes |

This follows the ACID transaction concept, which we'll explore further when studying databases and Spring transactions.

## 11. What is Connection Pooling?

Imagine your application receives 1,000 requests. If every request creates a new database connection and closes it afterward, repeatedly creating connections can become expensive.

Connection pooling solves this problem. Instead of creating a new connection every time, the application maintains a pool of reusable database connections.

**Without connection pooling:**
- \`Request 1 → New connection → Database\`
- \`Request 2 → New connection → Database\`
- \`Request 3 → New connection → Database\`

**With connection pooling:**

{{diagram:connection-pooling-flow}}

Spring Boot commonly uses **HikariCP** as its default JDBC connection pool when using the standard JDBC/JPA starters. We'll study HikariCP when we start Spring Boot database integration.

## 12. JDBC vs Hibernate vs JPA vs Spring Data JPA

You will encounter all these terms in upcoming modules. Let's understand their relationship.

| Technology | What it does |
| --- | --- |
| JDBC | Provides low-level database connectivity |
| Hibernate | ORM framework that maps Java objects to database tables |
| JPA | Standard specification for Java ORM |
| Spring Data JPA | Simplifies database access using repository interfaces |

Think of them like different levels of abstraction.

{{diagram:orm-abstraction-stack}}

The important idea: With JDBC, you write much of the SQL execution and result mapping yourself. With Spring Data JPA, you can often write:

\`\`\`java
public interface EmployeeRepository
        extends JpaRepository<Employee, Long> {
}
\`\`\`

And Spring Data JPA provides common database operations. We'll understand exactly how this works in the Hibernate and JPA modules.

## 13. Important Interview Questions

**Q1. What is JDBC?**
JDBC is a Java API used to connect Java applications with databases and execute SQL queries.

**Q2. What is a JDBC Driver?**
A database-specific software component that enables communication between Java and a database.

**Q3. Difference between \`Statement\` and \`PreparedStatement\`?**
\`Statement\` executes SQL directly, while \`PreparedStatement\` uses parameterized queries and helps prevent SQL injection.

**Q4. What is \`ResultSet\`?**
It represents the tabular results returned by a SELECT query.

**Q5. Difference between \`executeQuery()\` and \`executeUpdate()\`?**
\`executeQuery()\` returns a \`ResultSet\`. \`executeUpdate()\` returns the number of affected rows for INSERT, UPDATE, and DELETE.

**Q6. What is a transaction?**
A transaction groups database operations into one logical unit that can be committed or rolled back.

**Q7. What is connection pooling?**
It maintains reusable database connections to reduce the overhead of creating new connections repeatedly.

**Q8. Does Spring Data JPA use JDBC internally?**
Yes. A typical Spring Data JPA application uses a JPA provider such as Hibernate, which uses JDBC to communicate with the database.

## 14. Practical Exercises

Try these exercises before moving ahead.

### Exercise 1 – JDBC Basics
Explain the purpose of these five components:
1. \`DriverManager\`
2. \`Connection\`
3. \`Statement\`
4. \`PreparedStatement\`
5. \`ResultSet\`

### Exercise 2 – SQL Execution
Which JDBC method would you use for each operation?
1. SELECT
2. INSERT
3. UPDATE
4. DELETE

### Exercise 3 – PreparedStatement
Complete this code:

\`\`\`java
String sql =
    "SELECT * FROM employees WHERE id = ?";

PreparedStatement pstmt = con.prepareStatement(sql);

// Your code here to set employee ID as 10

ResultSet rs = pstmt.executeQuery();
\`\`\`

### Exercise 4 – Transactions
Suppose you transfer ₹2,000 from Account A to Account B. What should happen if money is deducted from Account A but the credit operation fails?

### Exercise 5 – Conceptual
Explain the difference between JDBC and Spring Data JPA in your own words.

## Topic 35 – Quick Revision

| Concept | Remember |
| --- | --- |
| JDBC | Java Database Connectivity |
| JDBC Driver | Connects Java to a specific database |
| \`DriverManager\` | Creates database connections |
| \`Connection\` | Represents an active database connection |
| \`Statement\` | Executes SQL |
| \`PreparedStatement\` | Executes parameterized SQL |
| \`ResultSet\` | Stores SELECT query results |
| \`executeQuery()\` | Used for SELECT |
| \`executeUpdate()\` | Used for INSERT, UPDATE, DELETE |
| \`commit()\` | Saves transaction changes |
| \`rollback()\` | Reverses uncommitted changes |
| Connection Pooling | Reuses database connections |`,
  });
})();
