(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m01-t01", {
    title: "Topic 1 – Java architecture: JDK, JRE and JVM",
    summary:
      "This is a fundamental interview question, but more importantly, it helps you understand how Java applications actually execute.",
    diagrams: {
      "exec-pipeline": {
        type: "flow",
        title: "How Java code executes",
        steps: [
          { kicker: "Step 1: Java source code", title: "Main.java", sub: "Human-readable Java code", tone: "info" },
          { kicker: "Step 2: Bytecode", title: "Main.class", sub: "Platform-independent bytecode", edgeLabel: "javac compiler", tone: "success" },
          { kicker: "Step 3: Execution", title: "Machine instructions", sub: "Executed on the operating system and processor", edgeLabel: "JVM", tone: "accent" }
        ],
        caption: "Output: Hello Java"
      },
      "wora-flow": {
        type: "flow",
        title: "Write Once, Run Anywhere",
        steps: [
          { title: "One Java bytecode file", sub: "Compiled .class file", tone: "accent" },
          {
            cols: 3,
            grid: [
              { kicker: "Windows", title: "Windows JVM" },
              { kicker: "Linux", title: "Linux JVM" },
              { kicker: "macOS", title: "macOS JVM" }
            ]
          }
        ],
        caption: "Same bytecode, compatible platform-specific JVMs"
      }
    },
    markdown: `## 1. What is Java?

Java is a high-level, object-oriented programming language.

For example, when you write:

\`\`\`java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello Java");
    }
}
\`\`\`

You are writing human-readable Java source code.

However, your computer's processor doesn't directly understand Java source code.

Java uses a process to convert your source code into something the JVM can execute.

## 2. Understand JDK, JRE and JVM

Let's use a simple analogy.

Imagine you're preparing food:
- **JDK** = Complete kitchen with all equipment.
- **JRE** = Kitchen environment required to prepare food.
- **JVM** = The actual cooking machine that executes the instructions.

Their technical roles are:

### JDK – Java Development Kit

Used by developers to develop Java applications.

It includes:
- Java compiler (\`javac\`).
- Java runtime components.
- Development tools such as \`javadoc\` and \`jar\`.

### JRE – Java Runtime Environment

Traditionally, the JRE provides the environment needed to run Java applications, including the JVM and supporting libraries.

### JVM – Java Virtual Machine

The JVM executes Java bytecode.

It handles:
- Class loading.
- Bytecode verification.
- Execution.
- Memory management.
- Garbage collection.

## 3. How Java code executes

{{diagram:exec-pipeline}}

Let's understand with an actual example.

### Step 1: Create a file named Main.java

\`\`\`java
public class Main {

    public static void main(String[] args) {

        int a = 10;
        int b = 20;

        int result = a + b;

        System.out.println(result);
    }
}
\`\`\`

### Step 2: Compile the Java file

\`\`\`bash
javac Main.java
\`\`\`

This creates:

\`\`\`text
Main.class
\`\`\`

### Step 3: Execute the compiled code

\`\`\`bash
java Main
\`\`\`

Output:

\`\`\`text
30
\`\`\`

Notice the difference:
- \`javac Main.java\` → compiles the code.
- \`java Main\` → executes the compiled class.

## 4. Why is Java platform-independent?

You may have heard:

> "Write Once, Run Anywhere."

Suppose you compile your Java application on Windows.

The compiler generates bytecode (\`.class\` files).

That bytecode can run on Linux or macOS too, provided a compatible JVM is available.

{{diagram:wora-flow}}

**Important:** Java bytecode is platform-independent, but the JVM implementation is platform-specific.

## 5. What happens inside the JVM?

There are three particularly important components to understand initially.

| Component | Responsibility |
| --- | --- |
| Class Loader | Loads compiled classes into the JVM |
| Bytecode Verifier | Checks bytecode validity and safety |
| Execution Engine | Executes bytecode using interpretation and JIT compilation |

### What is JIT?

JIT stands for Just-In-Time compiler.

It improves performance by compiling frequently executed bytecode into native machine code at runtime.

For example, imagine a method gets called thousands of times. The JVM can optimise frequently executed code so it runs faster.

We'll revisit this when studying JVM internals.

## 6. How does this connect to Spring Boot?

Suppose you create a Spring Boot application.

You execute:

\`\`\`bash
java -jar employee-management.jar
\`\`\`

What happens?
1. Java launches the JVM.
2. JVM loads the application's classes and dependencies.
3. Spring Boot starts its application context.
4. Spring creates and configures required beans.
5. Your application starts accepting HTTP requests.

This is why understanding Java execution is useful before learning Spring Boot.

## Topic 1 – Interview preparation

Here are five questions you should be able to answer.
1. What is the difference between JDK, JRE and JVM?
2. Why is Java called platform-independent?
3. What is bytecode?
4. What is the difference between \`javac\` and \`java\`?
5. What is JIT compilation?

## Practical task

If you have JDK installed on your Windows laptop, open Command Prompt and execute:

\`\`\`bash
java -version
javac -version
\`\`\`

Both commands should display their installed versions.

Then create and run the \`Main.java\` example from this lesson.`,
    quiz: {
      title: "Topic 1 assessment",
      questions: [
        {
          prompt: "Which component actually executes Java bytecode?",
          options: ["JDK", "JVM", "JRE", "Javac"],
          correct: 1,
          explanation: "The JVM loads and executes Java bytecode."
        },
        {
          prompt: "Which command compiles Main.java?",
          options: ["java Main", "javac Main.java", "run Main.java", "compile Main"],
          correct: 1,
          explanation: "javac is the Java compiler."
        },
        {
          prompt: "Why is Java platform-independent?",
          options: [
            "Java doesn't use memory",
            "Java code runs without an OS",
            "Bytecode can run on compatible platform-specific JVMs",
            "Java only runs on Linux"
          ],
          correct: 2,
          explanation: "The same bytecode can run on different operating systems using compatible JVMs."
        },
        {
          prompt: "What does JIT do?",
          options: [
            "Writes source code",
            "Optimises frequently executed code at runtime",
            "Creates database tables",
            "Loads Java libraries"
          ],
          correct: 1,
          explanation: "JIT compiles frequently executed bytecode into native machine code."
        },
        {
          prompt: "Which file is produced after compiling Main.java?",
          options: ["Main.exe", "Main.txt", "Main.class", "Main.jar"],
          correct: 2,
          explanation: "The Java compiler produces a .class bytecode file."
        }
      ]
    }
  });
})();
