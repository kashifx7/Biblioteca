(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m06-t54", {
    title: "Topic 54 – Introduction to Spring Framework",
    summary:
      "What Spring Framework is, why it was introduced over traditional Java EE / tightly coupled classes, IoC & Dependency Injection overview, Core Spring Modules (Core Container, AOP, Data Access, Web MVC, Test), and Spring Framework vs Spring Boot.",
    classHierarchy: {
      type: "hierarchy",
      title: "Spring IoC Container & Layered Application Types",
      subtitle:
        "BeanFactory and ApplicationContext are Spring Core Container interfaces; @RestController, @Service, and @Repository mark layered application classes/interfaces managed as Spring Beans.",
      tiers: [
        {
          nodes: [
            {
              name: "BeanFactory",
              kind: "interface",
              sub: "org.springframework.beans.factory",
              detail: "Root IoC container interface providing basic bean instantiation and dependency wiring.",
            },
            {
              name: "@RestController / @RequestMapping",
              kind: "interface",
              sub: "Spring Web / MVC",
              detail: "Annotations marking web controller classes and HTTP endpoint mappings (/employees).",
            },
          ],
        },
        {
          relation: "extends BeanFactory / managed by IoC Container",
          nodes: [
            {
              name: "ApplicationContext",
              kind: "interface",
              sub: "org.springframework.context",
              detail: "Central Spring IoC container extending BeanFactory with AOP, event publication, and annotation config.",
            },
            {
              name: "EmployeeController",
              kind: "class",
              sub: "@RestController",
              detail: "Receives HTTP requests and delegates to EmployeeService injected by Spring.",
            },
            {
              name: "EmployeeService",
              kind: "class",
              sub: "@Service",
              detail: "Contains business logic and receives EmployeeRepository through Dependency Injection.",
            },
            {
              name: "EmployeeRepository",
              kind: "class",
              sub: "Data Access / JPA Layer",
              detail: "Handles database operations against PostgreSQL.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "spring-modules-grid": {
        type: "grid",
        title: "Core Spring Framework Modules",
        cols: 3,
        items: [
          {
            kicker: "Core Container",
            title: "IoC, DI & ApplicationContext",
            sub: "Creates and manages application beans",
            tone: "accent",
          },
          {
            kicker: "Spring AOP",
            title: "Aspect-Oriented Programming",
            sub: "Logging, security, transactions",
            tone: "info",
          },
          {
            kicker: "Spring Data Access",
            title: "JDBC, ORM & Transactions",
            sub: "Database integration & exception translation",
            tone: "success",
          },
          {
            kicker: "Spring Web / MVC",
            title: "REST APIs & Web Apps",
            sub: "@RestController, @RequestMapping",
            tone: "info",
          },
          {
            kicker: "Spring Test",
            title: "Testing Support",
            sub: "Controllers, services & repositories",
            tone: "success",
          },
        ],
      },
      "spring-vs-boot-grid": {
        type: "grid",
        title: "Spring Framework vs Spring Boot",
        cols: 2,
        items: [
          {
            kicker: "Spring Framework",
            title: "Building Materials & Tools",
            sub: "Core DI, AOP, Data & MVC foundation · Manual setup & configuration",
            tone: "info",
          },
          {
            kicker: "Spring Boot",
            title: "Ready-to-Use Construction Setup",
            sub: "Built on top of Spring · Auto-configuration, starters & embedded server",
            tone: "accent",
          },
        ],
      },
      "spring-layered-architecture": {
        type: "flow",
        title: "Real-World Spring Application Layers",
        steps: [
          { kicker: "API Layer", title: "Controller Layer", sub: "Receives HTTP requests (e.g. POST /employees)", tone: "info" },
          { kicker: "Business Layer", title: "Service Layer", sub: "Contains business logic", tone: "accent" },
          { kicker: "Data Layer", title: "Repository Layer", sub: "Handles database operations" },
          { kicker: "Storage", title: "PostgreSQL Database", sub: "Stores employee records", tone: "success" },
        ],
      },
    },
    markdown: `## 1. What is the Spring Framework?

**Spring is a Java framework that makes developing enterprise-level Java applications easier.**

It provides ready-made solutions for common programming problems, such as:
- Managing objects.
- Managing dependencies between classes.
- Connecting applications to databases.
- Handling transactions.
- Developing REST APIs and web applications.
- Managing security.
- Handling repetitive application-level tasks.

Instead of writing everything manually, Spring provides infrastructure to handle much of this work.

### Real-world analogy

Imagine you're managing a restaurant.

Without Spring:
- You hire every employee yourself.
- Assign everyone their responsibilities.
- Manage their schedules.
- Arrange their equipment.
- Coordinate everything manually.

With Spring: You have a manager who handles employee management, assignments, and coordination. You simply focus on preparing and delivering good food.

Similarly, Spring manages many technical responsibilities, allowing developers to focus on business logic.

---

## 2. Why was Spring introduced?

Before Spring became popular, developers commonly used technologies such as Java EE and Enterprise JavaBeans (EJB). Developing enterprise applications could involve:
1. Writing a lot of configuration code.
2. Managing object creation manually.
3. Handling complicated dependencies.
4. Writing repetitive infrastructure code.
5. Dealing with tightly coupled classes.

Let's understand this with an example.

### Without Spring – Traditional Java

Suppose you're developing an Employee Management application. You have two classes:

**EmployeeRepository.java**

\`\`\`java
public class EmployeeRepository {

    public void saveEmployee() {
        System.out.println("Employee saved to database");
    }
}
\`\`\`

**EmployeeService.java**

\`\`\`java
public class EmployeeService {

    private EmployeeRepository repository =
            new EmployeeRepository();

    public void addEmployee() {
        repository.saveEmployee();
    }
}
\`\`\`

**Main.java**

\`\`\`java
public class Main {

    public static void main(String[] args) {

        EmployeeService service =
                new EmployeeService();

        service.addEmployee();
    }
}
\`\`\`

Output:

\`\`\`text
Employee saved to database
\`\`\`

This code works perfectly. But there is a problem. Look at this line:

\`\`\`java
private EmployeeRepository repository =
        new EmployeeRepository();
\`\`\`

Here, \`EmployeeService\` is responsible for creating its own dependency.

What happens if tomorrow we want to replace \`EmployeeRepository\` with another implementation? We may need to modify the \`EmployeeService\` class. This creates **tight coupling**.

Spring helps solve this problem through a concept called **Dependency Injection (DI)**. We'll study it in detail in upcoming topics.

---

## 3. What does Spring actually do?

Spring provides several important features.

| Feature | Purpose |
| --- | --- |
| IoC (Inversion of Control) | Transfers object management to Spring |
| DI (Dependency Injection) | Provides required dependencies automatically |
| Bean Management | Creates and manages application objects |
| AOP | Separates common concerns such as logging |
| Transaction Management | Manages database transactions |
| Spring MVC | Helps develop web applications and REST APIs |
| Integration | Integrates with databases and other technologies |

Don't worry if some terms are unfamiliar. We'll cover them individually.

---

## 4. Important Spring Framework Modules

Spring is not just one library. It is a collection of modules. Think of Spring as a toolbox containing different tools for different responsibilities.

{{diagram:spring-modules-grid}}

Let's understand the important modules.

### A. Core Container

This is the foundation of Spring. It provides:
- IoC Container.
- Dependency Injection.
- Bean management.
- \`ApplicationContext\`.

For example, Spring can create an \`EmployeeService\` object and automatically provide its required \`EmployeeRepository\`.

### B. Spring AOP

AOP stands for Aspect-Oriented Programming. It helps separate common functionalities from business logic.

Examples:
- Logging.
- Security checks.
- Transaction handling.
- Performance monitoring.

We'll cover this in Topic 67.

### C. Spring Data Access

Helps applications interact with databases.

Examples:
- JDBC integration.
- Transaction management.
- ORM integration.
- Database exception handling.

This becomes particularly useful when working with PostgreSQL and Spring Boot.

### D. Spring Web / Spring MVC

Used to develop web applications and REST APIs.

For example:

\`\`\`text
GET    /employees
POST   /employees
PUT    /employees/1
DELETE /employees/1
\`\`\`

In Spring Boot, you'll frequently work with annotations such as:

\`\`\`java
@RestController
@RequestMapping("/employees")
public class EmployeeController {
}
\`\`\`

### E. Spring Test

Provides support for testing Spring applications.

For example, testing:
- Controllers.
- Services.
- Repositories.
- Application configurations.

---

## 5. Spring Framework vs Spring Boot

This is a very common interview question. You might wonder: *If Spring already exists, why was Spring Boot introduced?*

Spring Framework provides the foundation, but configuring a complete Spring application traditionally required considerable setup. Spring Boot simplifies that process.

Think of it this way:
- **Spring Framework** = Building materials and tools.
- **Spring Boot** = A ready-to-use construction setup that arranges much of the infrastructure for you.

{{diagram:spring-vs-boot-grid}}

| Spring Framework | Spring Boot |
| --- | --- |
| Provides core application functionality | Simplifies Spring application development |
| More manual configuration may be required | Auto-configuration |
| Dependencies often configured manually | Starter dependencies |
| Server configuration may require additional setup | Embedded servers supported |
| More setup for a new application | Faster application setup |

> **Important:** Spring Boot does not replace Spring Framework. Spring Boot is built on top of the Spring ecosystem.

---

## 6. How is Spring used in real-world applications?

Let's take your Employee Management REST API as an example. Imagine a user sends this request:

\`\`\`http
POST /employees
\`\`\`

Your application needs to:
1. Receive the HTTP request.
2. Process employee information.
3. Validate the information.
4. Save employee information in PostgreSQL.
5. Return an appropriate response.

A typical Spring Boot application separates these responsibilities:

{{diagram:spring-layered-architecture}}

Spring helps manage the objects and their dependencies across these layers. We'll implement this architecture when we reach the practical Spring Boot application portion of your roadmap.

---

## 7. Important interview questions

**Q1. What is the Spring Framework?**
Spring is an open-source Java framework used to develop enterprise applications. It provides features such as Dependency Injection, IoC, transaction management, and web application development.

**Q2. Why do we use Spring?**
To reduce boilerplate code, manage dependencies, reduce tight coupling, and simplify enterprise application development.

**Q3. What is IoC?**
IoC stands for Inversion of Control. It means transferring the responsibility of creating and managing objects from the application code to a framework or container.

**Q4. What is Dependency Injection?**
Dependency Injection is a technique where an object receives its required dependencies from an external source instead of creating them itself.

**Q5. Is Spring Boot a replacement for Spring Framework?**
No. Spring Boot builds on top of Spring Framework and simplifies configuration, dependency management, and application setup.

**Q6. What is the Spring IoC Container?**
It is the central component responsible for creating, configuring, and managing Spring objects called beans.

---

## 8. Practical exercises

Try answering these questions before moving to the next topic.

### Exercise 1 – Conceptual
What is the main problem with this code?

\`\`\`java
public class EmployeeService {

    private EmployeeRepository repository =
            new EmployeeRepository();

}
\`\`\`

Why might this become difficult to maintain in a large application?

### Exercise 2 – Understanding
Differentiate between:
1. Spring Framework
2. Spring Boot

Give at least two differences.

### Exercise 3 – Real-world application
Suppose you're building an Employee Management REST API. Which Spring component/module would you use for:
- **a.** Managing object creation and dependencies?
- **b.** Handling HTTP requests?
- **c.** Managing database transactions?
- **d.** Handling common logging functionality?

---

## 9. Quick revision summary

| Concept | Remember |
| --- | --- |
| Spring Framework | Java framework for enterprise applications |
| IoC | Spring controls object creation and management |
| DI | Spring provides required dependencies |
| Core Container | Foundation of Spring |
| Spring AOP | Separates cross-cutting concerns |
| Spring Data Access | Database integration |
| Spring MVC | Web application development |
| Spring Boot | Simplifies Spring application setup |

> **Most important takeaway:** Spring reduces the responsibility of managing application infrastructure manually, allowing developers to focus more on business logic.`,
  });
})();
