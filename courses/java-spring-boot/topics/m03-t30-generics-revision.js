(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t30", {
    title: "Topic 30 – Generics in Java",
    summary:
      "Generic classes (Box<T>), type parameters (T, E, K, V, N), generic methods, multiple generic parameters (Pair<K, V>), bounded type parameters (<T extends Number>), wildcards (<?>, <? extends>, <? super>, PECS), type erasure, and Spring Boot usage.",
    classHierarchy: {
      type: "hierarchy",
      title: "Generics & Bounded Type Hierarchy (T extends Number)",
      subtitle:
        "Number is an abstract superclass extended by Integer, Double, Float, and Long; Comparable<T>, List<E>, Set<E>, and Map<K, V> are generic interfaces.",
      tiers: [
        {
          nodes: [
            {
              name: "Object",
              kind: "class",
              sub: "java.lang",
              detail: "Root superclass of all Java reference types (what pre-Generics collections stored).",
            },
            {
              name: "Comparable<T>",
              kind: "interface",
              sub: "java.lang",
              detail: "Generic interface implemented by ordered types; used in bounds like <T extends Comparable<T>>.",
            },
            {
              name: "List<E> / Map<K, V>",
              kind: "interface",
              sub: "java.util",
              detail: "Parameterized collection interfaces enforcing compile-time type safety.",
            },
          ],
        },
        {
          relation: "extends Object",
          nodes: [
            {
              name: "Number",
              kind: "abstract",
              sub: "java.lang.Number",
              detail: "Abstract superclass for numeric wrapper classes used with <T extends Number> and List<? extends Number>.",
            },
          ],
        },
        {
          relation: "extends Number · implements Comparable<T>",
          nodes: [
            { name: "Integer", kind: "class", sub: "wrapper for int", detail: "Matches <T extends Number> and <? extends Number>." },
            { name: "Double", kind: "class", sub: "wrapper for double", detail: "Matches <T extends Number> and <? extends Number>." },
            { name: "Float", kind: "class", sub: "wrapper for float", detail: "Matches <T extends Number> and <? extends Number>." },
            { name: "Long", kind: "class", sub: "wrapper for long", detail: "Matches <T extends Number> and <? extends Number>." },
          ],
        },
      ],
    },
    diagrams: {
      "how-generics-work": {
        type: "grid",
        title: "How Generics Work — One Class, Multiple Type-Safe Instances",
        cols: 3,
        items: [
          {
            kicker: "Blueprint",
            title: "Box<T>",
            sub: "T acts as a placeholder type parameter",
            tone: "info",
          },
          {
            kicker: "T = String",
            title: "Box<String>",
            sub: "box1.getValue() returns String directly",
            tone: "accent",
          },
          {
            kicker: "T = Integer",
            title: "Box<Integer>",
            sub: "box2.getValue() returns Integer directly",
            tone: "success",
          },
        ],
      },
    },
    markdown: `Generics are an important Java concept, especially when working with Collections, Spring Boot, and reusable code. Let's understand them with simple examples.

## 1. What are Generics?

Imagine you want to create a box that stores values.

Without Generics, you might use the \`Object\` type:

\`\`\`java
class Box {

    Object value;

    void setValue(Object value) {
        this.value = value;
    }

    Object getValue() {
        return value;
    }
}
\`\`\`

Now let's use it:

\`\`\`java
Box box = new Box();

box.setValue("Hello Java");

String result = (String) box.getValue();

System.out.println(result);
\`\`\`

Output:

\`\`\`text
Hello Java
\`\`\`

Notice this line:

\`\`\`java
String result = (String) box.getValue();
\`\`\`

We need to perform **type casting** because \`getValue()\` returns an \`Object\`.

What if someone accidentally stores an Integer?

\`\`\`java
box.setValue(100);

String result = (String) box.getValue();
\`\`\`

This causes a \`ClassCastException\` at runtime. This is where Generics help us.

**Generics allow us to specify the data type that a class, interface, or method can work with.**

## 2. Understanding Generic Classes

Let's modify our \`Box\` class.

\`\`\`java
class Box<T> {

    T value;

    void setValue(T value) {
        this.value = value;
    }

    T getValue() {
        return value;
    }
}
\`\`\`

What is \`T\`? \`T\` is a type parameter. It acts as a placeholder for a data type.

Now let's use it:

\`\`\`java
public class Main {

    public static void main(String[] args) {

        Box<String> box1 = new Box<>();

        box1.setValue("Hello Java");

        String result = box1.getValue();

        System.out.println(result);

        Box<Integer> box2 = new Box<>();

        box2.setValue(100);

        Integer number = box2.getValue();

        System.out.println(number);
    }
}
\`\`\`

Output:

\`\`\`text
Hello Java
100
\`\`\`

Notice the difference:

\`\`\`java
Box<String> box1 = new Box<>();
Box<Integer> box2 = new Box<>();
\`\`\`

The same class works with different data types. And we don't need explicit type casting.

{{diagram:how-generics-work}}

## 3. Why do we need Generics?

There are three major advantages.

| Advantage | Explanation |
| --- | --- |
| Type safety | Prevents incompatible types from being inserted |
| No unnecessary casting | Values can be retrieved using their specified type |
| Code reusability | One class can work with different data types |

For example:

\`\`\`java
List<String> names = new ArrayList<>();

names.add("Alex");
names.add("David");

// names.add(100); // Compilation error
\`\`\`

Because we declared \`List<String>\`, Java only allows \`String\` values. This is one reason why Collections use Generics.

## 4. Understanding Generic Types

You will commonly see these letters in Java:

| Symbol | Meaning |
| --- | --- |
| \`T\` | Type |
| \`E\` | Element |
| \`K\` | Key |
| \`V\` | Value |
| \`N\` | Number |

These are naming conventions, not fixed Java keywords. You can technically use other names.

For example:

\`\`\`java
List<String> names;
Set<Integer> numbers;
Map<Integer, String> employees;
\`\`\`

Here:
- \`List<String>\` uses \`String\` as its element type.
- \`Set<Integer>\` uses \`Integer\` as its element type.
- \`Map<Integer, String>\` uses \`Integer\` for keys and \`String\` for values.

## 5. Generic Methods

You can also create methods that accept different data types.

Example:

\`\`\`java
public class Main {

    public static <T> void printData(T data) {

        System.out.println(data);
    }

    public static void main(String[] args) {

        printData("Hello");

        printData(100);

        printData(10.5);

        printData(true);
    }
}
\`\`\`

Output:

\`\`\`text
Hello
100
10.5
true
\`\`\`

Let's understand this declaration:

\`\`\`java
public static <T> void printData(T data)
\`\`\`

- \`<T>\` declares a generic type parameter.
- \`T data\` means the method accepts a value of that type.
- Java infers the type from the argument in these calls.

The method can now work with different data types without writing separate methods.

## 6. Multiple Generic Parameters

A class can accept multiple generic types.

Example:

\`\`\`java
class Pair<K, V> {

    K key;
    V value;

    Pair(K key, V value) {
        this.key = key;
        this.value = value;
    }

    void display() {
        System.out.println(key + " : " + value);
    }
}
\`\`\`

Usage:

\`\`\`java
public class Main {

    public static void main(String[] args) {

        Pair<Integer, String> employee =
                new Pair<>(101, "Alex");

        employee.display();
    }
}
\`\`\`

Output:

\`\`\`text
101 : Alex
\`\`\`

This is similar to how a \`Map\` works conceptually:

\`\`\`java
Map<Integer, String> employees = new HashMap<>();
\`\`\`

A \`Map\` uses one type for keys and another for values.

## 7. Bounded Type Parameters

Sometimes you don't want a generic type to accept every possible data type. For example, suppose you want a method that only accepts numbers. You can use \`extends\`.

\`\`\`java
public class Main {

    public static <T extends Number> void printNumber(T number) {

        System.out.println(number);
    }

    public static void main(String[] args) {

        printNumber(100);

        printNumber(10.5);

        printNumber(50.5f);

        // printNumber("Hello"); // Compilation error
    }
}
\`\`\`

Why does this work? Because \`Integer\`, \`Double\`, and \`Float\` extend the \`Number\` class. But \`String\` does not.

The declaration:

\`\`\`java
<T extends Number>
\`\`\`

means \`T\` must be \`Number\` or one of its subclasses.

> **Important:** In Generics, \`extends\` can also be used with interfaces. For example: \`<T extends Comparable<T>>\` restricts \`T\` to types implementing \`Comparable<T>\`.

## 8. Wildcards (?) in Generics

Now let's understand something you will frequently encounter in Java.

A wildcard \`?\` represents an unknown type.

Consider:

\`\`\`java
List<Integer> numbers = new ArrayList<>();
\`\`\`

Can you pass this list to a method accepting \`List<Number>\`? No. Even though \`Integer\` extends \`Number\`, \`List<Integer>\` is not a subtype of \`List<Number>\`.

This is called **invariance** in Generics. Java provides wildcards to handle such situations.

### A. Unbounded Wildcard (\`?\`)

\`\`\`java
public static void printList(List<?> list) {

    for (Object item : list) {
        System.out.println(item);
    }
}
\`\`\`

This method can accept:

\`\`\`java
List<String>
List<Integer>
List<Double>
\`\`\`

Because \`?\` means an unknown type. You can safely read elements as \`Object\`, but you generally cannot add elements to this list (except \`null\`).

### B. Upper Bounded Wildcard (\`? extends Number\`)

\`\`\`java
public static void printNumbers(List<? extends Number> numbers) {

    for (Number number : numbers) {
        System.out.println(number);
    }
}
\`\`\`

This accepts:

\`\`\`java
List<Integer>
List<Double>
List<Float>
\`\`\`

It allows you to read elements as \`Number\`. But you cannot safely add an \`Integer\` or \`Double\` because the actual list type is unknown.

### C. Lower Bounded Wildcard (\`? super Integer\`)

\`\`\`java
public static void addNumbers(List<? super Integer> numbers) {

    numbers.add(10);
    numbers.add(20);
}
\`\`\`

This accepts:

\`\`\`java
List<Integer>
List<Number>
List<Object>
\`\`\`

You can safely add \`Integer\` values. However, when reading elements, the safe general type is \`Object\`.

### Understanding all three

| Wildcard | Meaning | Main use |
| --- | --- | --- |
| \`<?>\` | Any unknown type | Read values generically |
| \`<? extends Number>\` | Number or its subclasses | Read numeric values |
| \`<? super Integer>\` | Integer or its parent types | Add Integer values |

> **Remember: PECS** — **Producer Extends:** If a structure produces values for you to read, consider \`extends\`. **Consumer Super:** If a structure consumes values you want to add, consider \`super\`.

This principle is commonly called **PECS**.

## 9. Generics in Spring Boot

Generics are everywhere in Spring Boot. Let's look at a few common examples.

**Example 1 – Repository**

\`\`\`java
public interface EmployeeRepository
        extends JpaRepository<Employee, Long> {
}
\`\`\`

Here:
- \`Employee\` represents the entity type.
- \`Long\` represents the primary key type.

Spring Data JPA uses these types to provide reusable repository methods.

**Example 2 – ResponseEntity**

\`\`\`java
@GetMapping("/employees")
public ResponseEntity<List<Employee>> getEmployees() {

    List<Employee> employees = employeeService.getEmployees();

    return ResponseEntity.ok(employees);
}
\`\`\`

Here, \`ResponseEntity<List<Employee>>\` tells Java that the response contains a list of employees.

**Example 3 – Optional**

\`\`\`java
Optional<Employee> employee =
        employeeRepository.findById(101L);
\`\`\`

\`Optional<Employee>\` represents a potentially missing \`Employee\` result.

These examples show how Generics help Spring Boot build reusable, type-safe APIs.

## 10. Important Interview Questions

**Q1. What are Generics in Java?**
Generics allow classes, interfaces, and methods to work with different data types while maintaining compile-time type safety.

**Q2. Why do we use Generics?**
To improve type safety, reduce explicit casting, and create reusable code.

**Q3. What is the difference between \`T\` and \`?\`?**
- \`T\` is a named type parameter.
- \`?\` is a wildcard representing an unknown type.

**Q4. What does \`? extends Number\` mean?**
It accepts \`Number\` or any subclass of \`Number\`.

**Q5. What does \`? super Integer\` mean?**
It accepts \`Integer\` or any superclass of \`Integer\`.

**Q6. Can we use primitive types in Generics?**
No. Generics work with reference types.

Use:

\`\`\`java
List<Integer> numbers;
\`\`\`

Not:

\`\`\`java
List<int> numbers; // Invalid
\`\`\`

**Q7. What is type erasure?**
Java implements Generics using type erasure. Generic type information is largely removed during compilation, with necessary casts and runtime checks inserted by the compiler. This is why you cannot directly create \`new T()\` or \`new List<String>[10]\`.

## 11. Practical Exercises

Try these five exercises.

### Exercise 1 – Generic Class
Create a generic class named \`Container<T>\` that:
- Stores one value.
- Has a setter method.
- Has a getter method.

Test it with \`String\` and \`Integer\`.

### Exercise 2 – Generic Method
Create a generic method that accepts any data type and prints it. Test it with:

\`\`\`text
Java
100
10.5
true
\`\`\`

### Exercise 3 – Multiple Types
Create a generic class \`Student<K, V>\` where:
- \`K\` represents student ID.
- \`V\` represents student name.

Create an object with ID \`101\` and name \`Alex\`.

### Exercise 4 – Bounded Types
Why does this method accept \`Integer\` and \`Double\` but reject \`String\`?

\`\`\`java
public static <T extends Number> void display(T value) {
    System.out.println(value);
}
\`\`\`

### Exercise 5 – Wildcards
Explain the difference between:

\`\`\`java
List<? extends Number>
\`\`\`

and

\`\`\`java
List<? super Integer>
\`\`\`

## Topic 30 – Quick Revision

| Concept | Remember |
| --- | --- |
| Generics | Type-safe reusable code |
| \`<T>\` | Generic type parameter |
| \`<K, V>\` | Multiple type parameters |
| \`<T extends Number>\` | Bounded type |
| \`<?>\` | Unknown type |
| \`<? extends Number>\` | Producer |
| \`<? super Integer>\` | Consumer |
| Type erasure | Generic type information largely removed at runtime |`,
  });
})();
