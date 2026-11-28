(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t24", {
    title: "Topic 24 – Stream API: Advanced Operations",
    summary:
      "Processing pipelines, intermediate vs terminal operations, lazy evaluation, distinct(), sorted(), limit(), skip(), and flatMap() with real Employee examples.",
    classHierarchy: {
      type: "hierarchy",
      title: "Stream API Interfaces & Supporting Contracts",
      subtitle: "Stream extends BaseStream and accepts functional interfaces like Predicate, Function, Consumer, and Comparator.",
      tiers: [
        {
          nodes: [
            { name: "AutoCloseable", kind: "interface", sub: "java.lang", detail: "Parent of BaseStream allowing try-with-resources for I/O-backed streams." },
            { name: "Collection<E>", kind: "interface", sub: "java.util · stream()", detail: "Source interface whose default stream() method opens a Stream<E>." }
          ]
        },
        {
          relation: "extends AutoCloseable",
          nodes: [
            { name: "BaseStream<T, S>", kind: "interface", sub: "java.util.stream", detail: "Base interface shared by Stream, IntStream, LongStream, and DoubleStream." }
          ]
        },
        {
          relation: "extends BaseStream",
          nodes: [
            { name: "Stream<T>", kind: "interface", sub: "filter, map, flatMap, distinct, sorted, limit, skip", detail: "Core object stream interface — lazy intermediate operations triggered by terminal operations." },
            { name: "Comparator<T>", kind: "interface", sub: "java.util", detail: "Passed to sorted(...) for custom or reversed ordering." }
          ]
        }
      ]
    },
    diagrams: {
      "stream-pipeline": {
        type: "flow",
        title: "Stream Processing Pipeline",
        steps: [
          { title: "Source: Employees List", tone: "info" },
          { title: "Filter → Salary > 35,000" },
          { title: "Map → Extract Names" },
          { title: "Sorted → Alphabetical" },
          { title: "forEach → Print Results", tone: "success" }
        ],
        caption: "The Stream doesn't store data itself. It processes data from the source."
      },
      "skip-visual": {
        type: "flow",
        title: "Visual representation — skip(3)",
        steps: [
          { kicker: "Original Stream", title: "10 · 20 · 30 · 40 · 50 · 60", tone: "info" },
          { kicker: "Result", title: "40 · 50 · 60", edgeLabel: "skip(3) → Remove first three", tone: "success" }
        ]
      },
      "nested-list": {
        type: "grid",
        title: "Nested List structure",
        cols: 3,
        items: [
          { kicker: "Student 1", title: "Java, SQL", tone: "info" },
          { kicker: "Student 2", title: "Spring, Hibernate", tone: "info" },
          { kicker: "Student 3", title: "Python, AWS", tone: "info" }
        ]
      },
      "flatmap-flow": {
        type: "flow",
        title: "Before vs After flatMap()",
        steps: [
          {
            cols: 3,
            grid: [
              { kicker: "Before flatMap()", title: "[Java, SQL]" },
              { kicker: "Before flatMap()", title: "[Spring, Hibernate]" },
              { kicker: "Before flatMap()", title: "[Python, AWS]" }
            ]
          },
          {
            title: "Java → SQL → Spring → Hibernate → Python → AWS",
            edgeLabel: "flatMap()",
            tone: "success"
          }
        ]
      }
    },
    markdown: `In the previous topics, we learned Lambda Expressions, Functional Interfaces (\`Predicate\`, \`Function\`, \`Consumer\`, \`Supplier\`), and Method References (\`::\`). Now we'll go deeper into the Stream API, which is extremely useful in real-world Java and Spring Boot applications.

## 1. What is a Stream?

Imagine you have a collection of employees:

| Name | Salary |
| --- | --- |
| Rahul | 30,000 |
| Amit | 45,000 |
| John | 25,000 |
| Priya | 60,000 |
| Neha | 40,000 |

You want to:
1. Find employees earning more than ₹35,000.
2. Extract their names.
3. Sort their names.
4. Print them.

Without Streams, you would manually create loops, conditions, and temporary collections. With Streams, you can create a processing pipeline.

{{diagram:stream-pipeline}}

## 2. Intermediate vs Terminal Operations

Stream operations are divided into two categories.

| Intermediate Operations | Terminal Operations |
| --- | --- |
| Transform/process the stream | Finish the stream processing |
| Return another Stream | Usually return a result or perform an action |
| Can be chained | End the pipeline |
| Lazy | Trigger execution |
| \`filter()\`, \`map()\`, \`sorted()\`, \`distinct()\`, \`limit()\`, \`skip()\` | \`collect()\`, \`forEach()\`, \`count()\`, \`toList()\`, \`reduce()\`, \`anyMatch()\` |

### What does lazy mean?

Suppose you write:

\`\`\`java
numbers.stream()
       .filter(n -> n > 10);
\`\`\`

Will Java actually filter the numbers? **No.** Because there is no terminal operation, Java doesn't execute the processing pipeline. It's like creating a recipe but never cooking the food.

Once you add:

\`\`\`java
numbers.stream()
       .filter(n -> n > 10)
       .forEach(System.out::println);
\`\`\`

Now the processing actually happens.

## 3. \`distinct()\` – Remove Duplicates

### What & Why?
\`distinct()\` removes duplicate elements from a Stream — useful when customer records or transaction IDs appear multiple times and you want only unique values.

\`\`\`java
import java.util.List;

public class Main {
    public static void main(String[] args) {

        List<Integer> numbers =
            List.of(10, 20, 10, 30, 20, 40, 10);

        numbers.stream()
               .distinct()
               .forEach(System.out::println);
    }
}
\`\`\`

Output:

\`\`\`text
10
20
30
40
\`\`\`

It preserves encounter order for an ordered Stream.

**Important:** With custom objects, \`distinct()\` relies on \`equals()\` and \`hashCode()\` to determine whether objects are duplicates.

## 4. \`sorted()\` – Sort Elements

\`sorted()\` arranges elements in order (ascending by default).

### Example 1 – Numbers

\`\`\`java
List<Integer> numbers =
    List.of(50, 10, 40, 20, 30);

numbers.stream()
       .sorted()
       .forEach(System.out::println);
\`\`\`

Output:

\`\`\`text
10
20
30
40
50
\`\`\`

### Example 2 – Reverse Order

\`\`\`java
numbers.stream()
       .sorted((a, b) -> b.compareTo(a))
       .forEach(System.out::println);
\`\`\`

Output:

\`\`\`text
50
40
30
20
10
\`\`\`

An easier way:

\`\`\`java
numbers.stream()
       .sorted(Comparator.reverseOrder())
       .forEach(System.out::println);
\`\`\`

### Example 3 – Sorting Strings

\`\`\`java
List<String> names =
    List.of("Rahul", "Amit", "John", "Neha");

names.stream()
     .sorted()
     .forEach(System.out::println);
\`\`\`

Output:

\`\`\`text
Amit
John
Neha
Rahul
\`\`\`

## 5. \`limit()\` – Restrict the Number of Elements

\`limit(n)\` allows only the first \`n\` elements through the Stream.

**Real-world analogy:** Imagine a restaurant has 100 customers in a queue, but only the first 5 customers are allowed to enter. \`limit(5)\` means take only five.

\`\`\`java
List<Integer> numbers =
    List.of(10, 20, 30, 40, 50, 60);

numbers.stream()
       .limit(3)
       .forEach(System.out::println);
\`\`\`

Output:

\`\`\`text
10
20
30
\`\`\`

**Spring Boot relevance:** Streams can use \`limit()\`, although for actual database pagination, Spring Data pagination is generally more efficient because the database can fetch only the required rows.

## 6. \`skip()\` – Skip Elements

\`skip(n)\` skips the first \`n\` elements.

\`\`\`java
List<Integer> numbers =
    List.of(10, 20, 30, 40, 50, 60);

numbers.stream()
       .skip(3)
       .forEach(System.out::println);
\`\`\`

Output:

\`\`\`text
40
50
60
\`\`\`

{{diagram:skip-visual}}

### Combining \`skip()\` and \`limit()\`

This is a common way to implement basic pagination in Java memory:

\`\`\`java
numbers.stream()
       .skip(3)
       .limit(3)
       .forEach(System.out::println);
\`\`\`

Output:

\`\`\`text
40
50
60
\`\`\`

## 7. \`flatMap()\` – The Most Important Operation Here

### First, understand \`map()\`

Suppose we have a nested list of subjects per student:

\`\`\`java
List<List<String>> subjects = List.of(
    List.of("Java", "SQL"),
    List.of("Spring", "Hibernate"),
    List.of("Python", "AWS")
);
\`\`\`

{{diagram:nested-list}}

Suppose we use \`map()\`:

\`\`\`java
subjects.stream()
       .map(list -> list.stream())
       .forEach(System.out::println);
\`\`\`

Conceptually, \`map()\` produces \`Stream<Stream<String>>\` — Streams inside another Stream.

### What does \`flatMap()\` do?

\`flatMap()\` performs two things:
1. It transforms each element into another Stream.
2. It flattens all those Streams into one single Stream.

\`\`\`java
List<List<String>> subjects = List.of(
    List.of("Java", "SQL"),
    List.of("Spring", "Hibernate"),
    List.of("Python", "AWS")
);

subjects.stream()
        .flatMap(list -> list.stream())
        .forEach(System.out::println);
\`\`\`

Output:

\`\`\`text
Java
SQL
Spring
Hibernate
Python
AWS
\`\`\`

{{diagram:flatmap-flow}}

### Difference between \`map()\` and \`flatMap()\`

| \`map()\` | \`flatMap()\` |
| --- | --- |
| Transforms each element | Transforms and flattens |
| One input → one output | One input → zero, one, or multiple outputs |
| Can create nested structures | Removes nested Stream structure |
| \`Stream<List<String>>\` possible | Produces \`Stream<String>\` |

### Real-world example: Employees and skills

\`\`\`java
class Employee {

    private String name;
    private List<String> skills;

    Employee(String name, List<String> skills) {
        this.name = name;
        this.skills = skills;
    }

    public List<String> getSkills() {
        return skills;
    }

    public String getName() {
        return name;
    }
}
\`\`\`

Get every unique skill across all employees:

\`\`\`java
List<Employee> employees = List.of(
    new Employee("Rahul", List.of("Java", "SQL")),
    new Employee("Amit", List.of("Spring", "AWS")),
    new Employee("Neha", List.of("Java", "Docker"))
);

List<String> allSkills = employees.stream()
        .flatMap(employee -> employee.getSkills().stream())
        .distinct()
        .toList();

System.out.println(allSkills);
\`\`\`

Output:

\`\`\`text
[Java, SQL, Spring, AWS, Docker]
\`\`\`

- \`employees.stream()\` → Creates a Stream of Employees.
- \`.flatMap(employee -> employee.getSkills().stream())\` → Flattens all individual skill Streams into one Stream of skills.
- \`.distinct()\` → Removes duplicate skills.
- \`.toList()\` → Collects the results into a List.

## 8. Combining Multiple Operations

Given:

\`\`\`java
List<Integer> numbers =
    List.of(10, 20, 10, 30, 40, 20, 50, 60, 70);
\`\`\`

Remove duplicates, sort ascending, skip the first two numbers, take the next three:

\`\`\`java
List<Integer> result = numbers.stream()
        .distinct()
        .sorted()
        .skip(2)
        .limit(3)
        .toList();

System.out.println(result);
\`\`\`

Output:

\`\`\`text
[30, 40, 50]
\`\`\`

| Step | Result |
| --- | --- |
| Original | \`[10, 20, 10, 30, 40, 20, 50, 60, 70]\` |
| \`distinct()\` | \`[10, 20, 30, 40, 50, 60, 70]\` |
| \`sorted()\` | \`[10, 20, 30, 40, 50, 60, 70]\` |
| \`skip(2)\` | \`[30, 40, 50, 60, 70]\` |
| \`limit(3)\` | \`[30, 40, 50]\` |
| \`toList()\` | Creates the final List |

The order of operations matters. For example, applying \`limit(3)\` before sorting would only sort the first three original elements rather than the whole list.

## 9. Stream Operations with Employee Objects

\`\`\`java
class Employee {

    private String name;
    private int salary;

    Employee(String name, int salary) {
        this.name = name;
        this.salary = salary;
    }

    public String getName() {
        return name;
    }

    public int getSalary() {
        return salary;
    }
}
\`\`\`

Find employees earning above ₹35,000, sort them by salary, and print their names:

\`\`\`java
List<Employee> employees = List.of(
    new Employee("Rahul", 30000),
    new Employee("Amit", 45000),
    new Employee("John", 25000),
    new Employee("Priya", 60000),
    new Employee("Neha", 40000)
);

employees.stream()
        .filter(e -> e.getSalary() > 35000)
        .sorted(Comparator.comparing(Employee::getSalary))
        .map(Employee::getName)
        .forEach(System.out::println);
\`\`\`

Output:

\`\`\`text
Neha
Amit
Priya
\`\`\`

| Operation | Purpose |
| --- | --- |
| \`stream()\` | Starts processing employees |
| \`filter()\` | Keeps salary above ₹35,000 |
| \`sorted()\` | Sorts by salary ascending |
| \`map()\` | Converts Employee into employee name |
| \`forEach()\` | Prints each name |

## 10. Important: Streams Don't Modify the Original Collection

\`\`\`java
List<Integer> numbers =
    List.of(5, 3, 1, 4, 2);

List<Integer> sortedNumbers = numbers.stream()
        .sorted()
        .toList();

System.out.println(numbers);
System.out.println(sortedNumbers);
\`\`\`

Output:

\`\`\`text
[5, 3, 1, 4, 2]
[1, 2, 3, 4, 5]
\`\`\`

The original \`List\` remains unchanged.

## 11. Important Stream Rules

### Rule 1: Streams cannot be reused

\`\`\`java
Stream<Integer> stream = numbers.stream();

stream.forEach(System.out::println);

stream.count(); // Error at runtime
\`\`\`

### Rule 2: Intermediate operations are lazy
No filtering happens until a terminal operation is invoked.

### Rule 3: Operations can short-circuit

\`\`\`java
Stream.iterate(1, n -> n + 1)
      .limit(5)
      .forEach(System.out::println);
\`\`\`

Output:

\`\`\`text
1
2
3
4
5
\`\`\`

## 12. Interview Questions

**Q1. What is the difference between \`map()\` and \`flatMap()\`?**
\`map()\` transforms each element into another element. \`flatMap()\` transforms each element into a Stream and flattens the resulting Streams into one Stream.

**Q2. What is \`distinct()\` used for?**
It removes duplicate elements based on equality (\`equals()\` and \`hashCode()\`).

**Q3. What is the difference between \`limit()\` and \`skip()\`?**
\`limit(n)\` takes the first \`n\` elements; \`skip(n)\` skips the first \`n\` elements.

**Q4. Are Stream operations lazy or eager?**
Intermediate operations are lazy. They execute when a terminal operation triggers the pipeline.

**Q5. Does \`sorted()\` modify the original collection?**
No. It sorts elements in the Stream pipeline and does not change the original collection.

**Q6. Can a Stream be reused?**
No. Once a terminal operation has consumed a Stream, it cannot be reused.

**Q7. What is the purpose of \`flatMap()\` in real applications?**
It is useful when one object contains multiple values or nested collections and we want to process all those values as a single Stream (Employees → Skills, Customers → Orders, Departments → Employees, Orders → Products).

## 13. Practical Exercises

### Exercise 1 – Basic Operations
Given \`List<Integer> numbers = List.of(5, 2, 8, 2, 10, 5, 15, 20, 25);\`, use Streams to remove duplicates, sort ascending, skip the first two, take the next three, and store in a List. What will the output be?

### Exercise 2 – Employee Processing
Given the \`Employee\` list (Rahul 30000, Amit 50000, John 25000, Neha 70000, Priya 40000), write a Stream pipeline to find employees earning more than ₹35,000, sort them by salary descending, extract their names, and print them.

### Exercise 3 – \`flatMap()\`
Given \`List<List<Integer>> numbers = List.of(List.of(1, 2, 3), List.of(4, 5), List.of(6, 7, 8));\`, use \`flatMap()\` to convert these nested lists into \`[1, 2, 3, 4, 5, 6, 7, 8]\`.

## Topic 24 – Stream Operations Cheat Sheet

| Operation | Purpose |
| --- | --- |
| \`distinct()\` | Remove duplicates |
| \`sorted()\` | Sort elements |
| \`limit(n)\` | Take first n elements |
| \`skip(n)\` | Skip first n elements |
| \`flatMap()\` | Transform and flatten nested Streams |
| \`map()\` | Transform each element |
| \`filter()\` | Keep matching elements |
| \`forEach()\` | Perform action on each element |
| \`toList()\` | Collect into a List |`
  });
})();
