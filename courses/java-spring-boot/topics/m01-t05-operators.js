(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m01-t05", {
    title: "Topic 5: Operators and Expressions in Java",
    summary:
      "Operators are symbols that perform operations on variables and values — arithmetic, assignment, relational, logical, unary, ternary, and operator precedence.",
    markdown: `Operators are symbols that perform operations on variables and values.

For example:

\`\`\`java
int a = 10;
int b = 5;

int result = a + b;

System.out.println(result);
\`\`\`

Output:

\`\`\`text
15
\`\`\`

Here:
- \`a\` and \`b\` are operands.
- \`+\` is an operator.
- \`a + b\` is an expression.
- \`result\` stores the evaluated value.

Java has several categories of operators.

## 1. Arithmetic operators

These operators perform mathematical calculations.

| Operator | Meaning | Example | Result |
| --- | --- | --- | --- |
| \`+\` | Addition | \`10 + 5\` | \`15\` |
| \`-\` | Subtraction | \`10 - 5\` | \`5\` |
| \`*\` | Multiplication | \`10 * 5\` | \`50\` |
| \`/\` | Division | \`10 / 5\` | \`2\` |
| \`%\` | Modulus (remainder) | \`10 % 3\` | \`1\` |

Example:

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int a = 10;
        int b = 3;

        System.out.println(a + b);
        System.out.println(a - b);
        System.out.println(a * b);
        System.out.println(a / b);
        System.out.println(a % b);
    }
}
\`\`\`

Output:

\`\`\`text
13
7
30
3
1
\`\`\`

### Important: Integer division

\`\`\`java
System.out.println(10 / 3);
\`\`\`

Output:

\`\`\`text
3
\`\`\`

Java discards the decimal part when both operands are integers. To get a decimal result:

\`\`\`java
System.out.println(10.0 / 3);
\`\`\`

Output:

\`\`\`text
3.3333333333333335
\`\`\`

### Where is modulus used?

The modulus operator \`%\` is especially useful for checking whether a number is even or odd.

\`\`\`java
int number = 10;

if (number % 2 == 0) {
    System.out.println("Even");
} else {
    System.out.println("Odd");
}
\`\`\`

Output:

\`\`\`text
Even
\`\`\`

## 2. Assignment operators

Assignment operators assign or update values in variables.

| Operator | Example | Equivalent |
| --- | --- | --- |
| \`=\` | \`a = 10\` | Assign 10 |
| \`+=\` | \`a += 5\` | \`a = a + 5\` |
| \`-=\` | \`a -= 5\` | \`a = a - 5\` |
| \`*=\` | \`a *= 5\` | \`a = a * 5\` |
| \`/=\` | \`a /= 5\` | \`a = a / 5\` |
| \`%=\` | \`a %= 3\` | \`a = a % 3\` |

Example:

\`\`\`java
int number = 10;

number += 5;
System.out.println(number);

number *= 2;
System.out.println(number);

number -= 10;
System.out.println(number);
\`\`\`

Output:

\`\`\`text
15
30
20
\`\`\`

Think of compound assignment as a shortcut for updating an existing variable.

## 3. Relational operators

Relational operators compare two values and return a boolean: \`true\` or \`false\`.

| Operator | Meaning |
| --- | --- |
| \`==\` | Equal to |
| \`!=\` | Not equal to |
| \`>\` | Greater than |
| \`<\` | Less than |
| \`>=\` | Greater than or equal to |
| \`<=\` | Less than or equal to |

Example:

\`\`\`java
int age = 25;

System.out.println(age > 18);
System.out.println(age < 18);
System.out.println(age == 25);
System.out.println(age != 25);
\`\`\`

Output:

\`\`\`text
true
false
true
false
\`\`\`

**Important:** Do not confuse \`=\` with \`==\`.
- \`=\` assigns a value.
- \`==\` compares values (for primitives) or reference identity (for objects).

## 4. Logical operators

Logical operators combine multiple conditions.

| Operator | Meaning | Example |
| --- | --- | --- |
| \`&&\` | AND | Both conditions must be true |
| \`\\|\\|\` | OR | At least one condition must be true |
| \`!\` | NOT | Reverses the boolean result |

Example:

\`\`\`java
int age = 25;
boolean hasId = true;

System.out.println(age >= 18 && hasId);
System.out.println(age >= 18 || hasId);
System.out.println(!hasId);
\`\`\`

Output:

\`\`\`text
true
true
false
\`\`\`

### Understanding AND (\`&&\`)

| Condition A | Condition B | A && B |
| --- | --- | --- |
| true | true | true |
| true | false | false |
| false | true | false |
| false | false | false |

### Understanding OR (\`||\`)

| Condition A | Condition B | A \\|\\| B |
| --- | --- | --- |
| true | true | true |
| true | false | true |
| false | true | true |
| false | false | false |

### Understanding NOT (\`!\`)

\`\`\`java
boolean active = true;

System.out.println(!active);
\`\`\`

Output:

\`\`\`text
false
\`\`\`

### Short-circuit evaluation

With \`&&\`, if the first condition is \`false\`, Java doesn't evaluate the second condition.
With \`||\`, if the first condition is \`true\`, Java doesn't evaluate the second condition.

\`\`\`java
int number = 10;

if (number < 5 && ++number > 10) {
    System.out.println("Matched");
}

System.out.println(number);
\`\`\`

Output:

\`\`\`text
10
\`\`\`

Why? \`number < 5\` is false, so Java skips \`++number > 10\`. This is called short-circuit evaluation.

## 5. Unary operators

| Operator | Meaning |
| --- | --- |
| \`+\` | Positive value |
| \`-\` | Negative value |
| \`++\` | Increment by 1 |
| \`--\` | Decrement by 1 |
| \`!\` | Logical NOT |

\`\`\`java
int number = 10;

number++;
System.out.println(number);

number--;
System.out.println(number);
\`\`\`

Output:

\`\`\`text
11
10
\`\`\`

### Pre-increment vs post-increment

- **Pre-increment (\`++a\`):** Increment first, then use the value.

\`\`\`java
int a = 10;
System.out.println(++a);
\`\`\`

Output:

\`\`\`text
11
\`\`\`

- **Post-increment (\`a++\`):** Use the current value first, then increment.

\`\`\`java
int a = 10;
System.out.println(a++);
System.out.println(a);
\`\`\`

Output:

\`\`\`text
10
11
\`\`\`

## 6. Ternary operator

The ternary operator is a shorter way to write a simple \`if-else\` expression.

\`\`\`java
condition ? valueIfTrue : valueIfFalse;
\`\`\`

Example:

\`\`\`java
int age = 20;

String result = age >= 18 ? "Adult" : "Minor";

System.out.println(result);
\`\`\`

Output:

\`\`\`text
Adult
\`\`\`

Equivalent \`if-else\`:

\`\`\`java
int age = 20;
String result;

if (age >= 18) {
    result = "Adult";
} else {
    result = "Minor";
}
\`\`\`

Use ternary for simple decisions. Avoid deeply nested ternary expressions because they become difficult to read.

## 7. Operator precedence

Operator precedence determines which operation Java performs first.

\`\`\`java
int result = 10 + 5 * 2;

System.out.println(result);
\`\`\`

Output:

\`\`\`text
20
\`\`\`

Why not 30? Because multiplication has higher precedence than addition (\`5 * 2 = 10\`, then \`10 + 10 = 20\`).

| Priority | Operators |
| --- | --- |
| 1 | \`()\` |
| 2 | Unary \`++\`, \`--\`, \`!\` |
| 3 | \`*\`, \`/\`, \`%\` |
| 4 | \`+\`, \`-\` |
| 5 | \`<\`, \`>\`, \`<=\`, \`>=\` |
| 6 | \`==\`, \`!=\` |
| 7 | \`&&\` |
| 8 | \`\\|\\|\` |
| 9 | Ternary \`?:\` |
| 10 | Assignment \`=\`, \`+=\`, etc. |

Use parentheses when the intended order isn't obvious:

\`\`\`java
int result = (10 + 5) * 2;

System.out.println(result);
\`\`\`

Output:

\`\`\`text
30
\`\`\`

## 8. Real-world example: Employee bonus eligibility

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int experience = 3;
        double salary = 45000;
        boolean performanceGood = true;

        boolean eligible =
                experience >= 2 &&
                salary >= 40000 &&
                performanceGood;

        System.out.println("Bonus eligible: " + eligible);
    }
}
\`\`\`

Output:

\`\`\`text
Bonus eligible: true
\`\`\`

This is similar to business rules you might implement in a Spring Boot service.

## 9. Interview questions

1. What is the difference between \`=\` and \`==\`?
2. What is the difference between \`/\` and \`%\`?
3. What is the difference between \`&&\` and \`&\`?
4. Explain short-circuit evaluation.
5. What is the difference between pre-increment and post-increment?
6. What is the ternary operator?
7. What is operator precedence?
8. What is the output of \`10 / 3\` when both operands are integers?
9. Can logical operators work with non-boolean values in Java?
10. Why should we avoid deeply nested ternary expressions?

## 10. Practical exercises

### Exercise 1 – Arithmetic

\`\`\`java
int a = 20;
int b = 6;

System.out.println(a / b);
System.out.println(a % b);
\`\`\`

What is the output?

### Exercise 2 – Assignment

\`\`\`java
int x = 10;

x += 5;
x *= 2;
x -= 4;

System.out.println(x);
\`\`\`

### Exercise 3 – Increment

\`\`\`java
int a = 5;

System.out.println(a++);
System.out.println(++a);
System.out.println(a);
\`\`\`

### Exercise 4 – Logical operators

\`\`\`java
int age = 22;
boolean hasLicense = true;

System.out.println(age >= 18 && hasLicense);
System.out.println(age < 18 || hasLicense);
System.out.println(!(age >= 18));
\`\`\`

### Exercise 5 – Ternary

Write a ternary expression that checks whether a number is even or odd. For example, if \`number = 7\`, the output should be \`Odd\`.`,
    quiz: {
      title: "Topic 5 quiz",
      questions: [
        {
          prompt: "What is the output of 10 / 3 when both operands are int?",
          options: ["3.33", "3", "4", "Compilation error"],
          correct: 1,
          explanation: "Integer division removes the fractional part."
        },
        {
          prompt: "What does 10 % 3 return?",
          options: ["3", "0", "1", "10"],
          correct: 2,
          explanation: "Modulus returns the remainder, which is 1."
        },
        {
          prompt: "What is the difference between ++a and a++?",
          options: [
            "No difference",
            "Pre-increment increments before use; post-increment after use",
            "Post-increment increments before use",
            "Both decrement"
          ],
          correct: 1,
          explanation: "Pre-increment updates first; post-increment uses the old value first."
        },
        {
          prompt: "When does a && b skip evaluating b?",
          options: ["When a is true", "When a is false", "Never", "When b is true"],
          correct: 1,
          explanation: "AND short-circuits when the first operand is false."
        },
        {
          prompt: "Which operator is used for a simple conditional expression?",
          options: ["&&", "||", "?:", "!="],
          correct: 2,
          explanation: "The ternary operator uses condition ? trueValue : falseValue."
        }
      ]
    }
  });
})();
