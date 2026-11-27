(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t22", {
  "title": "Topic 22 – Functional Interfaces in Java",
  "summary": "@FunctionalInterface, rules, and the four core java.util.function interfaces: Predicate, Function, Consumer, and Supplier.",
  "classHierarchy": {
    "type": "hierarchy",
    "title": "Built-in Functional Interfaces (java.util.function)",
    "subtitle": "All four are @FunctionalInterface interfaces with a single abstract method.",
    "tiers": [
      {
        "nodes": [
          {
            "name": "Predicate<T>",
            "kind": "interface",
            "sub": "boolean test(T t)",
            "detail": "Tests a condition and returns boolean. Supports and(), or(), negate()."
          },
          {
            "name": "Function<T, R>",
            "kind": "interface",
            "sub": "R apply(T t)",
            "detail": "Transforms input T into output R. Supports andThen(), compose()."
          },
          {
            "name": "Consumer<T>",
            "kind": "interface",
            "sub": "void accept(T t)",
            "detail": "Consumes input T and returns nothing. Supports andThen()."
          },
          {
            "name": "Supplier<T>",
            "kind": "interface",
            "sub": "T get()",
            "detail": "Takes no input and supplies/generates a value of type T."
          }
        ]
      }
    ]
  },
  "diagrams": {
    "fi-lambda-link": {
      "type": "flow",
      "title": "How a lambda connects to a functional interface",
      "steps": [
        {
          "title": "Functional Interface",
          "sub": "int add(int a, int b)",
          "tone": "info"
        },
        {
          "title": "Lambda Expression",
          "sub": "(a, b) -> a + b",
          "edgeLabel": "Lambda supplies the implementation",
          "tone": "accent"
        },
        {
          "title": "Result: 30",
          "tone": "success"
        }
      ]
    },
    "fi-four-cards": {
      "type": "summary-list",
      "title": "Four important built-in Functional Interfaces",
      "items": [
        {
          "title": "Predicate",
          "desc": "Takes input and returns boolean",
          "badge": "Test"
        },
        {
          "title": "Function",
          "desc": "Takes input and returns output",
          "badge": "Transform"
        },
        {
          "title": "Consumer",
          "desc": "Takes input and returns nothing",
          "badge": "Consume"
        },
        {
          "title": "Supplier",
          "desc": "Takes no input and returns output",
          "badge": "Supply"
        }
      ]
    },
    "fi-four-flows": {
      "type": "grid",
      "title": "Visual understanding of all four interfaces",
      "cols": 2,
      "items": [
        {
          "kicker": "Predicate · test(n -> n > 18)",
          "title": "25  →  true",
          "sub": "Input: Integer → Output: Boolean",
          "tone": "info"
        },
        {
          "kicker": "Function · apply(s -> s.length())",
          "title": "\"Java\"  →  4",
          "sub": "Input: String → Output: Integer",
          "tone": "accent"
        },
        {
          "kicker": "Consumer · accept(s -> print(s))",
          "title": "\"John\"  →  Print John",
          "sub": "Input: String → No return value"
        },
        {
          "kicker": "Supplier · get(() -> \"Hello\")",
          "title": "No input  →  \"Hello\"",
          "sub": "No input → Output: String",
          "tone": "success"
        }
      ]
    },
    "fi-trag": {
      "type": "summary-list",
      "title": "Interview memory trick — T – R – A – G",
      "items": [
        {
          "title": "Predicate",
          "desc": "Test a condition",
          "badge": "test()"
        },
        {
          "title": "Function",
          "desc": "Return a transformed result",
          "badge": "apply()"
        },
        {
          "title": "Consumer",
          "desc": "Perform an action",
          "badge": "accept()"
        },
        {
          "title": "Supplier",
          "desc": "Generate a value",
          "badge": "get()"
        }
      ]
    }
  },
  "markdown": "Functional interfaces are closely connected to lambda expressions. In fact, functional interfaces are what make lambda expressions possible in Java.\n\nYou'll use them extensively in Java 8+, Spring Boot, and the Stream API.\n\n## 1. What is a Functional Interface?\n\nA functional interface is an interface that contains exactly one abstract method.\n\nExample:\n\n```java\n@FunctionalInterface\ninterface Calculator {\n    int add(int a, int b);\n}\n```\n\nHere:\n- `Calculator` is an interface.\n- It has one abstract method: `add()`.\n- `@FunctionalInterface` tells the compiler to enforce the functional-interface rule.\n\nNow implement it using a normal class:\n\n```java\nclass Addition implements Calculator {\n\n    @Override\n    public int add(int a, int b) {\n        return a + b;\n    }\n}\n```\n\nUsage:\n\n```java\nCalculator calculator = new Addition();\n\nSystem.out.println(calculator.add(10, 20));\n```\n\nOutput:\n\n```text\n30\n```\n\nBut with a lambda:\n\n```java\nCalculator calculator = (a, b) -> a + b;\n\nSystem.out.println(calculator.add(10, 20));\n```\n\nOutput:\n\n```text\n30\n```\n\nWhy does this work?\nJava knows that `Calculator` has only one abstract method. Therefore, it understands that the lambda provides the implementation of `add()`.\n\n{{diagram:fi-lambda-link}}\n\n## 2. Rules of Functional Interfaces\n\nA functional interface:\n1. Must have exactly one abstract method.\n2. Can have multiple default methods.\n3. Can have multiple static methods.\n4. Can have methods inherited from `Object`, such as `toString()` and `equals()`.\n5. Can use the `@FunctionalInterface` annotation.\n\nExample:\n\n```java\n@FunctionalInterface\ninterface MyInterface {\n\n    void display();\n\n    default void show() {\n        System.out.println(\"Default method\");\n    }\n\n    static void print() {\n        System.out.println(\"Static method\");\n    }\n}\n```\n\nThis is valid because there is only one abstract method.\n\nHowever:\n\n```java\n@FunctionalInterface\ninterface MyInterface {\n\n    void display();\n\n    void show(); // Compilation error\n}\n```\n\nThis is invalid because there are two abstract methods.\n\n## 3. Four important built-in Functional Interfaces\n\nJava provides several ready-made functional interfaces in the `java.util.function` package.\n\nThe four most important ones are:\n\n{{diagram:fi-four-cards}}\n\nLet's understand each one.\n\n## 4. Predicate – Testing a condition\n\n`Predicate<T>` accepts one input and returns a `boolean` (`true` or `false`).\n\nIts abstract method:\n\n```java\nboolean test(T t);\n```\n\nExample:\n\n```java\nimport java.util.function.Predicate;\n\npublic class Main {\n\n    public static void main(String[] args) {\n\n        Predicate<Integer> isEven = number -> number % 2 == 0;\n\n        System.out.println(isEven.test(10));\n        System.out.println(isEven.test(15));\n    }\n}\n```\n\nOutput:\n\n```text\ntrue\nfalse\n```\n\nAnother example:\n\n```java\nPredicate<String> isLongName =\n    name -> name.length() > 5;\n\nSystem.out.println(isLongName.test(\"Robert\"));\nSystem.out.println(isLongName.test(\"John\"));\n```\n\nOutput:\n\n```text\ntrue\nfalse\n```\n\nImportant `Predicate` methods:\n\n```java\nPredicate<Integer> isEven = n -> n % 2 == 0;\n\nPredicate<Integer> isPositive = n -> n > 0;\n\n// AND\nPredicate<Integer> result1 = isEven.and(isPositive);\n\n// OR\nPredicate<Integer> result2 = isEven.or(isPositive);\n\n// NEGATE\nPredicate<Integer> result3 = isEven.negate();\n```\n\nThese allow you to combine conditions.\n\n## 5. Function – Transforming data\n\n`Function<T, R>` accepts an input of type `T` and returns a result of type `R`.\n\nIts abstract method:\n\n```java\nR apply(T t);\n```\n\nExample:\n\n```java\nimport java.util.function.Function;\n\npublic class Main {\n\n    public static void main(String[] args) {\n\n        Function<String, Integer> getLength =\n            name -> name.length();\n\n        int result = getLength.apply(\"Java\");\n\n        System.out.println(result);\n    }\n}\n```\n\nOutput:\n\n```text\n4\n```\n\nHere:\n- Input type: `String`\n- Return type: `Integer`\n\nAnother example:\n\n```java\nFunction<Integer, Integer> square = n -> n * n;\n\nSystem.out.println(square.apply(5));\n```\n\nOutput:\n\n```text\n25\n```\n\nYou can also chain functions:\n\n```java\nFunction<Integer, Integer> multiplyByTwo = n -> n * 2;\n\nFunction<Integer, Integer> addTen = n -> n + 10;\n\nFunction<Integer, Integer> combined =\n    multiplyByTwo.andThen(addTen);\n\nSystem.out.println(combined.apply(5));\n```\n\nOutput:\n\n```text\n20\n```\n\nExplanation:\n- First: 5 × 2 = 10\n- Then: 10 + 10 = 20\n`andThen()` executes the first function and then the second.\n\n## 6. Consumer – Performing an action\n\n`Consumer<T>` accepts an input but doesn't return a result.\n\nIts abstract method:\n\n```java\nvoid accept(T t);\n```\n\nExample:\n\n```java\nimport java.util.function.Consumer;\n\npublic class Main {\n\n    public static void main(String[] args) {\n\n        Consumer<String> printName =\n            name -> System.out.println(name);\n\n        printName.accept(\"John\");\n        printName.accept(\"Alex\");\n    }\n}\n```\n\nOutput:\n\n```text\nJohn\nAlex\n```\n\nAnother example:\n\n```java\nConsumer<Integer> printSquare =\n    number -> System.out.println(number * number);\n\nprintSquare.accept(5);\n```\n\nOutput:\n\n```text\n25\n```\n\nYou can combine consumers using `andThen()`:\n\n```java\nConsumer<String> print =\n    name -> System.out.println(name);\n\nConsumer<String> uppercase =\n    name -> System.out.println(name.toUpperCase());\n\nprint.andThen(uppercase).accept(\"john\");\n```\n\nOutput:\n\n```text\njohn\nJOHN\n```\n\n## 7. Supplier – Supplying a value\n\n`Supplier<T>` takes no input but returns a value.\n\nIts abstract method:\n\n```java\nT get();\n```\n\nExample:\n\n```java\nimport java.util.function.Supplier;\n\npublic class Main {\n\n    public static void main(String[] args) {\n\n        Supplier<String> message =\n            () -> \"Welcome to Java\";\n\n        System.out.println(message.get());\n    }\n}\n```\n\nOutput:\n\n```text\nWelcome to Java\n```\n\nAnother example:\n\n```java\nSupplier<Double> randomNumber =\n    () -> Math.random();\n\nSystem.out.println(randomNumber.get());\n```\n\nEvery call to `get()` can produce a new random number.\n\n## 8. Comparison of all four Functional Interfaces – Complete Explanation\n\nAll four interfaces belong to the `java.util.function` package. They are used to represent different types of operations using lambda expressions.\n\nLet's understand each one with its purpose, syntax, method, and practical example.\n\n### 1. Complete comparison table\n\n| Feature | Predicate | Function | Consumer | Supplier |\n| --- | --- | --- | --- | --- |\n| Main purpose | Test a condition | Transform data | Perform an action | Supply a value |\n| Input | One | One | One | None |\n| Output | boolean | Any return type | void | Any return type |\n| Abstract method | test() | apply() | accept() | get() |\n| Generic format | Predicate<T> | Function<T,R> | Consumer<T> | Supplier<R> |\n\n### 2. Visual understanding\n\n{{diagram:fi-four-flows}}\n\n### 3. Same real-world example using all four\n\nImagine you're building an Employee Management application.\n\n```java\nimport java.util.function.*;\n\nclass Employee {\n    private String name;\n    private double salary;\n\n    Employee(String name, double salary) {\n        this.name = name;\n        this.salary = salary;\n    }\n\n    public String getName() {\n        return name;\n    }\n\n    public double getSalary() {\n        return salary;\n    }\n}\n```\n\nNow use the four interfaces:\n\n```java\npublic class Main {\n\n    public static void main(String[] args) {\n\n        Employee employee = new Employee(\"John\", 60000);\n\n        // 1. Predicate: Check employee salary\n        Predicate<Employee> isEligible =\n            e -> e.getSalary() > 50000;\n\n        // 2. Function: Convert Employee to name\n        Function<Employee, String> getEmployeeName =\n            e -> e.getName();\n\n        // 3. Consumer: Print employee name\n        Consumer<Employee> printEmployee =\n            e -> System.out.println(e.getName());\n\n        // 4. Supplier: Create a default employee\n        Supplier<Employee> createEmployee =\n            () -> new Employee(\"Alex\", 40000);\n\n        System.out.println(isEligible.test(employee));\n\n        System.out.println(getEmployeeName.apply(employee));\n\n        printEmployee.accept(employee);\n\n        Employee newEmployee = createEmployee.get();\n\n        System.out.println(newEmployee.getName());\n    }\n}\n```\n\nOutput:\n\n```text\ntrue\nJohn\nJohn\nAlex\n```\n\n### 4. Important difference in generic parameters\n\nPay special attention to this:\n\n```java\nPredicate<Integer> p;\nFunction<Integer, String> f;\nConsumer<Integer> c;\nSupplier<Integer> s;\n```\n\nWhat do these mean?\n- `Predicate<Integer>`: Accepts an Integer and returns boolean.\n- `Function<Integer, String>`: Accepts an Integer and returns String.\n- `Consumer<Integer>`: Accepts an Integer and returns nothing.\n- `Supplier<Integer>`: Accepts nothing and returns Integer.\n\nNotice that `Function` has two generic parameters (`T, R`), while `Supplier` has only one (`R`).\n\n### 5. When should you use which one?\n\n| Requirement | Interface |\n| --- | --- |\n| Check whether an employee's salary is above ₹50,000 | Predicate |\n| Convert Employee into EmployeeDTO | Function |\n| Print employee details | Consumer |\n| Generate a default employee | Supplier |\n| Check whether a number is even | Predicate |\n| Convert a name into uppercase | Function |\n| Log a message | Consumer |\n| Generate a random number | Supplier |\n\n### 6. Interview memory trick\n\n{{diagram:fi-trag}}\n\nOne important point: Functional interfaces don't execute themselves. You invoke their abstract methods (`test`, `apply`, `accept`, `get`) to execute the lambda implementation.\n\nThis comparison is the foundation for understanding the Stream API, where you'll frequently combine `Predicate`, `Function`, and `Consumer`."
});
})();
