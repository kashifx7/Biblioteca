(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t21", {
  "title": "Topic 21 – Lambda Expressions in Java",
  "summary": "Short, clean implementations of functional interfaces using the -> operator with collections, sorting, threads, and Spring Boot.",
  "classHierarchy": {
    "type": "hierarchy",
    "title": "Functional Interfaces Commonly Targeted by Lambdas",
    "subtitle": "Every lambda expression implements a single-abstract-method interface.",
    "tiers": [
      {
        "nodes": [
          {
            "name": "Runnable",
            "kind": "interface",
            "sub": "void run()",
            "detail": "Used for thread tasks: () -> System.out.println(\"Thread running\")."
          },
          {
            "name": "Comparator<T>",
            "kind": "interface",
            "sub": "int compare(T a, T b)",
            "detail": "Used for sorting lists: (a, b) -> Integer.compare(a, b)."
          },
          {
            "name": "Calculator",
            "kind": "interface",
            "sub": "int calculate(int a, int b)",
            "detail": "Custom functional interface implemented directly via lambdas."
          },
          {
            "name": "CommandLineRunner",
            "kind": "interface",
            "sub": "Spring Boot · void run(String... args)",
            "detail": "Spring Boot startup hook commonly written as args -> { ... }."
          }
        ]
      }
    ]
  },
  "diagrams": {
    "lambda-structure": {
      "type": "flow",
      "title": "Lambda expression structure",
      "steps": [
        {
          "title": "(parameters) -> body",
          "tone": "accent"
        },
        {
          "cols": 2,
          "grid": [
            {
              "kicker": "Left side",
              "title": "Parameters",
              "sub": "Input values accepted by the lambda."
            },
            {
              "kicker": "Right side",
              "title": "Body",
              "sub": "Code executed when the lambda runs."
            }
          ]
        }
      ]
    }
  },
  "markdown": "Lambda expressions are an important feature introduced in Java 8. They allow you to write shorter and cleaner code, especially when working with collections, sorting, threads, and the Stream API.\n\nLet's understand them step by step.\n\n## 1. What is a Lambda Expression?\n\nA lambda expression is a short way to provide an implementation of a functional interface.\n\nFirst, consider a normal Java method:\n\n```java\npublic void greet() {\n    System.out.println(\"Hello Java\");\n}\n```\n\nNow imagine you want to pass this behaviour to another method.\n\nBefore Java 8, you often needed an anonymous inner class.\n\n```java\nRunnable r = new Runnable() {\n    @Override\n    public void run() {\n        System.out.println(\"Hello Java\");\n    }\n};\n\nr.run();\n```\n\nWith a lambda expression:\n\n```java\nRunnable r = () -> {\n    System.out.println(\"Hello Java\");\n};\n\nr.run();\n```\n\nOutput:\n\n```text\nHello Java\n```\n\nMuch cleaner!\n\nThe arrow `->` is called the lambda operator.\nIt separates:\n- Left side: parameters.\n- Right side: implementation or body.\n\n{{diagram:lambda-structure}}\n\n## 2. Lambda syntax\n\nThere are different ways to write lambdas.\n\n**Example 1 – No parameters**\n\n```java\n() -> System.out.println(\"Hello\");\n```\n\n**Example 2 – One parameter**\n\n```java\nname -> System.out.println(name);\n```\n\nYou can omit parentheses when there is exactly one parameter and its type is inferred.\n\n**Example 3 – Multiple parameters**\n\n```java\n(a, b) -> a + b;\n```\n\n**Example 4 – Multiple statements**\n\n```java\n(a, b) -> {\n    int sum = a + b;\n    return sum;\n};\n```\n\nWhen the lambda body contains multiple statements, use braces. If it returns a value, use `return`.\n\n**Example 5 – Explicit parameter types**\n\n```java\n(int a, int b) -> a + b;\n```\n\nJava can often infer the parameter types from the functional interface.\n\n## 3. Why do we need Lambda Expressions?\n\nLet's compare old and new approaches.\n\nSuppose you want to create a thread.\n\nBefore Java 8:\n\n```java\nThread t = new Thread(new Runnable() {\n    @Override\n    public void run() {\n        System.out.println(\"Thread running\");\n    }\n});\n\nt.start();\n```\n\nWith Lambda:\n\n```java\nThread t = new Thread(() -> {\n    System.out.println(\"Thread running\");\n});\n\nt.start();\n```\n\nOutput:\n\n```text\nThread running\n```\n\nThe lambda removes unnecessary boilerplate code.\n\n## 4. Lambda expressions with Collections\n\nThis is where lambdas become very useful.\n\nSuppose you have a list of employees.\n\n```java\nList<String> employees = List.of(\n    \"John\", \"Alex\", \"David\", \"Robert\"\n);\n```\n\nWithout lambda:\n\n```java\nfor (String employee : employees) {\n    System.out.println(employee);\n}\n```\n\nWith lambda:\n\n```java\nemployees.forEach(employee -> {\n    System.out.println(employee);\n});\n```\n\nYou can shorten it further:\n\n```java\nemployees.forEach(employee -> System.out.println(employee));\n```\n\nOutput:\n\n```text\nJohn\nAlex\nDavid\nRobert\n```\n\n`forEach()` accepts a behaviour that it executes for each element.\n\n## 5. Lambda expressions with sorting\n\nRemember our previous topic, Comparator?\n\nLet's connect it with lambdas.\n\nSuppose you have:\n\n```java\nList<Integer> numbers = new ArrayList<>(\n    List.of(50, 10, 40, 20, 30)\n);\n```\n\nTraditional Comparator:\n\n```java\nnumbers.sort(new Comparator<Integer>() {\n    @Override\n    public int compare(Integer a, Integer b) {\n        return Integer.compare(a, b);\n    }\n});\n```\n\nUsing lambda:\n\n```java\nnumbers.sort((a, b) -> Integer.compare(a, b));\n```\n\nOutput:\n\n```text\n[10, 20, 30, 40, 50]\n```\n\nDescending order:\n\n```java\nnumbers.sort((a, b) -> Integer.compare(b, a));\n```\n\nOutput:\n\n```text\n[50, 40, 30, 20, 10]\n```\n\nYou can also use the method reference syntax, which we'll cover in the next topic.\n\n## 6. Lambda expressions with conditions\n\nLet's filter employees whose names start with A.\n\n```java\nList<String> employees = List.of(\n    \"Alex\", \"John\", \"Andrew\", \"David\"\n);\n\nemployees.forEach(name -> {\n    if (name.startsWith(\"A\")) {\n        System.out.println(name);\n    }\n});\n```\n\nOutput:\n\n```text\nAlex\nAndrew\n```\n\nThis is an ordinary lambda containing an `if` condition.\nLater, we'll learn how to do this more elegantly using the Stream API.\n\n## 7. Lambda expressions and return values\n\nYou can use lambdas to perform calculations.\n\n```java\ninterface Calculator {\n    int calculate(int a, int b);\n}\n```\n\nImplementation using a lambda:\n\n```java\npublic class Main {\n\n    public static void main(String[] args) {\n\n        Calculator addition = (a, b) -> a + b;\n\n        Calculator subtraction = (a, b) -> a - b;\n\n        Calculator multiplication = (a, b) -> a * b;\n\n        System.out.println(addition.calculate(10, 5));\n        System.out.println(subtraction.calculate(10, 5));\n        System.out.println(multiplication.calculate(10, 5));\n    }\n}\n```\n\nOutput:\n\n```text\n15\n5\n50\n```\n\nNotice something important: we haven't written a separate class for each calculator implementation.\nWe simply provided the required behaviour using lambdas.\nWe'll explore why this works in the next topic: Functional Interfaces.\n\n## 8. Important Lambda rules\n\n| Rule | Explanation |\n| --- | --- |\n| Functional interface | Lambda needs a functional interface as its target type |\n| Type inference | Java often identifies parameter types automatically |\n| One parameter | Parentheses can be omitted |\n| One expression | Braces and return can be omitted |\n| Multiple statements | Use {} and explicit return when needed |\n| Local variables | Captured local variables must be final or effectively final |\n\nWhat does **effectively final** mean?\n\nConsider:\n\n```java\nint number = 10;\n\nRunnable r = () -> {\n    System.out.println(number);\n};\n```\n\nThis works because `number` is not modified after initialization.\n\nBut:\n\n```java\nint number = 10;\n\nRunnable r = () -> {\n    System.out.println(number);\n};\n\nnumber = 20; // Compilation error\n```\n\nThis fails because the lambda captures a local variable that is no longer effectively final.\nThis rule prevents certain problems with captured local variables.\n\n## 9. Where will you use Lambdas in Spring Boot?\n\nYou'll encounter lambdas regularly in backend development.\n\n**Example 1 – Processing employee lists**\n\n```java\nList<Employee> employees = employeeRepository.findAll();\n\nemployees.forEach(employee ->\n    System.out.println(employee.getName())\n);\n```\n\n**Example 2 – Sorting employees**\n\n```java\nemployees.sort(\n    (e1, e2) -> Double.compare(\n        e1.getSalary(),\n        e2.getSalary()\n    )\n);\n```\n\n**Example 3 – Executing logic when an Optional value exists**\n\n```java\nemployeeRepository.findById(101L)\n    .ifPresent(employee ->\n        System.out.println(employee.getName())\n    );\n```\n\n**Example 4 – Spring Boot startup runner**\n\n```java\n@Bean\nCommandLineRunner runner() {\n    return args -> {\n        System.out.println(\"Application started\");\n    };\n}\n```\n\nThese are practical examples of lambda expressions in backend applications.\n\n## 10. Interview questions\n1. What is a lambda expression in Java?\n2. Which Java version introduced lambda expressions?\n3. What is the `->` operator?\n4. Can we use lambda expressions without functional interfaces?\n5. What is the difference between an anonymous inner class and a lambda?\n6. What is type inference in lambda expressions?\n7. What does effectively final mean?\n8. Can a lambda expression contain multiple statements?\n9. Can lambda expressions access instance variables?\n10. Can lambda expressions be used with the Comparator interface?\n\n## 11. Practice exercises\n\nTry these in your IDE.\n\n**Exercise 1 – Greeting**\nCreate a lambda that prints:\n\n```text\nWelcome to Java\n```\n\n**Exercise 2 – Calculator**\nCreate a functional interface:\n\n```java\ninterface Calculator {\n    int calculate(int a, int b);\n}\n```\n\nUse lambdas to perform:\n- Addition\n- Subtraction\n- Multiplication\n- Division\n\n**Exercise 3 – Even numbers**\nGiven:\n\n```java\nList<Integer> numbers = List.of(10, 15, 20, 25, 30, 35);\n```\n\nUse `forEach()` and a lambda to print only even numbers.\n\nExpected output:\n\n```text\n10\n20\n30\n```\n\n**Exercise 4 – Sorting**\nGiven:\n\n```java\nList<String> names = new ArrayList<>(\n    List.of(\"Robert\", \"Alex\", \"John\", \"David\")\n);\n```\n\nSort the names in descending alphabetical order using a lambda expression.",
  "quiz": {
    "title": "Lambda quiz",
    "questions": [
      {
        "prompt": "Which operator is used in lambda expressions?",
        "options": [
          "::",
          "->",
          "=>"
        ],
        "correct": 1,
        "explanation": "The arrow operator separates parameters from the lambda body."
      },
      {
        "prompt": "Which Java version introduced lambda expressions?",
        "options": [
          "Java 5",
          "Java 7",
          "Java 8"
        ],
        "correct": 2,
        "explanation": "Lambda expressions were introduced in Java 8."
      },
      {
        "prompt": "What does this represent: (a, b) -> a + b?",
        "options": [
          "A lambda expression",
          "A constructor",
          "An inheritance declaration"
        ],
        "correct": 0,
        "explanation": "It accepts two inputs and returns their sum."
      },
      {
        "prompt": "What must a local variable captured by a lambda be?",
        "options": [
          "Static",
          "Final or effectively final",
          "Volatile"
        ],
        "correct": 1,
        "explanation": "Captured local variables cannot be reassigned after initialization."
      },
      {
        "prompt": "Which interface is commonly used with Thread lambdas?",
        "options": [
          "Comparator",
          "Runnable",
          "Serializable"
        ],
        "correct": 1,
        "explanation": "Runnable has one abstract method: run()."
      }
    ]
  }
});
})();
