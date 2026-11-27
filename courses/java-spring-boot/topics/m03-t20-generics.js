(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t20", {
  "title": "Topic 20 – Generics in Java",
  "summary": "Generic classes, generic methods, bounded types, wildcards (<?>, <? extends>, <? super>), PECS, type erasure, and Spring Boot usage.",
  "classHierarchy": {
    "type": "hierarchy",
    "title": "Number Class Hierarchy (Bounded Generics: T extends Number)",
    "subtitle": "Integer, Double, Float, and Long are subclasses derived from abstract class Number.",
    "showPrimitiveLegend": false,
    "tiers": [
      {
        "nodes": [
          {
            "name": "Object",
            "kind": "class",
            "sub": "java.lang",
            "detail": "Root superclass of all Java classes."
          },
          {
            "name": "Serializable",
            "kind": "interface",
            "sub": "java.io",
            "detail": "Implemented by Number and all numeric wrapper classes."
          },
          {
            "name": "Comparable<T>",
            "kind": "interface",
            "sub": "java.lang",
            "detail": "Implemented by Integer, Double, Float, Long, Byte, Short."
          }
        ]
      },
      {
        "relation": "extends Object · implements Serializable",
        "nodes": [
          {
            "name": "Number",
            "kind": "abstract",
            "sub": "java.lang · doubleValue(), intValue()",
            "detail": "Abstract superclass for all numeric wrapper classes. Used in bounds like <T extends Number> and List<? extends Number>."
          }
        ]
      },
      {
        "relation": "extends Number · implements Comparable<T>",
        "nodes": [
          {
            "name": "Integer",
            "kind": "class",
            "sub": "wrapper for int",
            "detail": "Concrete subclass of Number."
          },
          {
            "name": "Double",
            "kind": "class",
            "sub": "wrapper for double",
            "detail": "Concrete subclass of Number."
          },
          {
            "name": "Float",
            "kind": "class",
            "sub": "wrapper for float",
            "detail": "Concrete subclass of Number."
          },
          {
            "name": "Long",
            "kind": "class",
            "sub": "wrapper for long",
            "detail": "Concrete subclass of Number."
          }
        ]
      }
    ],
    "caption": "These types can be used with T extends Number and List<? extends Number>."
  },
  "diagrams": {
    "number-hierarchy": {
      "type": "hierarchy",
      "title": "Class hierarchy: T extends Number",
      "tiers": [
        {
          "nodes": [
            {
              "name": "Number",
              "kind": "abstract",
              "sub": "java.lang",
              "detail": "Abstract superclass of numeric wrapper types."
            }
          ]
        },
        {
          "relation": "extends",
          "nodes": [
            {
              "name": "Integer",
              "kind": "class",
              "detail": "Matches T extends Number"
            },
            {
              "name": "Double",
              "kind": "class",
              "detail": "Matches T extends Number"
            },
            {
              "name": "Float",
              "kind": "class",
              "detail": "Matches T extends Number"
            },
            {
              "name": "Long",
              "kind": "class",
              "detail": "Matches T extends Number"
            }
          ]
        }
      ],
      "caption": "These types can be used with T extends Number."
    }
  },
  "markdown": "Generics are one of the most important Advanced Java concepts. You'll use them frequently in Spring Boot, especially with `List<Employee>`, `Optional<Employee>`, and `JpaRepository<Employee, Long>`.\n\n## 1. What are Generics?\n\nGenerics allow you to write classes, interfaces, and methods that work with different data types while maintaining type safety.\n\nImagine a box that can store anything.\n\nWithout generics:\n\n```java\nclass Box {\n    Object value;\n}\n```\n\nYou can store different types:\n\n```java\nBox box = new Box();\n\nbox.value = \"Hello\";\nbox.value = 100;\nbox.value = true;\n```\n\nBut there's a problem when retrieving values:\n\n```java\nString name = (String) box.value;\n```\n\nYou must manually cast the value. If the actual value is an integer, you'll get a `ClassCastException`.\n\nWith generics:\n\n```java\nclass Box<T> {\n    T value;\n\n    void setValue(T value) {\n        this.value = value;\n    }\n\n    T getValue() {\n        return value;\n    }\n}\n```\n\nHere, `T` is a type parameter. It represents the data type that will be supplied when creating the object.\n\n```java\nBox<String> box = new Box<>();\n\nbox.setValue(\"Hello\");\n\nString result = box.getValue();\n\nSystem.out.println(result);\n```\n\nOutput:\n\n```text\nHello\n```\n\nNow try:\n\n```java\nBox<String> box = new Box<>();\n\nbox.setValue(100); // Compilation error\n```\n\n**Compile-time type safety**\nJava catches the incorrect type before your program runs.\n\n## 2. Generics with Collections\n\nYou've already used generics with collections.\n\n```java\nList<String> names = new ArrayList<>();\n\nnames.add(\"John\");\nnames.add(\"Alex\");\nnames.add(\"David\");\n```\n\nThe `String` tells Java that this list should contain only strings.\n\n```java\nnames.add(100); // Compilation error\n```\n\nCompare this with a raw collection:\n\n```java\nList names = new ArrayList();\n\nnames.add(\"John\");\nnames.add(100);\nnames.add(true);\n```\n\nThis is allowed, but it removes much of the type safety.\n\n**Interview point:** Avoid raw types in modern Java. Prefer parameterized types such as `List<String>`.\n\n## 3. Generic Classes\n\nA generic class can work with multiple data types.\n\nExample: A reusable `Box` class.\n\n```java\nclass Box<T> {\n\n    private T value;\n\n    public Box(T value) {\n        this.value = value;\n    }\n\n    public T getValue() {\n        return value;\n    }\n}\n```\n\nUsage:\n\n```java\npublic class Main {\n    public static void main(String[] args) {\n\n        Box<String> stringBox = new Box<>(\"Java\");\n\n        Box<Integer> intBox = new Box<>(100);\n\n        Box<Double> doubleBox = new Box<>(50.5);\n\n        System.out.println(stringBox.getValue());\n        System.out.println(intBox.getValue());\n        System.out.println(doubleBox.getValue());\n    }\n}\n```\n\nOutput:\n\n```text\nJava\n100\n50.5\n```\n\nThe same class works with three different types.\n\nYou can also use multiple type parameters:\n\n```java\nclass Pair<K, V> {\n\n    K key;\n    V value;\n\n    Pair(K key, V value) {\n        this.key = key;\n        this.value = value;\n    }\n}\n```\n\nUsage:\n\n```java\nPair<Integer, String> employee =\n        new Pair<>(101, \"John\");\n```\n\nHere:\n- `K` represents the key type.\n- `V` represents the value type.\n\n## 4. Generic Methods\n\nYou can also make individual methods generic without making the entire class generic.\n\n```java\npublic class Utility {\n\n    public static <T> void printValue(T value) {\n        System.out.println(value);\n    }\n\n    public static void main(String[] args) {\n\n        printValue(\"Java\");\n        printValue(100);\n        printValue(50.5);\n        printValue(true);\n    }\n}\n```\n\nOutput:\n\n```text\nJava\n100\n50.5\ntrue\n```\n\nNotice this syntax:\n\n```java\npublic static <T> void printValue(T value)\n```\n\nThe `<T>` before the return type declares a method-level type parameter.\n\n## 5. Bounded Generics\n\nSometimes you don't want a generic method to accept every data type.\n\nFor example, suppose you want a method that accepts only numbers.\n\nUse `extends`.\n\n```java\npublic static <T extends Number> void printNumber(T number) {\n    System.out.println(number);\n}\n```\n\nUsage:\n\n```java\nprintNumber(100);\nprintNumber(50.5);\nprintNumber(20.5f);\n\n// printNumber(\"Java\"); // Compilation error\n```\n\nWhy does this work?\nBecause `Integer`, `Double`, `Float`, and `Long` extend `Number`.\n\n{{diagram:number-hierarchy}}\n\nYou can also use multiple bounds:\n\n```java\n<T extends Number & Comparable<T>>\n```\n\nThis means `T` must extend `Number` and implement `Comparable<T>`.\nIf you use a class and interfaces together, the class must come first.\n\n## 6. Wildcards in Generics\n\nThis is a particularly important interview topic.\n\nA wildcard is represented by `?`.\nIt means an unknown type.\n\n### A. Unbounded wildcard – <?>\n\n```java\npublic static void printList(List<?> list) {\n\n    for (Object item : list) {\n        System.out.println(item);\n    }\n}\n```\n\nThis method accepts lists of different types:\n\n```java\nprintList(List.of(\"Java\", \"Python\"));\nprintList(List.of(10, 20, 30));\nprintList(List.of(true, false));\n```\n\nYou can read elements as `Object`, but you generally cannot add values to this list (other than `null`).\n\n### B. Upper-bounded wildcard – <? extends Number>\n\nThis accepts `Number` or any subclass of `Number`.\n\n```java\npublic static double calculateSum(List<? extends Number> numbers) {\n\n    double sum = 0;\n\n    for (Number number : numbers) {\n        sum += number.doubleValue();\n    }\n\n    return sum;\n}\n```\n\nUsage:\n\n```java\nList<Integer> numbers = List.of(10, 20, 30);\n\nSystem.out.println(calculateSum(numbers));\n```\n\nOutput:\n\n```text\n60.0\n```\n\nIt also accepts `List<Double>` and `List<Float>`.\n\n**Important:** You cannot safely add an `Integer` or `Double` to `List<? extends Number>`, because Java doesn't know the exact underlying list type.\n\n### C. Lower-bounded wildcard – <? super Integer>\n\nThis accepts `Integer` or a parent type of `Integer`, such as `Number` or `Object`.\n\n```java\npublic static void addNumbers(List<? super Integer> numbers) {\n\n    numbers.add(10);\n    numbers.add(20);\n    numbers.add(30);\n}\n```\n\nUsage:\n\n```java\nList<Number> numbers = new ArrayList<>();\n\naddNumbers(numbers);\n\nSystem.out.println(numbers);\n```\n\nOutput:\n\n```text\n[10, 20, 30]\n```\n\nYou can add integers safely, but when reading elements, Java only guarantees that they are `Object` values.\n\n### Understand the difference\n\n| Generic type | Meaning | Main use |\n| --- | --- | --- |\n| `<?>` | Any unknown type | Read values as Object |\n| `<? extends Number>` | Number or subclass | Read numbers |\n| `<? super Integer>` | Integer or superclass | Add integers |\n\n## 7. PECS – Important Interview Rule\n\nPECS stands for:\n**Producer Extends, Consumer Super.**\n\n- If a collection produces values for you to read, prefer `extends`.\n- If a collection consumes values that you add, prefer `super`.\n\nExample:\n\n```java\n// Producer: reads numbers\nList<? extends Number> source;\n\n// Consumer: accepts integers\nList<? super Integer> destination;\n```\n\nThis is a useful rule when designing reusable methods.\n\n## 8. Important Generic Restrictions\n\nJava implements generics using a mechanism called type erasure. Generic type information is largely removed during compilation.\n\nSome consequences:\n\n1. You cannot use primitive types directly.\n\n```java\nList<int> numbers;       // Invalid\nList<Integer> numbers;   // Valid\n```\n\n2. You cannot create an object directly using `T`.\n\n```java\nclass Box<T> {\n    // T value = new T(); // Invalid\n}\n```\n\n3. You cannot create generic arrays directly.\n\n```java\n// T[] values = new T[10]; // Invalid\n```\n\n4. You cannot check a parameterized type with `instanceof`.\n\n```java\n// if (obj instanceof List<String>) // Invalid\n```\n\nYou can check:\n\n```java\nif (obj instanceof List<?>) {\n    System.out.println(\"It is a List\");\n}\n```\n\n## 9. How Generics are used in Spring Boot\n\nThis is where the topic becomes practical.\n\n**Example 1 – Spring Data JPA**\n\n```java\npublic interface EmployeeRepository\n        extends JpaRepository<Employee, Long> {\n}\n```\n\nHere:\n- `Employee` is the entity type.\n- `Long` is the entity's ID type.\nSpring uses these generic parameters to provide type-safe database operations.\n\n**Example 2 – Optional**\n\n```java\nOptional<Employee> employee =\n        employeeRepository.findById(101L);\n```\n\nThis represents an optional `Employee` result.\n\n**Example 3 – REST API**\n\n```java\n@GetMapping(\"/employees\")\npublic ResponseEntity<List<Employee>> getEmployees() {\n\n    List<Employee> employees = employeeService.getAllEmployees();\n\n    return ResponseEntity.ok(employees);\n}\n```\n\nHere, `ResponseEntity<List<Employee>>` tells Java what kind of response the method returns.\n\n**Example 4 – Generic API response**\n\n```java\nclass ApiResponse<T> {\n\n    private boolean success;\n    private String message;\n    private T data;\n}\n```\n\nYou could use it for different response types:\n\n```java\nApiResponse<Employee>\nApiResponse<List<Employee>>\nApiResponse<String>\n```\n\nOne reusable class, multiple data types.\n\n## 10. Interview questions\n\nTry to understand these before moving ahead.\n1. What are generics, and why do we use them?\n2. What is the difference between `List<Object>` and `List<?>`?\n3. Why is `List<Integer>` not a subtype of `List<Number>`?\n4. What is the difference between `<? extends Number>` and `<? super Integer>`?\n5. What is PECS?\n6. What is type erasure?\n7. Can we use primitive types with generics?\n8. Can a generic method exist inside a non-generic class?\n\n## 11. Practice exercises\n\nTry these in your Java IDE.\n\n**Exercise 1 – Generic Box**\nCreate a `Box<T>` class that:\n- Stores one value.\n- Has a constructor.\n- Has a getter and setter.\n- Works with `String`, `Integer`, and `Double`.\n\n**Exercise 2 – Generic method**\nCreate a generic method:\n\n```java\nprintArray(T[] array)\n```\n\nIt should print every element of the supplied array.\n\n**Exercise 3 – Bounded generics**\nCreate a method that accepts only `Number` types and returns the square of the supplied number as a `double`.\n\n**Exercise 4 – Wildcards**\nCreate a method that accepts:\n\n```java\nList<? extends Number>\n```\n\nCalculate and return the sum of all elements.",
  "quiz": {
    "title": "Generics quiz",
    "questions": [
      {
        "prompt": "What is the main benefit of Java Generics?",
        "options": [
          "Faster network communication",
          "Compile-time type safety",
          "Automatic database connection"
        ],
        "correct": 1,
        "explanation": "Generics catch incompatible types during compilation."
      },
      {
        "prompt": "Which declaration accepts Integer, Double and Float lists?",
        "options": [
          "List<? super Number>",
          "List<? extends Number>",
          "List<Number>"
        ],
        "correct": 1,
        "explanation": "The upper-bounded wildcard accepts Number and its subclasses."
      },
      {
        "prompt": "What does PECS stand for?",
        "options": [
          "Producer Extends, Consumer Super",
          "Private Extends, Class Super",
          "Producer Equals, Consumer String"
        ],
        "correct": 0,
        "explanation": "Use extends for producers and super for consumers."
      },
      {
        "prompt": "Which is valid Java?",
        "options": [
          "List<int>",
          "List<Integer>",
          "List<primitive>"
        ],
        "correct": 1,
        "explanation": "Generics require reference types, so use wrapper classes."
      },
      {
        "prompt": "What is type erasure?",
        "options": [
          "Deleting objects from memory",
          "Removing generic type information during compilation",
          "Converting Java into JavaScript"
        ],
        "correct": 1,
        "explanation": "Java largely removes generic type parameters at runtime."
      }
    ]
  }
});
})();
