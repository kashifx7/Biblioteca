(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t31", {
    title: "Topic 31 – Comparable and Comparator in Java",
    summary:
      "Comparable<T> natural ordering (compareTo), Comparator<T> custom sorting strategies (compare), lambda comparators, Comparator.comparing(), reversed(), thenComparing(), Collections.sort() vs List.sort(), and Spring Boot usage.",
    classHierarchy: {
      type: "hierarchy",
      title: "Comparable<T> and Comparator<T> Hierarchy",
      subtitle:
        "Comparable<T> (java.lang) and Comparator<T> (java.util) are functional interfaces implemented by domain classes or external sorting comparators.",
      tiers: [
        {
          nodes: [
            {
              name: "Comparable<T>",
              kind: "interface",
              sub: "java.lang · compareTo(T other)",
              detail: "Implemented by a class (such as Employee) to define its single natural/default ordering.",
            },
            {
              name: "Comparator<T>",
              kind: "interface",
              sub: "java.util · compare(T o1, T o2)",
              detail: "Functional interface defining external sorting strategies without modifying the original class.",
            },
          ],
        },
        {
          relation: "implemented by",
          nodes: [
            {
              name: "Employee",
              kind: "class",
              sub: "implements Comparable<Employee>",
              detail: "Orders employees naturally by id via Integer.compare(this.id, other.id).",
            },
            {
              name: "SalaryComparator / Lambdas",
              kind: "class",
              sub: "implements Comparator<Employee>",
              detail: "Supports sorting by salary, name, reversed(), and chained multi-field thenComparing().",
            },
          ],
        },
      ],
    },
    diagrams: {
      "multi-level-sorting": {
        type: "flow",
        title: "Multiple-Level Sorting (thenComparing)",
        steps: [
          { kicker: "Primary Rule", title: "First condition: Salary", tone: "info" },
          {
            edgeLabel: "If salaries are equal",
            kicker: "Secondary Rule",
            title: "Second condition: Name",
            tone: "success",
          },
        ],
      },
    },
    markdown: `In the previous topic, we learned about Generics. Now let's understand how to sort objects in Java.

Imagine you have an Employee Management System with these employees:

| ID | Name | Salary |
| --- | --- | --- |
| 103 | John | 50,000 |
| 101 | Alex | 70,000 |
| 102 | David | 40,000 |

You want to sort employees:
- By ID.
- By name.
- By salary.
- By salary in descending order.

Java provides two important interfaces for this:
1. \`Comparable\`
2. \`Comparator\`

Let's understand the difference.

## 1. What is Comparable?

\`Comparable\` is an interface used to define the **natural/default sorting order** of objects.

For example, if you want \`Employee\` objects to be sorted by ID by default, you can implement \`Comparable\`.

### Example

\`\`\`java
class Employee implements Comparable<Employee> {

    int id;
    String name;

    Employee(int id, String name) {
        this.id = id;
        this.name = name;
    }

    @Override
    public int compareTo(Employee other) {

        return this.id - other.id;
    }
}
\`\`\`

Now let's create some employees.

\`\`\`java
import java.util.*;

public class Main {

    public static void main(String[] args) {

        List<Employee> employees = new ArrayList<>();

        employees.add(new Employee(103, "John"));
        employees.add(new Employee(101, "Alex"));
        employees.add(new Employee(102, "David"));

        Collections.sort(employees);

        for (Employee emp : employees) {

            System.out.println(emp.id + " " + emp.name);
        }
    }
}
\`\`\`

Output:

\`\`\`text
101 Alex
102 David
103 John
\`\`\`

### How does \`compareTo()\` work?

This is the important part:

\`\`\`java
return this.id - other.id;
\`\`\`

Java compares the current employee's ID with another employee's ID.

| Return value | Meaning |
| --- | --- |
| Negative | Current object comes before the other object |
| Zero | Both are equal for sorting |
| Positive | Current object comes after the other object |

For example:

\`\`\`java
Employee A = new Employee(101, "Alex");
Employee B = new Employee(103, "John");
\`\`\`

When comparing A with B:

\`\`\`text
101 - 103 = -2
\`\`\`

Negative result means Alex comes before John.

> **Best practice:** For integer fields, use \`Integer.compare(this.id, other.id)\` instead of subtraction, which can overflow.

## 2. What is Comparator?

Now imagine you have already implemented \`Comparable\` to sort employees by ID.

But what if you also want to sort them by salary or name? Changing the \`compareTo()\` method every time is not practical.

This is where \`Comparator\` comes in.

**Comparator allows you to define different sorting strategies without changing the original class.**

### Example – Sorting by Salary

\`\`\`java
import java.util.*;

class Employee {

    int id;
    String name;
    double salary;

    Employee(int id, String name, double salary) {
        this.id = id;
        this.name = name;
        this.salary = salary;
    }
}

class SalaryComparator implements Comparator<Employee> {

    @Override
    public int compare(Employee e1, Employee e2) {

        return Double.compare(e1.salary, e2.salary);
    }
}
\`\`\`

Now use it:

\`\`\`java
public class Main {

    public static void main(String[] args) {

        List<Employee> employees = new ArrayList<>();

        employees.add(new Employee(103, "John", 50000));
        employees.add(new Employee(101, "Alex", 70000));
        employees.add(new Employee(102, "David", 40000));

        Collections.sort(employees, new SalaryComparator());

        for (Employee emp : employees) {

            System.out.println(emp.name + " " + emp.salary);
        }
    }
}
\`\`\`

Output:

\`\`\`text
David 40000.0
John 50000.0
Alex 70000.0
\`\`\`

Notice that we didn't modify the \`Employee\` class to change the sorting logic.

## 3. Comparable vs Comparator

This is one of the most frequently asked Java interview questions.

| \`Comparable\` | \`Comparator\` |
| --- | --- |
| Defines natural ordering | Defines alternative sorting strategies |
| Uses \`compareTo()\` | Uses \`compare()\` |
| Present in \`java.lang\` | Present in \`java.util\` |
| Implemented by the class being sorted | Usually implemented separately |
| One natural ordering | Multiple sorting strategies |

**Remember this simple analogy:**
- \`Comparable\`: \`Employee\` class decides its default sorting rule.
- \`Comparator\`: An external person decides how employees should be sorted.

## 4. Sorting Using Lambda Expressions

Since Java 8, we can write Comparators more simply using lambda expressions.

Instead of creating a separate comparator class:

\`\`\`java
Collections.sort(employees, new SalaryComparator());
\`\`\`

We can write:

\`\`\`java
employees.sort((e1, e2) ->
    Double.compare(e1.salary, e2.salary)
);
\`\`\`

Much shorter!

### Sorting by Name

\`\`\`java
employees.sort((e1, e2) ->
    e1.name.compareTo(e2.name)
);
\`\`\`

### Sorting by Salary – Descending

\`\`\`java
employees.sort((e1, e2) ->
    Double.compare(e2.salary, e1.salary)
);
\`\`\`

Notice the order has changed:
- Ascending: \`e1.salary\` compared with \`e2.salary\`.
- Descending: \`e2.salary\` compared with \`e1.salary\`.

## 5. Comparator Utility Methods

Java provides several useful methods to make sorting easier.

### A. \`Comparator.comparing()\`

\`\`\`java
employees.sort(
    Comparator.comparing(e -> e.name)
);
\`\`\`

This sorts employees alphabetically by name.

### B. \`reversed()\`

\`\`\`java
employees.sort(
    Comparator.comparing((Employee e) -> e.salary).reversed()
);
\`\`\`

This sorts employees by salary in descending order.

### C. \`thenComparing()\`

Suppose two employees have the same salary. You want to sort them by name as a secondary condition.

\`\`\`java
employees.sort(
    Comparator.comparing((Employee e) -> e.salary)
              .thenComparing(e -> e.name)
);
\`\`\`

This means:
1. First sort by salary.
2. If salary is equal, sort by name.

{{diagram:multi-level-sorting}}

## 6. Understanding \`Collections.sort()\` vs \`List.sort()\`

Both can sort a \`List\`.

\`\`\`java
Collections.sort(employees);
\`\`\`

This uses the natural ordering defined by \`Comparable\`.

Whereas:

\`\`\`java
employees.sort(comparator);
\`\`\`

This uses the \`Comparator\` you provide.

You can also use:

\`\`\`java
employees.sort(null);
\`\`\`

This uses the natural ordering, assuming the elements implement \`Comparable\`.

## 7. Real-World Spring Boot Example

Imagine your Employee REST API needs to return employees sorted by salary. Your service might look like this:

\`\`\`java
@Service
public class EmployeeService {

    public List<Employee> sortBySalary(List<Employee> employees) {

        employees.sort(
            Comparator.comparing(Employee::getSalary)
        );

        return employees;
    }
}
\`\`\`

Notice this expression:

\`\`\`java
Employee::getSalary
\`\`\`

This is a method reference. We studied method references in Topic 23! Java uses the employee's salary as the sorting key.

This is a good example of how Java concepts work together:
- Collections
- Generics
- Functional interfaces
- Lambda expressions
- Method references
- \`Comparator\`

## 8. Important Interview Questions

**Q1. What is \`Comparable\`?**
An interface that defines the natural ordering of objects using \`compareTo()\`.

**Q2. What is \`Comparator\`?**
An interface that defines an external comparison strategy using \`compare()\`.

**Q3. Can we sort objects using multiple conditions?**
Yes. Use \`thenComparing()\`.

**Q4. Can we sort the same class differently?**
Yes. Use multiple \`Comparator\` implementations or \`Comparator\` utility methods.

**Q5. What does \`reversed()\` do?**
It reverses the ordering defined by a \`Comparator\`.

**Q6. What happens if \`compareTo()\` returns zero?**
The two objects are considered equal for sorting purposes. This does not automatically mean their \`equals()\` method returns \`true\`.

## 9. Practical Exercises

Try these five exercises.

### Exercise 1 – Comparable
Create an \`Employee\` class with:
- ID
- Name

Implement \`Comparable\` to sort employees by ID in ascending order.

### Exercise 2 – Comparator
Create a \`Comparator\` to sort employees by salary in ascending order.

### Exercise 3 – Descending Order
You have:

\`\`\`java
List<Integer> numbers =
    Arrays.asList(50, 10, 30, 20);
\`\`\`

Sort these numbers in descending order.

### Exercise 4 – Multiple Conditions
You have an \`Employee\` list. Sort employees:
1. First by salary in ascending order.
2. If salaries are equal, by name alphabetically.

Which \`Comparator\` methods will you use?

### Exercise 5 – Conceptual
Explain the difference between \`Comparable\` and \`Comparator\` using a real-world example.

## Topic 31 – Quick Revision

| Concept | Remember |
| --- | --- |
| \`Comparable\` | Natural sorting |
| \`compareTo()\` | Compares two objects |
| \`Comparator\` | Custom sorting |
| \`compare()\` | Compares two objects externally |
| \`comparing()\` | Sorts using a selected field |
| \`reversed()\` | Reverses sorting order |
| \`thenComparing()\` | Adds a secondary sorting condition |`,
  });
})();
