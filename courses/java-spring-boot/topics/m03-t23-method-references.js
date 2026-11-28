(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t23", {
    title: "Topic 23 – Method References (:: Operator)",
    summary:
      "A shorter way of writing a Lambda Expression when that lambda simply calls an existing method — Static, Particular Object, Arbitrary Object, and Constructor references.",
    classHierarchy: {
      type: "hierarchy",
      title: "Functional Interfaces Targeted by Method References",
      subtitle: "Method references rely on a target @FunctionalInterface to match the method signature.",
      tiers: [
        {
          nodes: [
            { name: "Consumer<T>", kind: "interface", sub: "void accept(T t)", detail: "Targeted by System.out::println, Main::printName, and obj::printMessage inside forEach()." },
            { name: "Function<T, R>", kind: "interface", sub: "R apply(T t)", detail: "Targeted by String::toUpperCase, Employee::getName, and Employee::new inside map()." },
            { name: "Employee", kind: "class", sub: "Custom class", detail: "Provides getName() instance method and Employee(String name) constructor for Employee::new." }
          ]
        }
      ]
    },
    diagrams: {
      "mr-hierarchy": {
        type: "flow",
        title: "Method Reference hierarchy",
        steps: [
          { title: "Method References (::)", tone: "accent" },
          {
            cols: 4,
            grid: [
              { kicker: "1. Static Method", title: "ClassName::staticMethod", tone: "info" },
              { kicker: "2. Instance Method", title: "object::method", tone: "info" },
              { kicker: "3. Arbitrary Object", title: "ClassName::instanceMethod", tone: "info" },
              { kicker: "4. Constructor", title: "ClassName::new", tone: "success" }
            ]
          }
        ]
      }
    },
    markdown: `## 1. What is a Method Reference?

A Method Reference is a shorter way of writing a Lambda Expression when that lambda simply calls an existing method.

In simple words: instead of writing a lambda expression to call an existing method, we can directly refer to that method using the \`::\` operator.

## 2. Why do we need Method References?

Suppose you have a list of employee names and you want to print each name.

Using a traditional approach:

\`\`\`java
List<String> names = List.of("Rahul", "Amit", "John");

names.forEach(name -> System.out.println(name));
\`\`\`

Output:

\`\`\`text
Rahul
Amit
John
\`\`\`

Look at this line:

\`\`\`java
name -> System.out.println(name)
\`\`\`

We are simply passing each name to an existing method: \`System.out.println()\`. Java allows us to simplify this using a Method Reference.

\`\`\`java
List<String> names = List.of("Rahul", "Amit", "John");

names.forEach(System.out::println);
\`\`\`

Output:

\`\`\`text
Rahul
Amit
John
\`\`\`

## 3. Understanding the \`::\` operator

| Lambda Expression | Method Reference |
| --- | --- |
| \`name -> System.out.println(name)\` | \`System.out::println\` |
| Calls an existing method | Directly references an existing method |
| Slightly longer | More concise |

Think of it like this:
- **Lambda:** Whenever you receive a name, call the printing machine and give it that name.
- **Method Reference:** Here is the printing machine. Use it directly.

Both achieve the same result.

## 4. Four types of Method References

Java supports four main types:

{{diagram:mr-hierarchy}}

## 5. Type 1 – Static Method Reference

Syntax:

\`\`\`java
ClassName::staticMethodName
\`\`\`

Example:

\`\`\`java
import java.util.*;

public class Main {

    public static void printName(String name) {
        System.out.println(name);
    }

    public static void main(String[] args) {

        List<String> names =
            List.of("Rahul", "Amit", "John");

        names.forEach(Main::printName);
    }
}
\`\`\`

Output:

\`\`\`text
Rahul
Amit
John
\`\`\`

Understanding the code:
1. We created a static method called \`printName()\`.
2. It accepts a \`String\`.
3. \`forEach()\` processes each element.
4. \`Main::printName\` tells Java to call the static method of the \`Main\` class for every element.

Equivalent Lambda Expression:

\`\`\`java
names.forEach(name -> Main.printName(name));
\`\`\`

Method Reference:

\`\`\`java
names.forEach(Main::printName);
\`\`\`

Notice that we don't write parentheses after \`printName\`.

## 6. Type 2 – Instance Method Reference (Particular Object)

Syntax:

\`\`\`java
objectName::methodName
\`\`\`

Example:

\`\`\`java
import java.util.*;

public class Main {

    public void printMessage(String message) {
        System.out.println(message);
    }

    public static void main(String[] args) {

        Main obj = new Main();

        List<String> messages =
            List.of("Hello", "Welcome", "Java");

        messages.forEach(obj::printMessage);
    }
}
\`\`\`

Output:

\`\`\`text
Hello
Welcome
Java
\`\`\`

Understanding:
- \`printMessage()\` is a non-static method.
- Therefore, we need an object to call it.
- We create an object called \`obj\`.
- \`obj::printMessage\` references that particular object's method.

Equivalent Lambda:

\`\`\`java
messages.forEach(message -> obj.printMessage(message));
\`\`\`

## 7. Type 3 – Instance Method Reference (Arbitrary Object)

Syntax:

\`\`\`java
ClassName::instanceMethodName
\`\`\`

Example:

\`\`\`java
import java.util.*;

public class Main {

    public static void main(String[] args) {

        List<String> names =
            List.of("rahul", "amit", "john");

        names.stream()
             .map(String::toUpperCase)
             .forEach(System.out::println);
    }
}
\`\`\`

Output:

\`\`\`text
RAHUL
AMIT
JOHN
\`\`\`

How does this work?

With \`String::toUpperCase\`, Java automatically takes each \`String\` object and calls its \`toUpperCase()\` method.

Equivalent Lambda:

\`\`\`java
.map(name -> name.toUpperCase())
\`\`\`

Notice the difference:
- \`String::toUpperCase\` – Java takes each object and calls its method.
- \`obj::method\` – We already have a particular object whose method we want to call.

This distinction is important for interviews.

## 8. Type 4 – Constructor Reference

Syntax:

\`\`\`java
ClassName::new
\`\`\`

Without Constructor Reference:

\`\`\`java
List<String> names =
    List.of("Rahul", "Amit", "John");

List<Employee> employees = names.stream()
    .map(name -> new Employee(name))
    .toList();
\`\`\`

Using Constructor Reference:

\`\`\`java
List<Employee> employees = names.stream()
    .map(Employee::new)
    .toList();
\`\`\`

Employee class:

\`\`\`java
class Employee {

    String name;

    Employee(String name) {
        this.name = name;
    }
}
\`\`\`

Here, \`Employee::new\` tells Java to call the \`Employee\` constructor whenever a new object needs to be created.

## 9. Quick comparison of all four types

| Type | Syntax | Example |
| --- | --- | --- |
| Static | \`Class::staticMethod\` | \`Main::printName\` |
| Particular object | \`object::method\` | \`obj::printMessage\` |
| Arbitrary object | \`Class::method\` | \`String::toUpperCase\` |
| Constructor | \`Class::new\` | \`Employee::new\` |

## 10. Where are Method References used in Spring Boot?

Method References are particularly useful when working with Java Streams and Collections.

Suppose your Spring Boot application retrieves employees from a database using JPA and you want to extract employee names:

\`\`\`java
List<String> names = employees.stream()
    .map(Employee::getName)
    .toList();
\`\`\`

Here:
- \`employees\` contains \`Employee\` objects.
- \`map()\` extracts something from each employee.
- \`Employee::getName\` calls the getter method.
- \`toList()\` collects the extracted names.

This is commonly seen in service-layer code when transforming entities into DTOs.

## 11. Interview Questions

**Q1. What is a Method Reference in Java?**
A Method Reference is a shorthand notation for a lambda expression that calls an existing method. It uses the \`::\` operator.

**Q2. What are the four types of Method References?**
1. Reference to a static method.
2. Reference to an instance method of a particular object.
3. Reference to an instance method of an arbitrary object of a particular type.
4. Reference to a constructor.

**Q3. What is the difference between Lambda and Method Reference?**
Lambda expressions define the action to perform, whereas Method References directly refer to an existing method when the lambda simply delegates to that method.

**Q4. Can we use Method References without Functional Interfaces?**
Method References need a target functional interface to determine the method signature and how the referenced method should be used.

## 12. Practical Exercises

### Exercise 1 – Static Method Reference
Convert this Lambda Expression into a Method Reference (assuming \`printNumber()\` is a static method in \`Main\`):

\`\`\`java
List<Integer> numbers =
    List.of(10, 20, 30, 40);

numbers.forEach(num -> Main.printNumber(num));
\`\`\`

### Exercise 2 – Arbitrary Object Method Reference
Convert this Lambda Expression to use a Method Reference for \`toUpperCase()\`:

\`\`\`java
List<String> names =
    List.of("rahul", "amit", "john");

names.stream()
     .map(name -> name.toUpperCase())
     .forEach(System.out::println);
\`\`\`

### Exercise 3 – Constructor Reference
Convert this Lambda Expression to use a Constructor Reference:

\`\`\`java
List<String> names =
    List.of("Rahul", "Amit", "John");

List<Employee> employees = names.stream()
    .map(name -> new Employee(name))
    .toList();
\`\`\`

## Topic 23 – Summary

- \`::\` is the Method Reference operator.
- It makes lambda expressions shorter when calling existing methods.
- Java has four types of Method References.
- Method References are commonly used with Streams, Collections, and Spring Boot service-layer transformations.
- Constructor References use \`ClassName::new\`.`
  });
})();
