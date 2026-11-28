(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m01-t04", {
    title: "Topic 4: Type Casting and Type Conversion",
    summary:
      "In this topic, you'll learn how Java converts one data type into another, when Java does it automatically, and when you must do it manually.",
    classHierarchy: {
      type: "hierarchy",
      title: "Wrapper Class Hierarchy (Number & Non-Numeric Wrappers)",
      subtitle: "Numeric wrapper classes extend abstract class Number; Boolean and Character extend Object directly.",
      showPrimitiveLegend: true,
      tiers: [
        {
          nodes: [
            { name: "Object", kind: "class", sub: "java.lang", detail: "Root superclass of all wrapper classes." },
            { name: "Comparable<T>", kind: "interface", sub: "java.lang", detail: "Implemented by all 8 wrapper classes." },
            { name: "Serializable", kind: "interface", sub: "java.io", detail: "Implemented by all 8 wrapper classes." }
          ]
        },
        {
          relation: "extends Object",
          nodes: [
            { name: "Number", kind: "abstract", sub: "java.lang", detail: "Abstract parent of Byte, Short, Integer, Long, Float, Double." },
            { name: "Character", kind: "class", sub: "wraps char", detail: "Extends Object directly." },
            { name: "Boolean", kind: "class", sub: "wraps boolean", detail: "Extends Object directly." }
          ]
        },
        {
          relation: "extends Number",
          nodes: [
            { name: "Byte / Short", kind: "class", sub: "wraps byte / short", detail: "Small integer wrapper classes." },
            { name: "Integer / Long", kind: "class", sub: "wraps int / long", detail: "Common integer wrapper classes (Integer.parseInt, Integer.valueOf)." },
            { name: "Float / Double", kind: "class", sub: "wraps float / double", detail: "Floating-point wrapper classes." }
          ]
        }
      ]
    },
    diagrams: {
      "widening-chain": {
        type: "flow",
        direction: "row",
        title: "Widening conversion",
        steps: [
          { title: "byte" },
          { title: "short" },
          { title: "int" },
          { title: "long" },
          { title: "float" },
          { title: "double", tone: "success" }
        ],
        caption: "Simplified numeric widening path. Java also supports char widening to int, long, float and double."
      }
    },
    markdown: `This is important in Spring Boot because you'll frequently convert data coming from APIs, JSON requests, databases, and user input.

## 1. What is type casting?

Type casting means converting a value from one data type to another.

For example:

\`\`\`java
int number = 100;
double result = number;

System.out.println(result);
\`\`\`

Output:

\`\`\`text
100.0
\`\`\`

Here, Java converted an \`int\` into a \`double\`.

There are two main types of conversion:

### 1. Widening casting (automatic)
Smaller compatible data type → larger data type.

\`\`\`java
int number = 100;
double result = number;
\`\`\`

### 2. Narrowing casting (manual)
Larger data type → smaller data type. Explicit casting required.

\`\`\`java
double price = 99.99;
int result = (int) price;
\`\`\`

## 2. Widening casting – automatic conversion

Java automatically converts a smaller numeric type into a larger compatible numeric type.

The common widening order is:

{{diagram:widening-chain}}

Example:

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int number = 100;
        double decimal = number;

        System.out.println(number);
        System.out.println(decimal);
    }
}
\`\`\`

Output:

\`\`\`text
100
100.0
\`\`\`

Why does this work?

An \`int\` can store whole numbers, while a \`double\` can store whole numbers and decimal values. Java can safely represent this conversion without losing the integer's value.

Another example:

\`\`\`java
int age = 25;
long employeeId = age;

float salary = 45000;
double annualSalary = salary;
\`\`\`

**Remember:** widening is automatic, but it does not guarantee perfect precision for every conversion. For example, a \`long\` converted to \`float\` may lose precision.

## 3. Narrowing casting – manual conversion

Narrowing happens when you convert a larger numeric type into a smaller one. Java requires you to explicitly specify the target type.

Example:

\`\`\`java
public class Main {
    public static void main(String[] args) {

        double price = 99.99;

        int finalPrice = (int) price;

        System.out.println(finalPrice);
    }
}
\`\`\`

Output:

\`\`\`text
99
\`\`\`

Notice something important: Java removed the decimal portion. It did not round \`99.99\` to \`100\`.

Another example:

\`\`\`java
int number = 130;
byte result = (byte) number;

System.out.println(result);
\`\`\`

Output:

\`\`\`text
-126
\`\`\`

Why? A Java \`byte\` can store values only from \`-128\` to \`127\`. The value \`130\` is outside that range, so narrowing causes overflow and wraps around.

**Important:** Narrowing can cause data loss. Use it carefully, especially with prices, financial values, IDs, and measurements.

## 4. Numeric promotion in Java

Sometimes Java automatically converts smaller numeric types during calculations.

For example:

\`\`\`java
byte a = 10;
byte b = 20;

// byte result = a + b; // Compilation error

int result = a + b;

System.out.println(result);
\`\`\`

Output:

\`\`\`text
30
\`\`\`

Why can't we write \`byte result = a + b\`? Because Java promotes \`byte\`, \`short\`, and \`char\` operands to \`int\` during arithmetic operations.

Another example:

\`\`\`java
int a = 10;
double b = 5.5;

double result = a + b;

System.out.println(result);
\`\`\`

Output:

\`\`\`text
15.5
\`\`\`

Java promotes \`a\` to \`double\` before performing the calculation.

## 5. Converting String into numeric types

This is extremely useful in real-world Java applications.

Imagine a user enters their age through a form. The value may arrive as text:

\`\`\`java
String age = "25";
\`\`\`

Use \`Integer.parseInt()\`:

\`\`\`java
public class Main {
    public static void main(String[] args) {

        String age = "25";

        int convertedAge = Integer.parseInt(age);

        System.out.println(convertedAge + 5);
    }
}
\`\`\`

Output:

\`\`\`text
30
\`\`\`

Without conversion, adding 5 to the String would perform concatenation:

\`\`\`java
String age = "25";

System.out.println(age + 5);
\`\`\`

Output:

\`\`\`text
255
\`\`\`

Other useful conversion methods:

| Conversion | Java method |
| --- | --- |
| String → int | \`Integer.parseInt()\` |
| String → double | \`Double.parseDouble()\` |
| String → long | \`Long.parseLong()\` |
| String → float | \`Float.parseFloat()\` |
| String → boolean | \`Boolean.parseBoolean()\` |

Example:

\`\`\`java
String price = "199.99";
String quantity = "3";

double convertedPrice = Double.parseDouble(price);
int convertedQuantity = Integer.parseInt(quantity);

double total = convertedPrice * convertedQuantity;

System.out.println(total);
\`\`\`

Output:

\`\`\`text
599.97
\`\`\`

What happens if the String contains invalid data?

\`\`\`java
String age = "twenty-five";

int result = Integer.parseInt(age);
\`\`\`

This throws a \`NumberFormatException\` at runtime.

In a real application, validate input and handle this exception rather than allowing invalid input to crash your processing.

\`\`\`java
try {
    String age = "twenty-five";
    int result = Integer.parseInt(age);
} catch (NumberFormatException e) {
    System.out.println("Please enter a valid number");
}
\`\`\`

Output:

\`\`\`text
Please enter a valid number
\`\`\`

## 6. parseInt() vs valueOf()

These two methods look similar, but return different types.

\`\`\`java
String number = "100";

int a = Integer.parseInt(number);
Integer b = Integer.valueOf(number);
\`\`\`

| Method | Returns | Meaning |
| --- | --- | --- |
| \`parseInt()\` | \`int\` | Primitive integer |
| \`valueOf()\` | \`Integer\` | Integer wrapper object |

Both can convert a valid numeric String. For most everyday calculations, \`parseInt()\` is convenient. Use \`valueOf()\` when you need an \`Integer\` object, such as when working with collections that cannot store primitive values.

## 7. Converting numbers into String

\`\`\`java
int age = 25;

String result = String.valueOf(age);

System.out.println(result + " years old");
\`\`\`

Output:

\`\`\`text
25 years old
\`\`\`

Other ways:

\`\`\`java
int number = 100;

String a = String.valueOf(number);
String b = Integer.toString(number);
String c = number + "";
\`\`\`

All produce a String containing \`"100"\`. Prefer \`String.valueOf()\` or the relevant wrapper's \`toString()\` method because they make your intention clear.

## 8. Wrapper classes

Java has corresponding wrapper classes for all eight primitive types.

| Primitive | Wrapper class |
| --- | --- |
| \`byte\` | \`Byte\` |
| \`short\` | \`Short\` |
| \`int\` | \`Integer\` |
| \`long\` | \`Long\` |
| \`float\` | \`Float\` |
| \`double\` | \`Double\` |
| \`char\` | \`Character\` |
| \`boolean\` | \`Boolean\` |

Why do wrapper classes exist? Java collections such as \`ArrayList\` work with objects, not primitive types.

This will not compile:

\`\`\`java
// ArrayList<int> numbers;
\`\`\`

But this works:

\`\`\`java
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {

        ArrayList<Integer> numbers = new ArrayList<>();

        numbers.add(10);
        numbers.add(20);

        System.out.println(numbers);
    }
}
\`\`\`

Output:

\`\`\`text
[10, 20]
\`\`\`

Here, \`Integer\` is the wrapper class for \`int\`.

## 9. Autoboxing and unboxing

Java automatically converts between primitives and their wrapper objects.

- **Autoboxing:** primitive → wrapper object.

\`\`\`java
int number = 100;
Integer object = number;
System.out.println(object);
\`\`\`

- **Unboxing:** wrapper object → primitive.

\`\`\`java
Integer object = 100;
int number = object;
System.out.println(number);
\`\`\`

Output:

\`\`\`text
100
\`\`\`

**Important:** Null unboxing can cause \`NullPointerException\`.

\`\`\`java
Integer number = null;

int result = number; // NullPointerException
\`\`\`

Why? Java tries to convert the \`Integer\` object into a primitive \`int\`. But the object is \`null\`, so it cannot extract a value.

In Spring Boot, this matters when a JSON request contains an optional field. For example, an \`Integer\` field can be \`null\`, whereas an \`int\` field cannot hold \`null\`.

## 10. Connection to Spring Boot

Imagine your Employee Management API receives this JSON:

\`\`\`json
{
  "name": "Alex",
  "age": 25,
  "salary": 45000.50
}
\`\`\`

A Java request DTO might look like this:

\`\`\`java
public class EmployeeRequest {

    private String name;
    private Integer age;
    private Double salary;

    // Getters and setters
}
\`\`\`

Spring Boot uses Jackson (by default) to deserialize JSON into Java objects.
- JSON \`name\` becomes a Java \`String\`.
- JSON \`age\` becomes an \`Integer\`.
- JSON \`salary\` becomes a \`Double\`.

**Why use \`Integer\` instead of \`int\`?**

Because an optional \`age\` field can be absent or \`null\`. An \`Integer\` can represent that absence; an \`int\` cannot.

For actual financial calculations, prefer \`BigDecimal\` over \`double\` to avoid floating-point precision problems.

## 11. Interview questions

1. What is the difference between widening and narrowing casting?
2. What happens when you convert double \`99.99\` into \`int\`?
3. Why does \`byte + byte\` produce an \`int\`?
4. What is the difference between \`Integer.parseInt()\` and \`Integer.valueOf()\`?
5. What is a wrapper class?
6. What is autoboxing?
7. What is unboxing?
8. What happens when you unbox a null \`Integer\`?
9. What exception occurs when \`"abc"\` is converted using \`Integer.parseInt()\`?
10. Why might you use \`Integer\` instead of \`int\` in a Spring Boot DTO?

## 12. Practical exercises

### Exercise 1 – Widening

What will be the output?

\`\`\`java
int number = 50;
double result = number;

System.out.println(result);
\`\`\`

### Exercise 2 – Narrowing

What will be the output?

\`\`\`java
double price = 149.99;
int result = (int) price;

System.out.println(result);
\`\`\`

### Exercise 3 – String conversion

Complete the code to convert the String into an integer and print the sum.

\`\`\`java
String a = "100";
String b = "200";

// Write your conversion here

System.out.println(result);
\`\`\`

Expected output:

\`\`\`text
300
\`\`\`

### Exercise 4 – Autoboxing and unboxing

What will be the output?

\`\`\`java
int a = 10;
Integer b = a;

Integer c = 20;
int d = c;

System.out.println(b + d);
\`\`\`

### Exercise 5 – Find the error

What happens when this code executes, and why?

\`\`\`java
Integer number = null;
int result = number;

System.out.println(result);
\`\`\``,
    quiz: {
      title: "Topic 4 quiz",
      questions: [
        {
          prompt: "Which conversion happens automatically in Java?",
          options: ["Narrowing", "Widening", "Both always", "Neither"],
          correct: 1,
          explanation: "Widening conversions between compatible numeric types are automatic."
        },
        {
          prompt: "What is the output of (int) 45.90?",
          options: ["46", "45", "45.90", "Compilation error"],
          correct: 1,
          explanation: "Casting a double to int removes the fractional part; it does not round."
        },
        {
          prompt: "What does Integer.parseInt(\"123\") return?",
          options: ["Integer object", "String", "Primitive int", "Double"],
          correct: 2,
          explanation: "parseInt() returns the primitive int type."
        },
        {
          prompt: "What is autoboxing?",
          options: [
            "Object to primitive",
            "Primitive to wrapper object",
            "String to integer",
            "Double to float"
          ],
          correct: 1,
          explanation: "Autoboxing automatically wraps a primitive value in its corresponding wrapper object."
        },
        {
          prompt: "What happens when a null Integer is unboxed?",
          options: ["Returns 0", "Returns null", "NumberFormatException", "NullPointerException"],
          correct: 3,
          explanation: "Unboxing null requires accessing a value that does not exist, causing NullPointerException."
        }
      ]
    }
  });
})();
