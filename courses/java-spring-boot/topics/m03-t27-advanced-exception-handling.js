(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t27", {
    title: "Topic 27 – Exception Handling in Java (Advanced Concepts)",
    summary:
      "Exception hierarchy (Throwable, Error, Checked vs Unchecked), try-catch, multiple catch blocks, finally, throw vs throws, try-with-resources (AutoCloseable), custom exceptions, and Spring Boot @RestControllerAdvice flow.",
    classHierarchy: {
      type: "hierarchy",
      title: "Java Exception Hierarchy & AutoCloseable",
      subtitle: "Throwable, Error, Exception, and RuntimeException are classes; Serializable and AutoCloseable are interfaces.",
      tiers: [
        {
          nodes: [
            { name: "Object", kind: "class", sub: "Root class (java.lang)", detail: "Root superclass of Throwable." },
            { name: "Serializable", kind: "interface", sub: "java.io", detail: "Implemented by Throwable." },
            { name: "AutoCloseable", kind: "interface", sub: "void close()", detail: "Implemented by resources (FileReader, Connection, PreparedStatement, ResultSet) for try-with-resources." }
          ]
        },
        {
          relation: "extends Object · implements Serializable",
          nodes: [
            { name: "Throwable", kind: "class", sub: "Parent of Error and Exception", detail: "Base class of all errors and exceptions that can be thrown in Java." }
          ]
        },
        {
          relation: "extends Throwable",
          nodes: [
            { name: "Error", kind: "class", sub: "Serious system/JVM problems", detail: "OutOfMemoryError, StackOverflowError, VirtualMachineError — applications are not normally expected to recover from these." },
            { name: "Exception", kind: "class", sub: "Conditions applications may handle", detail: "Parent of Checked Exceptions (IOException, SQLException, ClassNotFoundException) and RuntimeException." }
          ]
        },
        {
          relation: "extends Exception / RuntimeException",
          nodes: [
            { name: "IOException / SQLException / ClassNotFoundException", kind: "class", sub: "Checked Exceptions", detail: "Compiler forces you to handle (try-catch) or declare (throws)." },
            { name: "RuntimeException", kind: "class", sub: "Unchecked Exceptions", detail: "NullPointerException, ArithmeticException, IndexOutOfBoundsException, IllegalArgumentException — and custom EmployeeNotFoundException." }
          ]
        }
      ]
    },
    diagrams: {
      "exception-hierarchy": {
        type: "flow",
        title: "Java Exception Hierarchy",
        steps: [
          { title: "Object", sub: "Root class" },
          { title: "Throwable", sub: "Parent of Error and Exception", tone: "info" },
          {
            cols: 2,
            grid: [
              {
                kicker: "Error",
                title: "Serious system/JVM problems",
                sub: "OutOfMemoryError · StackOverflowError · VirtualMachineError",
                tone: "warn"
              },
              {
                kicker: "Exception",
                title: "Conditions applications may handle",
                sub: "RuntimeException (NPE, Arithmetic, IndexOutOfBounds) · Checked (IOException, SQLException, ClassNotFoundException)",
                tone: "accent"
              }
            ]
          }
        ]
      },
      "spring-exception-flow": {
        type: "flow",
        title: "Spring Boot Exception Handling Flow",
        steps: [
          { kicker: "Client", title: "GET /employees/101", tone: "info" },
          { kicker: "Controller", title: "Calls EmployeeService" },
          { kicker: "Service", title: "Employee not found" },
          { kicker: "Custom Exception", title: "EmployeeNotFoundException", tone: "warn" },
          { kicker: "Global Exception Handler", title: "@RestControllerAdvice", tone: "accent" },
          { kicker: "HTTP 404 Not Found", title: "Employee not found with ID: 101", tone: "success" }
        ]
      }
    },
    markdown: `Exception Handling is one of the most important concepts in Java backend development.

Imagine you're building an Employee Management application. A user tries to find an employee with ID \`101\`, but that employee doesn't exist in the database. What should happen?
- Should the entire application crash?
- Should Java display a confusing error?
- Or should the application return a meaningful message like **"Employee not found"**?

This is exactly why we need Exception Handling.

## 1. What is an Exception?

An Exception is an unexpected event that occurs during program execution and interrupts the normal flow of the program.

\`\`\`java
public class Main {

    public static void main(String[] args) {

        int a = 10;
        int b = 0;

        int result = a / b;

        System.out.println(result);
    }
}
\`\`\`

Output:

\`\`\`text
Exception in thread "main"
java.lang.ArithmeticException: / by zero
\`\`\`

Why? Because dividing an integer by zero is not allowed in Java. The program terminates before reaching the remaining statements.

### Real-world analogy

Your normal journey:

\`\`\`text
Start → Drive → Reach destination
\`\`\`

But suddenly, your car breaks down. Exception Handling is like having a backup plan:

\`\`\`text
Start → Drive → Problem occurs
                  ↓
             Handle problem
                  ↓
             Continue safely
\`\`\`

## 2. Understanding the Exception Hierarchy

{{diagram:exception-hierarchy}}

### Three main categories

| Category | Meaning | Example |
| --- | --- | --- |
| Checked Exception | Compiler checks that it is handled or declared | \`IOException\` |
| Unchecked Exception | Compiler doesn't force handling | \`NullPointerException\` |
| Error | Serious JVM/system problem | \`OutOfMemoryError\` |

## 3. Checked vs Unchecked Exceptions

This is one of the most frequently asked Java interview questions.

### A. Checked Exceptions

Checked Exceptions are checked by the compiler at compile time.

\`\`\`java
import java.io.FileReader;

public class Main {

    public static void main(String[] args) {

        FileReader reader =
            new FileReader("data.txt");

    }
}
\`\`\`

Java gives a compilation error because \`FileReader\` can throw \`FileNotFoundException\`. You must handle it or declare it:

\`\`\`java
import java.io.FileReader;
import java.io.IOException;

public class Main {

    public static void main(String[] args) {

        try {
            FileReader reader =
                new FileReader("data.txt");

        } catch (IOException e) {
            System.out.println("File not found");
        }
    }
}
\`\`\`

### B. Unchecked Exceptions

Unchecked Exceptions are not checked by the compiler.

\`\`\`java
public class Main {

    public static void main(String[] args) {

        String name = null;

        System.out.println(name.length());
    }
}
\`\`\`

Output:

\`\`\`text
NullPointerException
\`\`\`

### Comparison

| Checked | Unchecked |
| --- | --- |
| Checked at compile time | Not checked at compile time |
| Must catch or declare | No compulsory handling |
| \`IOException\` | \`NullPointerException\` |
| \`SQLException\` | \`ArithmeticException\` |
| \`ClassNotFoundException\` | \`ArrayIndexOutOfBoundsException\` |

**Remember:** Checked does not mean Java guarantees that the exception will occur. It means the compiler requires you to account for it.

## 4. try-catch – Handling Exceptions

\`\`\`java
try {

    // Code that may cause an exception

} catch (ExceptionType e) {

    // Code to handle the exception

}
\`\`\`

Example:

\`\`\`java
public class Main {

    public static void main(String[] args) {

        try {

            int result = 10 / 0;

            System.out.println(result);

        } catch (ArithmeticException e) {

            System.out.println("Cannot divide by zero");

        }

        System.out.println("Program continues");
    }
}
\`\`\`

Output:

\`\`\`text
Cannot divide by zero
Program continues
\`\`\`

### How does it work?
1. Java enters the \`try\` block.
2. It encounters \`10 / 0\`.
3. An \`ArithmeticException\` occurs.
4. Java skips the remaining statements in the \`try\` block.
5. Java searches for a matching \`catch\` block.
6. The exception is handled.
7. Execution continues after the \`try-catch\` structure.

## 5. Multiple catch Blocks

\`\`\`java
public class Main {

    public static void main(String[] args) {

        try {

            int[] numbers = {10, 20, 30};

            System.out.println(numbers[5]);

            int result = 10 / 0;

        } catch (ArrayIndexOutOfBoundsException e) {

            System.out.println("Invalid array index");

        } catch (ArithmeticException e) {

            System.out.println("Cannot divide by zero");

        } catch (Exception e) {

            System.out.println("Something went wrong");
        }
    }
}
\`\`\`

Output:

\`\`\`text
Invalid array index
\`\`\`

### Important rule

Always place specific exceptions before general exceptions.

Correct:

\`\`\`java
catch (ArithmeticException e) {

} catch (Exception e) {

}
\`\`\`

Incorrect (causes a compilation error because the general \`catch\` already handles the more specific exception):

\`\`\`java
catch (Exception e) {

} catch (ArithmeticException e) {

}
\`\`\`

## 6. finally – Always Execute Cleanup Code

Use \`finally\` to execute code regardless of whether an exception occurs.

\`\`\`java
public class Main {

    public static void main(String[] args) {

        try {

            int result = 10 / 0;

        } catch (ArithmeticException e) {

            System.out.println("Exception handled");

        } finally {

            System.out.println("Finally block executed");
        }
    }
}
\`\`\`

Output:

\`\`\`text
Exception handled
Finally block executed
\`\`\`

Even if no exception occurs:

\`\`\`java
try {

    System.out.println("Inside try");

} catch (Exception e) {

    System.out.println("Exception occurred");

} finally {

    System.out.println("Finally executed");

}
\`\`\`

Output:

\`\`\`text
Inside try
Finally executed
\`\`\`

### Real-world example

Traditionally, closing a file required \`finally\`:

\`\`\`java
FileReader reader = null;

try {

    reader = new FileReader("data.txt");

} catch (IOException e) {

    System.out.println("Error reading file");

} finally {

    try {
        if (reader != null) {
            reader.close();
        }
    } catch (IOException e) {
        System.out.println("Error closing file");
    }
}
\`\`\`

However, modern Java provides a better approach called **try-with-resources**.

## 7. throw – Manually Throw an Exception

Sometimes you want to throw an exception based on your business logic (e.g., an employee's salary cannot be negative).

\`\`\`java
public class Main {

    public static void main(String[] args) {

        int salary = -5000;

        if (salary < 0) {

            throw new IllegalArgumentException(
                "Salary cannot be negative"
            );

        }

        System.out.println("Salary accepted");
    }
}
\`\`\`

Output:

\`\`\`text
Exception in thread "main"
java.lang.IllegalArgumentException:
Salary cannot be negative
\`\`\`

- \`throw\` manually triggers an exception.
- \`new\` creates the exception object.
- \`IllegalArgumentException\` is the exception type.
- The String is the error message.

Real-world examples: employee ID is invalid, salary is negative, email address is missing, account balance is insufficient, or requested employee doesn't exist.

## 8. throws – Declare an Exception

Instead of handling an exception inside a method, you can declare that the method may throw it.

\`\`\`java
import java.io.FileReader;
import java.io.IOException;

public class Main {

    public static void readFile() throws IOException {

        FileReader reader =
            new FileReader("data.txt");

    }

    public static void main(String[] args) {

        try {

            readFile();

        } catch (IOException e) {

            System.out.println("Unable to read file");

        }
    }
}
\`\`\`

### Difference between \`throw\` and \`throws\`

| \`throw\` | \`throws\` |
| --- | --- |
| Used to manually throw an exception | Declares possible exceptions |
| Used inside a method or block | Used in method signature |
| Followed by an exception object | Followed by exception class names |
| \`throw new IOException()\` | \`throws IOException\` |

## 9. try-with-resources – Automatic Resource Management

Introduced in Java 7, \`try-with-resources\` automatically closes resources when execution leaves the \`try\` block.

\`\`\`java
import java.io.FileReader;
import java.io.IOException;

public class Main {

    public static void main(String[] args) {

        try (FileReader reader =
                 new FileReader("data.txt")) {

            System.out.println("File opened");

        } catch (IOException e) {

            System.out.println("File error");

        }
    }
}
\`\`\`

Objects implementing \`AutoCloseable\` can use this, including \`FileReader\`, \`BufferedReader\`, database \`Connection\`, \`PreparedStatement\`, and \`ResultSet\`. In JDBC/Spring applications, try-with-resources helps avoid resource leaks.

## 10. Custom Exceptions – Create Your Own Exception

### Step 1 – Create a custom exception

\`\`\`java
public class EmployeeNotFoundException
        extends RuntimeException {

    public EmployeeNotFoundException(String message) {

        super(message);

    }
}
\`\`\`

Inheriting from \`RuntimeException\` makes our custom exception an unchecked exception, and \`super(message)\` passes the message to the parent constructor.

### Step 2 – Throw the custom exception

\`\`\`java
public class EmployeeService {

    public void getEmployee(Long id) {

        if (id == 101) {

            throw new EmployeeNotFoundException(
                "Employee not found with ID: " + id
            );

        }
    }
}
\`\`\`

### Step 3 – Handle the exception

\`\`\`java
public class Main {

    public static void main(String[] args) {

        EmployeeService service =
            new EmployeeService();

        try {

            service.getEmployee(101L);

        } catch (EmployeeNotFoundException e) {

            System.out.println(e.getMessage());

        }
    }
}
\`\`\`

Output:

\`\`\`text
Employee not found with ID: 101
\`\`\`

### Why create custom exceptions?

| Custom Exception | Meaning |
| --- | --- |
| \`EmployeeNotFoundException\` | Employee doesn't exist |
| \`InvalidSalaryException\` | Salary is invalid |
| \`DuplicateEmailException\` | Email already exists |
| \`InsufficientBalanceException\` | Not enough balance |

## 11. Exception Handling in Spring Boot

A client sends:

\`\`\`http
GET /employees/101
\`\`\`

If the employee doesn't exist, your service throws:

\`\`\`java
throw new EmployeeNotFoundException(
    "Employee not found with ID: " + id
);
\`\`\`

Spring Boot converts that exception into a proper HTTP response using \`@ExceptionHandler\`, \`@ControllerAdvice\`, and \`@RestControllerAdvice\`.

{{diagram:spring-exception-flow}}

This prevents internal Java exceptions from becoming confusing responses for API users.

## 12. Important Interview Questions

**Q1. What is an Exception?**
An exception is an event that interrupts the normal execution flow of a program.

**Q2. Difference between Checked and Unchecked Exceptions?**
Checked exceptions are verified by the compiler and must be caught or declared. Unchecked exceptions are not subject to that compiler requirement.

**Q3. Difference between \`throw\` and \`throws\`?**
\`throw\` manually throws an exception, whereas \`throws\` declares exceptions that a method may propagate to its caller.

**Q4. What is \`finally\`?**
A block used for cleanup that normally executes whether an exception occurs or not.

**Q5. Can we have multiple \`catch\` blocks?**
Yes. We can handle different exception types using multiple \`catch\` blocks.

**Q6. Can \`finally\` execute without \`catch\`?**
Yes:

\`\`\`java
try {
    System.out.println("Hello");
} finally {
    System.out.println("Cleanup");
}
\`\`\`

**Q7. What is a custom exception?**
An exception class created by the developer to represent application-specific problems.

**Q8. What is try-with-resources?**
A Java feature that automatically closes resources implementing \`AutoCloseable\`.

**Q9. Difference between Exception and Error?**
Exceptions represent conditions applications may handle, whereas Errors generally represent serious JVM or system problems that applications aren't normally expected to recover from.

## 13. Practical Exercises

### Exercise 1 – try-catch-finally
Predict the output:

\`\`\`java
public class Main {

    public static void main(String[] args) {

        try {

            int a = 10;
            int b = 0;

            System.out.println(a / b);

        } catch (ArithmeticException e) {

            System.out.println("Error occurred");

        } finally {

            System.out.println("Execution completed");

        }

        System.out.println("Program ended");
    }
}
\`\`\`

### Exercise 2 – throw
Write a Java method that accepts an integer salary, throws \`IllegalArgumentException\` if negative, and otherwise prints \`"Valid salary"\`.

### Exercise 3 – Custom Exception
Create a custom exception called \`InvalidAgeException\` extending \`RuntimeException\`. Create \`checkAge(int age)\`: throw \`InvalidAgeException\` if age is less than 18, otherwise print \`"Eligible"\`.

## 14. Exception Handling Cheat Sheet

| Concept | Purpose |
| --- | --- |
| \`try\` | Code that may generate an exception |
| \`catch\` | Handle an exception |
| \`finally\` | Cleanup code |
| \`throw\` | Manually throw exception |
| \`throws\` | Declare possible exceptions |
| Custom Exception | Application-specific exception |
| Try-with-resources | Automatically close resources |
| Checked Exception | Compiler-enforced handling |
| Unchecked Exception | No compulsory compiler handling |`
  });
})();
