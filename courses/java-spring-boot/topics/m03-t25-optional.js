(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t25", {
    title: "Topic 25 – Optional in Java (Handling Null Values)",
    summary:
      "A Java 8 container class for potentially absent values — of(), ofNullable(), empty(), orElse(), orElseGet(), orElseThrow(), ifPresent(), map(), flatMap(), and Spring Data JPA findById().",
    classHierarchy: {
      type: "hierarchy",
      title: "Optional<T> & Connected Spring/Functional Types",
      subtitle: "Optional is a final class in java.util working alongside Supplier, Consumer, Function, and JpaRepository.",
      tiers: [
        {
          nodes: [
            { name: "Object", kind: "class", sub: "java.lang", detail: "Superclass of Optional." },
            { name: "Supplier<T>", kind: "interface", sub: "java.util.function", detail: "Used lazily by orElseGet() and orElseThrow()." },
            { name: "Consumer<T> / Function<T, R>", kind: "interface", sub: "java.util.function", detail: "Used by ifPresent(), map(), and flatMap()." }
          ]
        },
        {
          relation: "extends Object · uses Functional Interfaces",
          nodes: [
            { name: "Optional<T>", kind: "class", sub: "final class · java.util", detail: "Immutable container holding either a non-null value or empty." },
            { name: "JpaRepository<Employee, Long>", kind: "interface", sub: "Spring Data JPA", detail: "Provides findById(Long id) returning Optional<Employee>." }
          ]
        }
      ]
    },
    diagrams: {
      "optional-states": {
        type: "grid",
        title: "How Optional works",
        cols: 2,
        items: [
          { kicker: "Value Present", title: "Optional.of(\"Rahul\")", sub: "Contains a value", tone: "success" },
          { kicker: "Value Absent", title: "Optional.empty()", sub: "No value inside", tone: "warn" }
        ]
      },
      "optional-spring-flow": {
        type: "flow",
        title: "Spring Boot Execution Flow with Optional",
        steps: [
          { kicker: "Controller", title: "Requests employee with ID 101", tone: "info" },
          { kicker: "Service Layer", title: "Calls findById(101)" },
          { kicker: "Repository Layer", title: "Returns Optional<Employee>", tone: "accent" },
          {
            cols: 2,
            grid: [
              { kicker: "Employee exists", title: "Return Employee", tone: "success" },
              { kicker: "Employee missing", title: "Throw exception (orElseThrow)", tone: "warn" }
            ]
          }
        ]
      }
    },
    markdown: `This is an important topic because you'll frequently encounter \`Optional\` when working with Java Streams, Spring Boot, JPA, and database repositories.

## 1. What is Optional?

\`Optional\` is a class introduced in Java 8 that acts as a container for a value that may or may not be present.

Instead of returning \`null\`, we can return an \`Optional\` that clearly indicates whether a value exists.

### Real-world analogy
Imagine ordering food online:
- If the restaurant has your food, you receive the order.
- If the restaurant doesn't have your food, you receive an indication that the order isn't available.

{{diagram:optional-states}}

### Basic syntax

\`\`\`java
Optional<String> name = Optional.of("Rahul");
\`\`\`

\`\`\`java
Optional<String> name = Optional.empty();
\`\`\`

## 2. Why do we need Optional?

Suppose you have this method:

\`\`\`java
public static String getEmployeeName() {
    return null;
}
\`\`\`

Now someone calls:

\`\`\`java
String name = getEmployeeName();

System.out.println(name.toUpperCase());
\`\`\`

Output:

\`\`\`text
NullPointerException
\`\`\`

Because Java tries to execute \`null.toUpperCase()\`, there is no String object to call the method on.

Instead of returning \`null\`, we return an \`Optional\`:

\`\`\`java
public static Optional<String> getEmployeeName() {
    return Optional.empty();
}
\`\`\`

Now the caller knows that the value might be missing and can safely handle it.

## 3. Creating Optional Objects

| Method | Purpose |
| --- | --- |
| \`Optional.of()\` | Creates Optional with a non-null value |
| \`Optional.ofNullable()\` | Creates Optional from a value that may be null |
| \`Optional.empty()\` | Creates an empty Optional |

### A. \`Optional.of()\`

\`\`\`java
Optional<String> name =
    Optional.of("Rahul");

System.out.println(name);
\`\`\`

Output:

\`\`\`text
Optional[Rahul]
\`\`\`

**Important:** Passing \`null\` to \`Optional.of(null)\` throws \`NullPointerException\` immediately.

### B. \`Optional.ofNullable()\`

\`\`\`java
String employeeName = null;

Optional<String> name =
    Optional.ofNullable(employeeName);

System.out.println(name);
\`\`\`

Output:

\`\`\`text
Optional.empty
\`\`\`

If the value is not null:

\`\`\`java
String employeeName = "Rahul";

Optional<String> name =
    Optional.ofNullable(employeeName);

System.out.println(name);
\`\`\`

Output:

\`\`\`text
Optional[Rahul]
\`\`\`

### C. \`Optional.empty()\`

\`\`\`java
Optional<String> name =
    Optional.empty();

System.out.println(name);
\`\`\`

Output:

\`\`\`text
Optional.empty
\`\`\`

## 4. \`isPresent()\` – Check Whether a Value Exists

\`\`\`java
Optional<String> name =
    Optional.ofNullable("Rahul");

if (name.isPresent()) {
    System.out.println(name.get());
}
\`\`\`

Output:

\`\`\`text
Rahul
\`\`\`

**Important:** Avoid calling \`get()\` without checking whether a value exists. If the \`Optional\` is empty, \`get()\` throws \`NoSuchElementException\`.

## 5. \`orElse()\` – Provide a Default Value

\`\`\`java
Optional<String> name =
    Optional.empty();

String result = name.orElse("Unknown Employee");

System.out.println(result);
\`\`\`

Output:

\`\`\`text
Unknown Employee
\`\`\`

If the value exists:

\`\`\`java
Optional<String> name =
    Optional.of("Rahul");

String result = name.orElse("Unknown Employee");

System.out.println(result);
\`\`\`

Output:

\`\`\`text
Rahul
\`\`\`

| Optional value | \`orElse()\` result |
| --- | --- |
| \`"Rahul"\` | \`"Rahul"\` |
| \`"Amit"\` | \`"Amit"\` |
| Empty | \`"Unknown Employee"\` |

## 6. \`orElseGet()\` – Generate a Default Value

\`\`\`java
Optional<String> name =
    Optional.empty();

String result = name.orElseGet(() -> "Unknown Employee");

System.out.println(result);
\`\`\`

Output:

\`\`\`text
Unknown Employee
\`\`\`

### Difference between \`orElse()\` and \`orElseGet()\`

| \`orElse()\` | \`orElseGet()\` |
| --- | --- |
| Accepts a direct value | Accepts a Supplier |
| Default expression is evaluated eagerly | Supplier executes only when Optional is empty |
| \`orElse("Unknown")\` | \`orElseGet(() -> "Unknown")\` |

Let's see why this matters:

\`\`\`java
public static String getDefaultName() {
    System.out.println("Generating default name");
    return "Unknown";
}
\`\`\`

Using \`orElse()\`:

\`\`\`java
Optional<String> name =
    Optional.of("Rahul");

String result = name.orElse(getDefaultName());
\`\`\`

Output:

\`\`\`text
Generating default name
\`\`\`

Even though \`"Rahul"\` exists, Java evaluates the argument passed to \`orElse()\`.

Now try \`orElseGet()\`:

\`\`\`java
Optional<String> name =
    Optional.of("Rahul");

String result = name.orElseGet(() -> getDefaultName());
\`\`\`

Nothing is printed because the \`Supplier\` is not executed.

**Interview favourite:** \`orElse()\` evaluates the default argument regardless of whether a value exists; \`orElseGet()\` evaluates the \`Supplier\` only when the \`Optional\` is empty.

## 7. \`orElseThrow()\` – Throw an Exception if Empty

\`\`\`java
Optional<String> employee =
    Optional.empty();

String name = employee.orElseThrow(
    () -> new RuntimeException("Employee not found")
);
\`\`\`

Output:

\`\`\`text
Exception in thread "main"
java.lang.RuntimeException: Employee not found
\`\`\`

### Spring Boot relevance

\`\`\`java
Employee emp = employeeRepository.findById(101L)
    .orElseThrow(() ->
        new RuntimeException("Employee not found")
    );
\`\`\`

This is a very common pattern in Spring Boot service classes.

## 8. \`ifPresent()\` – Execute Something Only If Value Exists

\`\`\`java
Optional<String> name =
    Optional.of("Rahul");

name.ifPresent(n -> System.out.println(n));
\`\`\`

Output:

\`\`\`text
Rahul
\`\`\`

Using Method Reference:

\`\`\`java
name.ifPresent(System.out::println);
\`\`\`

## 9. \`map()\` – Transform the Value Inside Optional

\`\`\`java
Optional<String> name =
    Optional.of("rahul");

Optional<String> result =
    name.map(String::toUpperCase);

System.out.println(result);
\`\`\`

Output:

\`\`\`text
Optional[RAHUL]
\`\`\`

If the original \`Optional\` is empty, \`map()\` doesn't execute the function and returns an empty \`Optional\`.

| Stream \`map()\` | Optional \`map()\` |
| --- | --- |
| Processes multiple elements | Processes at most one value |
| Returns a Stream | Returns an Optional |
| Used for collection processing | Used for possibly missing values |

## 10. \`flatMap()\` – Avoid Nested Optional

\`\`\`java
public static Optional<String> getUpperName(String name) {
    return Optional.of(name.toUpperCase());
}
\`\`\`

If you use \`map()\`, you get \`Optional<Optional<String>>\`. Instead, use \`flatMap()\`:

\`\`\`java
Optional<String> result =
    name.flatMap(Main::getUpperName);
\`\`\`

| \`map()\` | \`flatMap()\` |
| --- | --- |
| Wraps returned value | Flattens returned Optional |
| Can produce nested Optional | Avoids nested Optional |
| \`Optional<Optional<String>>\` | \`Optional<String>\` |

## 11. Practical Spring Boot Example

\`\`\`java
public interface EmployeeRepository
        extends JpaRepository<Employee, Long> {
}
\`\`\`

\`\`\`java
@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    public Employee getEmployee(Long id) {

        return employeeRepository.findById(id)
            .orElseThrow(() ->
                new RuntimeException("Employee not found")
            );
    }
}
\`\`\`

{{diagram:optional-spring-flow}}

Later, when we learn Spring Boot exception handling, we'll replace the generic \`RuntimeException\` with a custom exception and return a proper HTTP 404 response.

## 12. Important Interview Questions

**Q1. What is Optional in Java?**
Optional is a container object that may or may not contain a non-null value. It helps represent potentially missing values and encourages explicit null handling.

**Q2. Difference between \`of()\` and \`ofNullable()\`?**
\`of()\` throws \`NullPointerException\` if the supplied value is null. \`ofNullable()\` creates an empty Optional if the supplied value is null.

**Q3. Difference between \`orElse()\` and \`orElseGet()\`?**
\`orElse()\` eagerly evaluates its default argument, whereas \`orElseGet()\` invokes its Supplier only when the Optional is empty.

**Q4. What happens when you call \`get()\` on an empty Optional?**
It throws \`NoSuchElementException\`.

**Q5. Can Optional contain null?**
No. An Optional should either contain a non-null value or be empty.

**Q6. Why does Spring Data JPA use Optional in \`findById()\`?**
Because the requested database record might not exist. Optional represents that possibility without returning null.

**Q7. Is Optional a replacement for every null value?**
No. It is primarily intended as a return type for methods that may not produce a result. It is generally not recommended for entity fields, method parameters, or every variable.

## 13. Practical Exercises

### Exercise 1 – Basic Optional
What will be the output?

\`\`\`java
Optional<String> name =
    Optional.ofNullable(null);

System.out.println(name.isPresent());

System.out.println(
    name.orElse("Java Developer")
);
\`\`\`

### Exercise 2 – \`orElse()\` vs \`orElseGet()\`
What will be printed?

\`\`\`java
public static String getValue() {
    System.out.println("Method executed");
    return "Default";
}

public static void main(String[] args) {

    Optional<String> name =
        Optional.of("Rahul");

    String result = name.orElse(getValue());

    System.out.println(result);
}
\`\`\`

### Exercise 3 – Optional with map
Predict the output:

\`\`\`java
Optional<String> name =
    Optional.of("java");

Optional<String> result =
    name.map(String::toUpperCase);

System.out.println(result.orElse("Unknown"));
\`\`\`

## 14. Optional Cheat Sheet

| Method | Purpose |
| --- | --- |
| \`of()\` | Create Optional with non-null value |
| \`ofNullable()\` | Handle possibly null value |
| \`empty()\` | Create empty Optional |
| \`isPresent()\` | Check if value exists |
| \`get()\` | Retrieve value |
| \`orElse()\` | Return default value |
| \`orElseGet()\` | Generate default using Supplier |
| \`orElseThrow()\` | Throw exception if empty |
| \`ifPresent()\` | Execute action if value exists |
| \`map()\` | Transform contained value |
| \`flatMap()\` | Transform and flatten Optional |`
  });
})();
