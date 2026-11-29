(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m04-t39", {
    title: "Topic 39 – JDBC Advanced Concepts",
    summary:
      "DAO (Data Access Object) pattern, separating SQL from business logic, DataSource vs DriverManager, and Connection Pooling architecture with HikariCP.",
    classHierarchy: {
      type: "hierarchy",
      title: "JDBC Connection Acquisition & DAO Architecture",
      subtitle:
        "DataSource and CommonDataSource are standard interfaces in javax.sql; HikariDataSource is a pooled implementation class; DriverManager is a static utility class in java.sql.",
      tiers: [
        {
          nodes: [
            {
              name: "CommonDataSource",
              kind: "interface",
              sub: "javax.sql",
              detail: "Parent interface defining shared data source logging and timeout configuration.",
            },
            {
              name: "DriverManager",
              kind: "class",
              sub: "java.sql (standalone utility)",
              detail: "Creates connections directly on demand; does not provide connection pooling itself.",
            },
          ],
        },
        {
          relation: "extends CommonDataSource",
          nodes: [
            {
              name: "DataSource",
              kind: "interface",
              sub: "Connection getConnection()",
              detail: "Standard abstraction separating connection acquisition from business/DAO code.",
            },
          ],
        },
        {
          relation: "implements DataSource",
          nodes: [
            {
              name: "HikariDataSource",
              kind: "class",
              sub: "HikariCP Connection Pool",
              detail: "Default production-grade connection pool in Spring Boot reusing pooled PostgreSQL connections.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "dao-architecture": {
        type: "flow",
        title: "DAO Architecture",
        steps: [
          { kicker: "Entry Point", title: "Main / Controller", sub: "Receives the request", tone: "info" },
          { kicker: "Business Logic", title: "Service Layer", sub: "Contains business logic" },
          { kicker: "Persistence", title: "DAO Layer", sub: "Contains JDBC and SQL operations", tone: "accent" },
          { kicker: "Storage", title: "PostgreSQL Database", tone: "success" },
        ],
      },
      "hikari-pooling": {
        type: "flow",
        title: "How Connection Pooling Works (HikariCP)",
        steps: [
          { kicker: "Caller", title: "Java Application", sub: "Requests database connections", tone: "info" },
          {
            kicker: "Connection Pool (HikariCP)",
            title: "Conn 1 · Conn 2 · Conn 3 · Conn 4 · Conn 5 · Conn 6",
            sub: "Connections are reused when returned to the pool",
            tone: "accent",
          },
          { kicker: "Database", title: "PostgreSQL Database", tone: "success" },
        ],
      },
    },
    markdown: `In the previous topic, we learned the fundamentals of JDBC and how Java communicates with PostgreSQL using SQL queries.

Now we'll go one step further and learn how JDBC is used in real-world applications. We'll cover:
1. DAO (Data Access Object) pattern
2. \`DataSource\` vs \`DriverManager\`
3. Connection Pooling and HikariCP
4. JDBC Batch Processing
5. Transaction Management
6. Retrieving Generated Keys
7. Mapping database records to Java objects

## 1. DAO – Data Access Object Pattern

### What is DAO?

DAO stands for **Data Access Object**. It is a design pattern that separates database-related code from business logic.

Imagine an Employee Management application. You want to retrieve an employee from the database. Without DAO, your service class might contain:
- SQL queries
- Database connection logic
- \`ResultSet\` processing
- Business logic

This makes the code difficult to maintain. Instead, we create separate layers.

{{diagram:dao-architecture}}

### Let's implement it

Suppose we have an Employee table:

\`\`\`sql
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    salary NUMERIC(10, 2)
);
\`\`\`

**Step 1: Create an \`Employee\` class**

\`\`\`java
public class Employee {

    private int id;
    private String name;
    private double salary;

    public Employee(int id, String name, double salary) {
        this.id = id;
        this.name = name;
        this.salary = salary;
    }

    public int getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public double getSalary() {
        return salary;
    }
}
\`\`\`

**Step 2: Create \`EmployeeDAO\`**

\`\`\`java
import java.sql.*;

public class EmployeeDAO {

    private Connection connection;

    public EmployeeDAO(Connection connection) {
        this.connection = connection;
    }

    public Employee findById(int id) throws SQLException {

        String sql = "SELECT * FROM employees WHERE id = ?";

        try (PreparedStatement ps =
                 connection.prepareStatement(sql)) {

            ps.setInt(1, id);

            try (ResultSet rs = ps.executeQuery()) {

                if (rs.next()) {
                    return new Employee(
                        rs.getInt("id"),
                        rs.getString("name"),
                        rs.getDouble("salary")
                    );
                }
            }
        }

        return null;
    }
}
\`\`\`

**Step 3: Use DAO from your main application**

\`\`\`java
Connection connection =
    DriverManager.getConnection(
        "jdbc:postgresql://localhost:5432/company",
        "postgres",
        "password"
    );

EmployeeDAO dao = new EmployeeDAO(connection);

Employee employee = dao.findById(1);

if (employee != null) {
    System.out.println(employee.getName());
}
\`\`\`

The important point is that the main application doesn't need to know how SQL queries work. It simply calls:

\`\`\`java
dao.findById(1);
\`\`\`

> **Real-world Spring Boot connection:** Later, you'll see a similar structure using \`@Repository\` and \`@Service\`. Spring Data JPA can even generate many database operations for you.

## 2. DataSource vs DriverManager

Both are related to obtaining database connections, but they are used differently.

### DriverManager

We have already used this:

\`\`\`java
Connection con = DriverManager.getConnection(
    url,
    username,
    password
);
\`\`\`

Every time we call it, we request a database connection. For small standalone programs, this is perfectly fine. However, imagine a real application receiving 1,000 requests. Creating a new database connection for every request can be expensive.

### DataSource

\`DataSource\` is an interface that provides database connections.

\`\`\`java
DataSource dataSource;

Connection con = dataSource.getConnection();
\`\`\`

It separates connection acquisition from the code that uses the connection. A \`DataSource\` can be backed by a connection pool, which makes it particularly useful in production applications.

| \`DriverManager\` | \`DataSource\` |
| --- | --- |
| Directly obtains connections | Provides a connection acquisition abstraction |
| Simple standalone usage | Suitable for application environments |
| Doesn't provide connection pooling itself | Can be backed by a connection pool |
| Connections are generally created on demand | Can reuse pooled connections |

> **Remember:** \`DataSource\` itself is not necessarily a connection pool. It can use one.

## 3. Connection Pooling – HikariCP

This is an important real-world concept.

### What is connection pooling?

Imagine you visit a restaurant.

Without a connection pool:
- Every customer needs a newly built table.
- After the customer leaves, the table is destroyed.
- The next customer needs another table.

This is inefficient.

With a connection pool:
- The restaurant has 10 tables ready.
- Customers use an available table.
- When they finish, the table becomes available again.

Database connections work similarly.

{{diagram:hikari-pooling}}

### What is HikariCP?

*(In the shared conversation, Topic 39 stopped at this heading before continuing straight into Topic 40 – Introduction to ORM, Hibernate and JPA.)*`,
  });
})();
