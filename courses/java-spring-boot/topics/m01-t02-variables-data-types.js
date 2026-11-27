(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m01-t02", {
    title: "Topic 2 – Variables and Data Types in Java",
    summary:
      "This is one of the most important Java fundamentals. We'll go beyond basic definitions and understand how variables work, where they are stored, and how they are used in backend applications.",
    classHierarchy: {
      type: "hierarchy",
      title: "Numeric Wrapper Classes & Primitives Overview",
      subtitle: "Primitive types store raw values directly, while their numeric wrapper classes extend abstract class Number.",
      showPrimitiveLegend: true,
      tiers: [
        {
          nodes: [
            { name: "Object", kind: "class", sub: "java.lang", detail: "Root superclass of every Java reference type (String, BigDecimal, Employee, wrappers)." },
            { name: "Serializable", kind: "interface", sub: "java.io", detail: "Implemented by Number, String, and BigDecimal." }
          ]
        },
        {
          relation: "extends Object",
          nodes: [
            { name: "Number", kind: "abstract", sub: "java.lang", detail: "Abstract parent class for numeric wrapper classes and BigDecimal." },
            { name: "String", kind: "class", sub: "java.lang · final", detail: "Reference type for text values." }
          ]
        },
        {
          relation: "extends Number",
          nodes: [
            { name: "Byte / Short / Integer / Long", kind: "class", sub: "Wrappers for byte, short, int, long", detail: "Whole-number wrapper subclasses of Number." },
            { name: "Float / Double", kind: "class", sub: "Wrappers for float, double", detail: "Floating-point wrapper subclasses of Number." },
            { name: "BigDecimal", kind: "class", sub: "java.math", detail: "Exact decimal subclass of Number preferred for financial values." },
            { name: "byte, short, int, long, float, double, char, boolean", kind: "primitive", sub: "8 built-in primitives", detail: "Not classes — store simple values directly." }
          ]
        }
      ]
    },
    diagrams: {
      "data-categories": {
        type: "grid",
        title: "Java data types",
        cols: 2,
        items: [
          {
            kicker: "1. Primitive data types",
            title: "byte · short · int · long · float · double · char · boolean",
            sub: "Store simple values directly.",
            tone: "info"
          },
          {
            kicker: "2. Reference data types",
            title: "String · Arrays · Classes · Interfaces · Collections",
            sub: "Store references to objects (ArrayList, HashMap, etc.).",
            tone: "accent"
          }
        ]
      },
      "static-shared": {
        type: "flow",
        title: "Visual understanding — Static vs Instance variables",
        steps: [
          { kicker: "Employee class", title: "static company = \"Capgemini\"", tone: "accent" },
          {
            cols: 2,
            grid: [
              { kicker: "Object 1", title: "name = John", sub: "salary = 50000" },
              { kicker: "Object 2", title: "name = David", sub: "salary = 60000" }
            ]
          }
        ],
        caption: "Both objects share the same static company variable."
      }
    },
    markdown: `## 1. What is a variable?

A variable is a named storage location used to hold data in a program.

Think about an employee management application.

An employee might have:
- Employee ID: \`101\`
- Name: \`John\`
- Salary: \`50000\`
- Active status: \`true\`

In Java, we represent these values using variables.

\`\`\`java
public class Employee {

    public static void main(String[] args) {

        int employeeId = 101;
        String employeeName = "John";
        double salary = 50000.50;
        boolean isActive = true;

        System.out.println(employeeId);
        System.out.println(employeeName);
        System.out.println(salary);
        System.out.println(isActive);
    }
}
\`\`\`

Output:

\`\`\`text
101
John
50000.5
true
\`\`\`

### Understand the syntax

\`\`\`java
int employeeId = 101;
\`\`\`

| Part | Meaning |
| --- | --- |
| \`int\` | Data type |
| \`employeeId\` | Variable name |
| \`=\` | Assignment operator |
| \`101\` | Value |

The general syntax is:

\`\`\`java
dataType variableName = value;
\`\`\`

## 2. Types of data in Java

Java is a statically typed language.

This means you must declare a variable's type before using it, and that variable cannot be assigned an incompatible type.

For example:

\`\`\`java
int age = 25;       // Valid
age = 30;           // Valid
age = "John";       // Compilation error
\`\`\`

Java has two main categories of data types.

{{diagram:data-categories}}

## 3. Primitive data types

Java has exactly eight primitive data types.

| Data type | Size | Example | Use |
| --- | --- | --- | --- |
| \`byte\` | 8 bits | \`byte a = 10;\` | Small integers |
| \`short\` | 16 bits | \`short a = 1000;\` | Small integers |
| \`int\` | 32 bits | \`int age = 25;\` | Common integers |
| \`long\` | 64 bits | \`long id = 123456L;\` | Large integers |
| \`float\` | 32 bits | \`float x = 10.5f;\` | Decimal values |
| \`double\` | 64 bits | \`double x = 10.5;\` | More precise decimal values |
| \`char\` | 16 bits | \`char c = 'A';\` | Single UTF-16 code unit |
| \`boolean\` | JVM-dependent representation | \`boolean active = true;\` | True or false |

Important things to remember:
- \`int\` is the default choice for whole numbers.
- \`long\` uses the \`L\` suffix for long literals.
- \`float\` uses the \`f\` suffix.
- \`double\` is generally preferred over \`float\` for ordinary floating-point calculations.
- \`char\` uses single quotes.
- \`String\` uses double quotes.

Example:

\`\`\`java
int age = 25;
long accountNumber = 12345678901L;

float percentage = 85.5f;
double salary = 65000.75;

char grade = 'A';
boolean isEligible = true;
\`\`\`

### Important real-world point: Money

Suppose you are building a banking application.

Should you use \`float\` or \`double\` for account balances?

Generally, no. Floating-point numbers can introduce precision errors.

For financial calculations, Java commonly uses \`BigDecimal\`.

\`\`\`java
import java.math.BigDecimal;

public class Main {
    public static void main(String[] args) {

        BigDecimal amount1 = new BigDecimal("100.10");
        BigDecimal amount2 = new BigDecimal("200.20");

        BigDecimal total = amount1.add(amount2);

        System.out.println(total);
    }
}
\`\`\`

Output:

\`\`\`text
300.30
\`\`\`

Notice that we use strings to construct these decimal values to preserve their intended decimal representation. This will be useful when we work with financial values in backend applications.

## 4. Reference data types

Unlike primitive types, reference variables refer to objects.

Consider:

\`\`\`java
String employeeName = "John";
\`\`\`

Here:
- \`String\` is a class.
- \`employeeName\` is a reference variable.
- \`"John"\` is a String object.

Other examples:

\`\`\`java
int[] numbers = {10, 20, 30};

Employee employee = new Employee();

ArrayList<String> names = new ArrayList<>();
\`\`\`

We'll explore the difference between primitive and reference types in the next topic, including how they behave in memory.

## 5. Variable declaration, initialization and reassignment

These three terms are commonly asked in interviews.

- **Declaration:** Creating a variable by specifying its type and name.

\`\`\`java
int age;
\`\`\`

- **Initialization:** Assigning its first value.

\`\`\`java
age = 25;
\`\`\`

- **Reassignment:** Changing its existing value.

\`\`\`java
age = 30;
\`\`\`

You can also declare and initialize in one statement:

\`\`\`java
int age = 25;
\`\`\`

Complete example:

\`\`\`java
public class Main {

    public static void main(String[] args) {

        int age;        // Declaration

        age = 25;       // Initialization

        System.out.println(age);

        age = 30;       // Reassignment

        System.out.println(age);
    }
}
\`\`\`

Output:

\`\`\`text
25
30
\`\`\`

**Important:** Java does not allow you to use an uninitialized local variable.

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int age;

        System.out.println(age); // Compilation error
    }
}
\`\`\`

Why? Because Java requires local variables to be definitely assigned before they are read.

## 6. Local, Instance and Static variables

This is a very important concept because you'll encounter it frequently when working with Java classes, Spring services and controllers.

Java variables can be classified by where they are declared.

### A. Local variables

Declared inside a method, constructor or block.

\`\`\`java
class Employee {

    void display() {

        int salary = 50000;

        System.out.println(salary);
    }
}
\`\`\`

Characteristics:
- Accessible only within their declared scope.
- Must be initialized before use.
- Created when execution enters their scope.
- Their lifetime is limited to that execution scope.

### B. Instance variables

Declared inside a class but outside methods, constructors and blocks.

\`\`\`java
class Employee {

    String name;
    int salary;

    void display() {
        System.out.println(name);
        System.out.println(salary);
    }
}
\`\`\`

Characteristics:
- Each object gets its own instance variables.
- They receive default values if not explicitly initialized.
- They belong to individual objects.

Example:

\`\`\`java
class Employee {

    String name;
    int salary;
}

public class Main {

    public static void main(String[] args) {

        Employee emp1 = new Employee();
        Employee emp2 = new Employee();

        emp1.name = "John";
        emp1.salary = 50000;

        emp2.name = "David";
        emp2.salary = 60000;

        System.out.println(emp1.name);
        System.out.println(emp2.name);
    }
}
\`\`\`

Output:

\`\`\`text
John
David
\`\`\`

Both objects have separate copies of their instance variables.

### C. Static variables

Declared using the \`static\` keyword.

A static variable belongs to the class rather than individual objects.

\`\`\`java
class Employee {

    String name;

    static String company = "Capgemini";
}
\`\`\`

Example:

\`\`\`java
class Employee {

    String name;
    static String company = "Capgemini";
}

public class Main {

    public static void main(String[] args) {

        Employee emp1 = new Employee();
        Employee emp2 = new Employee();

        emp1.name = "John";
        emp2.name = "David";

        System.out.println(emp1.name);
        System.out.println(emp2.name);

        System.out.println(Employee.company);
    }
}
\`\`\`

Output:

\`\`\`text
John
David
Capgemini
\`\`\`

Both employees share the same class-level company variable.

### Compare all three

| Feature | Local | Instance | Static |
| --- | --- | --- | --- |
| Declared | Inside method/block | Inside class | Inside class with static |
| Belongs to | Scope execution | Object | Class |
| Default value | No | Yes | Yes |
| Object required | No | Yes | No |
| Lifetime | During scope execution | While object remains reachable | While class is loaded |

{{diagram:static-shared}}

### Spring Boot connection

Consider a Spring service:

\`\`\`java
@Service
public class EmployeeService {

    private int requestCount = 0;

    public void process() {

        int currentRequest = 1;

        requestCount++;

        System.out.println(currentRequest);
        System.out.println(requestCount);
    }
}
\`\`\`

Here:
- \`requestCount\` is an instance variable.
- \`currentRequest\` is a local variable.

Spring services are commonly singleton-scoped by default. That means one service instance is typically shared across multiple requests.

Consequently, mutable instance variables such as \`requestCount\` may be accessed concurrently. This can cause thread-safety problems.

**A useful backend rule:** avoid storing request-specific mutable data in singleton service instance fields. Prefer local variables for request-specific calculations.

## 7. Variable naming conventions

Java follows standard naming conventions.

| Type | Convention | Example |
| --- | --- | --- |
| Variable | camelCase | \`employeeName\` |
| Method | camelCase | \`getEmployee()\` |
| Class | PascalCase | \`EmployeeService\` |
| Constant | UPPER_SNAKE_CASE | \`MAX_RETRY_COUNT\` |
| Package | lowercase | \`com.company.employee\` |

Example:

\`\`\`java
class Employee {

    private static final int MAX_AGE = 60;

    private String employeeName;

    public void displayEmployee() {
        System.out.println(employeeName);
    }
}
\`\`\`

Good naming makes professional Java code much easier to maintain.

## 8. The final keyword

One additional concept closely related to variables is \`final\`.

The \`final\` keyword prevents reassignment of a variable.

\`\`\`java
public class Main {

    public static void main(String[] args) {

        final int MAX_USERS = 100;

        System.out.println(MAX_USERS);

        // MAX_USERS = 200; // Compilation error
    }
}
\`\`\`

**Important distinction:**

\`\`\`java
final Employee employee = new Employee();
\`\`\`

This prevents reassignment of the \`employee\` reference, but it does not automatically make the \`Employee\` object's fields immutable. For example, if \`Employee\` has a public \`name\` field, you can still change \`employee.name\`.

## Topic 2 – Summary

| Concept | Remember |
| --- | --- |
| Variable | Named storage/reference |
| Primitive | One of eight built-in types |
| Reference | Refers to an object |
| Declaration | Define variable name and type |
| Initialization | Give its first value |
| Reassignment | Change existing value |
| Local | Method/block scoped |
| Instance | Object-specific |
| Static | Class-level shared variable |
| Final | Prevents reassignment |

## Topic 2 – Practical coding exercise

Let's test whether you can apply these concepts without looking at the examples.

### Exercise 1: Employee information

Create a Java class that stores:
- Employee ID
- Employee name
- Salary
- Active status
- Company name (shared by all employees)

Create two employee objects and print their information.

Requirements:
- Use appropriate data types.
- Make company name a static variable.
- Make employee ID and salary instance variables.
- Create a local variable inside a method.
- Use \`final\` for a constant representing the maximum number of employees.

### Exercise 2: Predict the output

What will this program print?

\`\`\`java
public class Main {

    static int count = 10;

    public static void main(String[] args) {

        int count = 20;

        System.out.println(count);
        System.out.println(Main.count);

        count = 30;

        System.out.println(count);
    }
}
\`\`\`

### Exercise 3: Find the error

What's wrong with this code?

\`\`\`java
public class Main {

    public static void main(String[] args) {

        int age = 25;

        String name = "John";

        age = name;

        System.out.println(age);
    }
}
\`\`\`

Explain why it happens and how you would correct it.`,
    quiz: {
      title: "Topic 2 quiz",
      questions: [
        {
          prompt: "Which data type should generally be used for precise financial decimal calculations?",
          options: ["float", "double", "BigDecimal", "int"],
          correct: 2,
          explanation: "BigDecimal avoids floating-point binary precision errors for money."
        },
        {
          prompt: "Which variable is shared between all objects of a class?",
          options: ["Local", "Instance", "Static", "Final"],
          correct: 2,
          explanation: "A static variable belongs to the class and is shared across all instances."
        },
        {
          prompt: "What happens when a local variable is declared but not initialized?",
          options: [
            "It gets zero",
            "It gets null",
            "It gets a default value",
            "It cannot be read until assigned"
          ],
          correct: 3,
          explanation: "Java requires local variables to be definitely assigned before they are read."
        },
        {
          prompt: "What does final prevent for a variable?",
          options: ["Reading its value", "Reassignment", "Printing its value", "Creating an object"],
          correct: 1,
          explanation: "final prevents reassigning the variable after initialization."
        },
        {
          prompt: "A Spring singleton service receives multiple requests. Where should request-specific temporary data normally be stored?",
          options: ["Mutable static field", "Shared instance field", "Local variable", "Class constant"],
          correct: 2,
          explanation: "Local variables are scoped per method call/thread, avoiding concurrency bugs in singleton services."
        }
      ]
    }
  });
})();
