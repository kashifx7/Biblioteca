(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m01-t06", {
    title: "Topic 6: Conditional Statements in Java",
    summary:
      "Conditional statements allow your program to make decisions based on conditions — if, if-else, if-else-if, nested if, switch, and Java 14+ switch expressions.",
    markdown: `Conditional statements allow your program to make decisions based on conditions.

For example, in an Employee Management application:
- If employee salary is greater than 50,000, approve a bonus.
- If employee experience is less than 2 years, reject eligibility.
- If employee status is active, allow access.
- Otherwise, deny access.

Java provides several ways to implement these decisions: \`if\`, \`if-else\`, \`if-else-if\`, Nested \`if\`, \`switch\`, and Modern \`switch\` expressions.

## 1. The if statement

The \`if\` statement executes a block of code only when a condition is \`true\`.

\`\`\`java
if (condition) {
    // Code executes if condition is true
}
\`\`\`

Example:

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int age = 22;

        if (age >= 18) {
            System.out.println("You are eligible to vote");
        }
    }
}
\`\`\`

Output:

\`\`\`text
You are eligible to vote
\`\`\`

What happens if \`age\` is 15? Nothing is printed because the condition is \`false\`.

**Important:** Java conditions must evaluate to a boolean (\`true\` or \`false\`). Unlike some other languages, Java does not allow this:

\`\`\`java
// Invalid Java
if (age) {
    System.out.println("Eligible");
}
\`\`\`

## 2. The if-else statement

Use \`if-else\` when you want to execute one block if a condition is \`true\` and another if it is \`false\`.

\`\`\`java
int age = 16;

if (age >= 18) {
    System.out.println("Adult");
} else {
    System.out.println("Minor");
}
\`\`\`

Output:

\`\`\`text
Minor
\`\`\`

Only one block executes.

## 3. The if-else-if ladder

Use this when you have multiple possible conditions.

Example: Employee performance rating.

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int score = 85;

        if (score >= 90) {
            System.out.println("Excellent");
        } else if (score >= 75) {
            System.out.println("Very Good");
        } else if (score >= 60) {
            System.out.println("Good");
        } else if (score >= 40) {
            System.out.println("Average");
        } else {
            System.out.println("Needs Improvement");
        }
    }
}
\`\`\`

Output:

\`\`\`text
Very Good
\`\`\`

How does Java execute this?
1. Checks whether \`score >= 90\`. False.
2. Checks whether \`score >= 75\`. True.
3. Executes \`Very Good\`.
4. Skips all remaining conditions.

**Important:** Java checks conditions from top to bottom and executes the first matching block. The order of conditions matters.

For example, this is incorrect:

\`\`\`java
int score = 95;

if (score >= 40) {
    System.out.println("Average");
} else if (score >= 90) {
    System.out.println("Excellent");
}
\`\`\`

Output:

\`\`\`text
Average
\`\`\`

Why? Because \`95 >= 40\` is already \`true\`, so Java never reaches the second condition. Always arrange overlapping conditions from the most restrictive to the least restrictive.

## 4. Nested if statements

An \`if\` statement inside another \`if\` statement is called a nested \`if\`.

Example: Employee access validation.

\`\`\`java
public class Main {
    public static void main(String[] args) {

        boolean isEmployee = true;
        boolean isActive = true;

        if (isEmployee) {

            if (isActive) {
                System.out.println("Access Granted");
            } else {
                System.out.println("Employee is inactive");
            }

        } else {
            System.out.println("Not an employee");
        }
    }
}
\`\`\`

Output:

\`\`\`text
Access Granted
\`\`\`

You can also write this using logical operators:

\`\`\`java
if (isEmployee && isActive) {
    System.out.println("Access Granted");
}
\`\`\`

Use nested conditions when the second check logically depends on the first. For simpler conditions, combining them may be clearer.

## 5. The switch statement

A \`switch\` statement is useful when you need to compare one variable against several fixed values.

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int department = 2;

        switch (department) {

            case 1:
                System.out.println("IT");
                break;

            case 2:
                System.out.println("HR");
                break;

            case 3:
                System.out.println("Finance");
                break;

            default:
                System.out.println("Unknown Department");
        }
    }
}
\`\`\`

Output:

\`\`\`text
HR
\`\`\`

- \`switch\`: Defines the value to check.
- \`case\`: Defines a possible matching value.
- \`break\`: Exits the switch statement.
- \`default\`: Executes when no case matches.

### Why is break important?

\`\`\`java
int number = 2;

switch (number) {

    case 1:
        System.out.println("One");

    case 2:
        System.out.println("Two");

    case 3:
        System.out.println("Three");

    default:
        System.out.println("Default");
}
\`\`\`

Output:

\`\`\`text
Two
Three
Default
\`\`\`

Why? Because without \`break\`, Java continues executing subsequent cases. This is called **fall-through**.

## 6. Multiple cases in switch

\`\`\`java
int day = 6;

switch (day) {

    case 1:
    case 2:
    case 3:
    case 4:
    case 5:
        System.out.println("Weekday");
        break;

    case 6:
    case 7:
        System.out.println("Weekend");
        break;

    default:
        System.out.println("Invalid day");
}
\`\`\`

Output:

\`\`\`text
Weekend
\`\`\`

## 7. Modern switch expressions (Java 14+)

Modern Java provides a cleaner switch syntax using \`->\`.

\`\`\`java
int day = 2;

String result = switch (day) {

    case 1 -> "Monday";
    case 2 -> "Tuesday";
    case 3 -> "Wednesday";
    case 4 -> "Thursday";
    case 5 -> "Friday";
    case 6 -> "Saturday";
    case 7 -> "Sunday";

    default -> "Invalid day";
};

System.out.println(result);
\`\`\`

Output:

\`\`\`text
Tuesday
\`\`\`

Advantages:
- No need for \`break\`.
- Less boilerplate code.
- Can return a value directly.
- No accidental fall-through between arrow cases.

## 8. When should you use if-else vs switch?

| Situation | Recommended |
| --- | --- |
| Check whether salary is above a threshold | \`if-else\` |
| Check multiple ranges of marks | \`if-else-if\` |
| Check employee active/inactive status | \`if-else\` or \`switch\` |
| Check fixed department codes | \`switch\` |
| Check multiple complex conditions | \`if-else\` |
| Return a value based on a fixed option | Switch expression |

**Remember:** \`switch\` is generally best for fixed alternatives. \`if-else\` is more flexible for ranges and complex boolean conditions.

## 9. Real-world Spring Boot example

Imagine an Employee Management API. You receive an employee's status and want to determine what action to perform.

\`\`\`java
public class EmployeeService {

    public String processEmployee(String status) {

        if (status == null) {
            return "Invalid employee status";
        }

        switch (status.toUpperCase()) {

            case "ACTIVE":
                return "Employee can access the system";

            case "INACTIVE":
                return "Employee access is disabled";

            case "ON_LEAVE":
                return "Employee is currently on leave";

            default:
                return "Unknown employee status";
        }
    }
}
\`\`\`

Notice the \`null\` check before calling \`toUpperCase()\`. Without it, a \`null\` status would cause a \`NullPointerException\`.

## 10. Interview questions

1. What is the difference between \`if-else\` and \`switch\`?
2. What happens when multiple \`if\` conditions are true?
3. Why is the order of conditions important in an \`if-else-if\` ladder?
4. What is a nested \`if\` statement?
5. What is the purpose of \`break\` in a \`switch\` statement?
6. What is fall-through in Java?
7. What is the purpose of \`default\` in \`switch\`?
8. What is the difference between traditional \`switch\` and modern \`switch\` expressions?
9. Can a \`switch\` expression return a value?
10. Why should you check for \`null\` before calling methods on a \`String\`?

## 11. Practical exercises

### Exercise 1 – Positive, negative or zero
Write a Java program that checks whether a number is Positive, Negative, or Zero using \`if-else-if\`.

### Exercise 2 – Employee bonus
Given:

\`\`\`java
int experience = 4;
double salary = 50000;
\`\`\`

Write a condition: Experience greater than or equal to 3 AND salary greater than or equal to 40,000 → \`Bonus Approved\`, otherwise → \`Bonus Rejected\`.

### Exercise 3 – Grade calculator
Given \`int marks = 82;\`, use an \`if-else-if\` ladder:

| Marks | Grade |
| --- | --- |
| 90–100 | A |
| 80–89 | B |
| 70–79 | C |
| 60–69 | D |
| Below 60 | Fail |

Also handle marks below 0 or above 100 as invalid.

### Exercise 4 – Day of the week
Given \`int day = 5;\`, use a traditional \`switch\` statement to print the day name.

### Exercise 5 – Simple calculator
Given \`int a = 20; int b = 10; char operator = '*';\`, use a \`switch\` statement to perform \`+\`, \`-\`, \`*\`, \`/\`, print the result, and handle division by zero and invalid operators.`,
    quiz: {
      title: "Topic 6 quiz",
      questions: [
        {
          prompt: "Which statement executes only when a condition is true?",
          options: ["switch", "if", "break", "default"],
          correct: 1,
          explanation: "An if statement executes its block when its boolean condition is true."
        },
        {
          prompt: "What happens if you omit break in a traditional switch case?",
          options: [
            "Compilation always fails",
            "The program stops",
            "Execution can fall through to subsequent cases",
            "Default executes immediately"
          ],
          correct: 2,
          explanation: "Without break, execution can continue into later cases."
        },
        {
          prompt: "Which is better for checking salary >= 50000?",
          options: ["switch", "if-else", "default", "break"],
          correct: 1,
          explanation: "if-else handles numeric ranges and comparisons naturally."
        },
        {
          prompt: "Which Java version introduced switch expressions as a permanent feature?",
          options: ["Java 8", "Java 11", "Java 14", "Java 17"],
          correct: 2,
          explanation: "Switch expressions became permanent in Java 14."
        },
        {
          prompt: "What happens if you call toUpperCase() on a null String?",
          options: ["Returns empty String", "Returns null", "NullPointerException", "Compilation error"],
          correct: 2,
          explanation: "Calling an instance method on null causes NullPointerException."
        }
      ]
    }
  });
})();
