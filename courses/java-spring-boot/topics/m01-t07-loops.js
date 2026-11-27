(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m01-t07", {
    title: "Topic 7: Loops in Java",
    summary:
      "Loops allow you to execute a block of code repeatedly without writing the same statements again and again — for, while, do-while, enhanced for-each, break, continue, and nested loops.",
    diagrams: {
      "for-loop-flow": {
        type: "flow",
        direction: "row",
        title: "For loop execution",
        steps: [
          { title: "Initialize i = 1", tone: "info" },
          { title: "Check i <= 5", tone: "accent" },
          { title: "Execute body" },
          { title: "Increment i++" },
          { title: "Repeat / Exit at i = 6", tone: "success" }
        ]
      }
    },
    markdown: `Loops allow you to execute a block of code repeatedly without writing the same statements again and again.

For example, suppose you want to print numbers from 1 to 100. Without a loop, you would need 100 print statements. With a loop, you can do it in just a few lines.

Java provides four commonly used loop constructs:
- \`for\` loop
- \`while\` loop
- \`do-while\` loop
- Enhanced \`for\` loop (\`for-each\`)

## 1. For loop

A \`for\` loop is useful when you know how many times you want to execute something.

\`\`\`java
for (initialization; condition; update) {
    // Code to execute
}
\`\`\`

Example:

\`\`\`java
public class Main {
    public static void main(String[] args) {

        for (int i = 1; i <= 5; i++) {
            System.out.println(i);
        }
    }
}
\`\`\`

Output:

\`\`\`text
1
2
3
4
5
\`\`\`

### Let's understand each part

\`\`\`java
for (int i = 1; i <= 5; i++)
\`\`\`

| Part | Meaning |
| --- | --- |
| \`int i = 1\` | Initialization – start at 1 |
| \`i <= 5\` | Condition – continue while true |
| \`i++\` | Update – increment after each iteration |

{{diagram:for-loop-flow}}

### Example: Print even numbers

\`\`\`java
for (int i = 2; i <= 10; i += 2) {
    System.out.println(i);
}
\`\`\`

Output:

\`\`\`text
2
4
6
8
10
\`\`\`

Here, \`i += 2\` increases the value by 2 each time.

### Example: Calculate the sum of numbers

\`\`\`java
int sum = 0;

for (int i = 1; i <= 5; i++) {
    sum = sum + i;
}

System.out.println("Total: " + sum);
\`\`\`

Output:

\`\`\`text
Total: 15
\`\`\`

Calculation: \`0 + 1 = 1\`, \`1 + 2 = 3\`, \`3 + 3 = 6\`, \`6 + 4 = 10\`, \`10 + 5 = 15\`.

## 2. While loop

A \`while\` loop is useful when you don't know exactly how many times a loop should execute. It continues running as long as its condition is \`true\`.

\`\`\`java
while (condition) {
    // Code to execute
}
\`\`\`

Example:

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int i = 1;

        while (i <= 5) {
            System.out.println(i);
            i++;
        }
    }
}
\`\`\`

Output:

\`\`\`text
1
2
3
4
5
\`\`\`

Notice the difference from the \`for\` loop:
- Initialization happens before the loop.
- Condition is checked before every iteration.
- Increment happens inside the loop.

### Real-world example: Processing messages

\`\`\`java
int messagesRemaining = 3;

while (messagesRemaining > 0) {

    System.out.println("Processing message");

    messagesRemaining--;
}
\`\`\`

Output:

\`\`\`text
Processing message
Processing message
Processing message
\`\`\`

### Important: Infinite loop

\`\`\`java
int i = 1;

while (i <= 5) {
    System.out.println(i);
}
\`\`\`

This creates an infinite loop because \`i\` is never incremented. Always make sure your loop has a way to reach its termination condition.

## 3. Do-while loop

A \`do-while\` loop executes **at least once**, even if its condition is \`false\`.

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int i = 1;

        do {
            System.out.println(i);
            i++;
        } while (i <= 5);
    }
}
\`\`\`

Output:

\`\`\`text
1
2
3
4
5
\`\`\`

### Difference between while and do-while

\`\`\`java
int i = 10;

while (i <= 5) {
    System.out.println("While executed");
}

do {
    System.out.println("Do-while executed");
} while (i <= 5);
\`\`\`

Output:

\`\`\`text
Do-while executed
\`\`\`

Why? \`while\` checks the condition first, so its body never runs. \`do-while\` executes the body first and checks the condition afterward.

**Real-world analogy:** A menu-driven program may need to display the menu at least once before checking whether the user wants to continue.

## 4. Enhanced for loop (for-each)

The enhanced \`for\` loop is used to iterate over arrays and collections. You don't need to manage an index manually.

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int[] numbers = {10, 20, 30, 40, 50};

        for (int number : numbers) {
            System.out.println(number);
        }
    }
}
\`\`\`

Output:

\`\`\`text
10
20
30
40
50
\`\`\`

### Example with employee names

\`\`\`java
String[] employees = {"Alex", "David", "John"};

for (String employee : employees) {
    System.out.println(employee);
}
\`\`\`

Output:

\`\`\`text
Alex
David
John
\`\`\`

### Enhanced for loop with ArrayList

\`\`\`java
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {

        ArrayList<String> employees = new ArrayList<>();

        employees.add("Alex");
        employees.add("David");
        employees.add("John");

        for (String employee : employees) {
            System.out.println(employee);
        }
    }
}
\`\`\`

Output:

\`\`\`text
Alex
David
John
\`\`\`

**Limitation:** An enhanced \`for\` loop is convenient for reading elements, but it doesn't directly give you the index. For index-based access or certain modifications, use a traditional loop or an iterator.

## 5. Break statement

The \`break\` statement immediately terminates the loop.

\`\`\`java
for (int i = 1; i <= 10; i++) {

    if (i == 5) {
        break;
    }

    System.out.println(i);
}
\`\`\`

Output:

\`\`\`text
1
2
3
4
\`\`\`

**Real-world example:** Stop searching after finding the employee you're looking for.

## 6. Continue statement

The \`continue\` statement skips the current iteration and moves to the next iteration.

\`\`\`java
for (int i = 1; i <= 5; i++) {

    if (i == 3) {
        continue;
    }

    System.out.println(i);
}
\`\`\`

Output:

\`\`\`text
1
2
4
5
\`\`\`

### Break vs Continue

| Break | Continue |
| --- | --- |
| Terminates the loop | Skips current iteration |
| No further iterations | Next iteration continues |
| Exits the loop | Remains inside the loop |

## 7. Nested loops

A loop inside another loop is called a nested loop.

\`\`\`java
public class Main {
    public static void main(String[] args) {

        for (int i = 1; i <= 3; i++) {

            for (int j = 1; j <= 2; j++) {

                System.out.println("i = " + i + ", j = " + j);
            }
        }
    }
}
\`\`\`

Output:

\`\`\`text
i = 1, j = 1
i = 1, j = 2
i = 2, j = 1
i = 2, j = 2
i = 3, j = 1
i = 3, j = 2
\`\`\`

Total executions = \`3 × 2 = 6\`.

### Example: Print a star pattern

\`\`\`java
for (int i = 1; i <= 4; i++) {

    for (int j = 1; j <= i; j++) {
        System.out.print("* ");
    }

    System.out.println();
}
\`\`\`

Output:

\`\`\`text
*
* *
* * *
* * * *
\`\`\`

## 8. Which loop should you use?

| Loop | Best use case |
| --- | --- |
| \`for\` | Known number of iterations |
| \`while\` | Repeat until a condition changes |
| \`do-while\` | Must execute at least once |
| Enhanced \`for\` | Read every element of an array or collection |

## 9. Interview questions

1. What is the difference between \`for\` and \`while\`?
2. What is the difference between \`while\` and \`do-while\`?
3. What is an infinite loop?
4. What is the difference between \`break\` and \`continue\`?
5. What is an enhanced \`for\` loop?
6. Can we use a \`for-each\` loop with an \`ArrayList\`?
7. What is a nested loop?
8. How many times does an inner loop execute in a nested loop?
9. Can a \`break\` statement be used outside a loop?
10. Which loop guarantees at least one execution?

## 10. Practical exercises

### Exercise 1 – Print numbers
Use a \`for\` loop to print numbers from 1 to 10.

Expected output:

\`\`\`text
1 2 3 4 5 6 7 8 9 10
\`\`\`

### Exercise 2 – Sum of numbers
Calculate the sum of numbers from 1 to 100 using a loop.

Expected output:

\`\`\`text
5050
\`\`\`

### Exercise 3 – Multiplication table
Given \`int number = 5;\`, print its multiplication table from 1 to 10 (\`5 x 1 = 5\` ... \`5 x 10 = 50\`).

### Exercise 4 – Break and continue
Predict the output:

\`\`\`java
for (int i = 1; i <= 10; i++) {

    if (i == 3) {
        continue;
    }

    if (i == 7) {
        break;
    }

    System.out.println(i);
}
\`\`\`

### Exercise 5 – Enhanced for loop
Given \`int[] numbers = {10, 20, 30, 40, 50};\`, use an enhanced \`for\` loop to calculate the total sum.

Expected output:

\`\`\`text
150
\`\`\``,
    quiz: {
      title: "Topic 7 quiz",
      questions: [
        {
          prompt: "Which loop executes at least once?",
          options: ["for", "while", "do-while", "Enhanced for"],
          correct: 2,
          explanation: "do-while checks the condition after executing its body."
        },
        {
          prompt: "Which statement completely terminates a loop?",
          options: ["continue", "break", "return only", "skip"],
          correct: 1,
          explanation: "break exits the nearest enclosing loop."
        },
        {
          prompt: "What does continue do?",
          options: [
            "Stops the entire program",
            "Exits the loop",
            "Skips the current iteration",
            "Restarts the application"
          ],
          correct: 2,
          explanation: "continue skips the remaining statements in the current iteration."
        },
        {
          prompt: "Which loop is convenient for iterating through an ArrayList?",
          options: ["Enhanced for", "do-while only", "switch", "if"],
          correct: 0,
          explanation: "The enhanced for loop iterates directly over collection elements."
        },
        {
          prompt: "If an outer loop runs 3 times and an inner loop runs 4 times per outer iteration, how many total inner executions occur?",
          options: ["3", "4", "7", "12"],
          correct: 3,
          explanation: "3 × 4 = 12 total inner executions."
        }
      ]
    }
  });
})();
