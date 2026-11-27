(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t19", {
  "title": "Topic 19 – Comparable and Comparator in Java",
  "summary": "How to sort Java objects by natural order using Comparable and custom multi-field orders using Comparator.",
  "classHierarchy": {
    "type": "hierarchy",
    "title": "Comparable & Comparator Interfaces",
    "subtitle": "Both are functional interfaces defining object ordering contracts.",
    "tiers": [
      {
        "nodes": [
          {
            "name": "Comparable<T>",
            "kind": "interface",
            "sub": "java.lang · compareTo(T other)",
            "detail": "Implemented by a domain class (like Employee) to define its single natural ordering."
          },
          {
            "name": "Comparator<T>",
            "kind": "interface",
            "sub": "java.util · compare(T o1, T o2)",
            "detail": "External sorting strategy — define multiple comparators without modifying the domain class."
          }
        ]
      },
      {
        "relation": "implemented by",
        "nodes": [
          {
            "name": "Employee",
            "kind": "class",
            "sub": "implements Comparable<Employee>",
            "detail": "Defines natural ordering (e.g., by employee ID) inside the class itself."
          },
          {
            "name": "bySalary / Comparator.comparing()",
            "kind": "class",
            "sub": "implements Comparator<Employee>",
            "detail": "External lambda or comparing() comparator for salary, name, or chained multi-field sorting."
          }
        ]
      }
    ]
  },
  "markdown": "In the previous topic, we learned how HashMap stores and retrieves data.\n\nNow let's learn how to sort objects in Java.\n\nThis is particularly useful when building applications such as Employee Management Systems, where you might need to:\n- Sort employees by salary.\n- Sort employees alphabetically by name.\n- Sort employees by ID.\n- Sort employees by salary and then by name.\n\nJava provides two important interfaces for this:\n- `Comparable`\n- `Comparator`\n\n## 1. Why do we need Comparable and Comparator?\n\nConsider an `Employee` class:\n\n```java\nclass Employee {\n\n    int id;\n    String name;\n    double salary;\n\n    Employee(int id, String name, double salary) {\n        this.id = id;\n        this.name = name;\n        this.salary = salary;\n    }\n}\n```\n\nNow create some employees:\n\n```java\nList<Employee> employees = new ArrayList<>();\n\nemployees.add(new Employee(103, \"Rahul\", 50000));\nemployees.add(new Employee(101, \"Amit\", 70000));\nemployees.add(new Employee(102, \"Priya\", 60000));\n```\n\nSuppose you want to sort employees by salary.\n\nJava doesn't automatically know which employee should come first.\nShould it sort by:\n- ID?\n- Name?\n- Salary?\n\nWe need to define the sorting logic.\nThat's where `Comparable` and `Comparator` help.\n\n## 2. Comparable interface\n\n`Comparable` is used when a class defines its own natural ordering.\n\nFor example, if you decide that employees should naturally be sorted by employee ID, implement `Comparable`.\n\nSyntax:\n\n```java\nclass Employee implements Comparable<Employee> {\n\n    int id;\n    String name;\n    double salary;\n\n    Employee(int id, String name, double salary) {\n        this.id = id;\n        this.name = name;\n        this.salary = salary;\n    }\n\n    @Override\n    public int compareTo(Employee other) {\n        return Integer.compare(this.id, other.id);\n    }\n}\n```\n\nNotice this method:\n\n```java\npublic int compareTo(Employee other)\n```\n\nIt compares the current employee with another employee.\n\n### How compareTo() works\n\nIt returns:\n\n| Return value | Meaning |\n| --- | --- |\n| Negative | Current object comes before the other object |\n| Zero | Both are equal for this sorting criterion |\n| Positive | Current object comes after the other object |\n\nFor example:\n\n```java\nInteger.compare(101, 103); // Negative\nInteger.compare(103, 101); // Positive\nInteger.compare(101, 101); // Zero\n```\n\n### Complete example\n\n```java\nimport java.util.*;\n\nclass Employee implements Comparable<Employee> {\n\n    int id;\n    String name;\n    double salary;\n\n    Employee(int id, String name, double salary) {\n        this.id = id;\n        this.name = name;\n        this.salary = salary;\n    }\n\n    @Override\n    public int compareTo(Employee other) {\n        return Integer.compare(this.id, other.id);\n    }\n\n    @Override\n    public String toString() {\n        return id + \" \" + name + \" \" + salary;\n    }\n}\n\npublic class Main {\n\n    public static void main(String[] args) {\n\n        List<Employee> employees = new ArrayList<>();\n\n        employees.add(new Employee(103, \"Rahul\", 50000));\n        employees.add(new Employee(101, \"Amit\", 70000));\n        employees.add(new Employee(102, \"Priya\", 60000));\n\n        Collections.sort(employees);\n\n        for (Employee e : employees) {\n            System.out.println(e);\n        }\n    }\n}\n```\n\nOutput:\n\n```text\n101 Amit 70000.0\n102 Priya 60000.0\n103 Rahul 50000.0\n```\n\nBecause we implemented `Comparable` using employee ID, `Collections.sort()` automatically uses that ordering.\n\nYou can also use:\n\n```java\nemployees.sort(null);\n```\n\nThis uses the list elements' natural ordering.\n\n## 3. Sorting in descending order\n\nCurrently, employees are sorted by ID in ascending order.\n\nWhat if you want descending order?\n\nSimply reverse the comparison:\n\n```java\n@Override\npublic int compareTo(Employee other) {\n    return Integer.compare(other.id, this.id);\n}\n```\n\nAlternatively:\n\n```java\nCollections.sort(employees, Collections.reverseOrder());\n```\n\nThis reverses the natural ordering.\n\n## 4. Comparator interface\n\nNow imagine your application needs multiple sorting options.\n\nSometimes you need:\n- Sort by ID.\n- Sort by salary.\n- Sort by name.\n\nImplementing a separate `compareTo()` method for each sorting requirement isn't possible because a class can have only one natural ordering.\n\nThis is where `Comparator` comes in.\n\n`Comparator` allows you to define external or alternative sorting logic without modifying the original class.\n\nExample:\n\n```java\nComparator<Employee> bySalary =\n    new Comparator<Employee>() {\n\n        @Override\n        public int compare(Employee e1, Employee e2) {\n            return Double.compare(e1.salary, e2.salary);\n        }\n    };\n```\n\nNow sort:\n\n```java\nemployees.sort(bySalary);\n```\n\nThis sorts employees by salary in ascending order.\n\n### Complete example\n\n```java\nimport java.util.*;\n\nclass Employee {\n\n    int id;\n    String name;\n    double salary;\n\n    Employee(int id, String name, double salary) {\n        this.id = id;\n        this.name = name;\n        this.salary = salary;\n    }\n\n    @Override\n    public String toString() {\n        return id + \" \" + name + \" \" + salary;\n    }\n}\n\npublic class Main {\n\n    public static void main(String[] args) {\n\n        List<Employee> employees = new ArrayList<>();\n\n        employees.add(new Employee(103, \"Rahul\", 50000));\n        employees.add(new Employee(101, \"Amit\", 70000));\n        employees.add(new Employee(102, \"Priya\", 60000));\n\n        Comparator<Employee> bySalary =\n            (e1, e2) -> Double.compare(e1.salary, e2.salary);\n\n        employees.sort(bySalary);\n\n        employees.forEach(System.out::println);\n    }\n}\n```\n\nOutput:\n\n```text\n103 Rahul 50000.0\n102 Priya 60000.0\n101 Amit 70000.0\n```\n\nNotice that we used a lambda expression.\nWe'll explore lambda expressions more deeply in the Java 8 module.\n\n## 5. Comparator using lambda expressions\n\nModern Java makes sorting much easier.\n\nInstead of writing an entire anonymous class, you can write:\n\n```java\nemployees.sort(\n    (e1, e2) -> Double.compare(e1.salary, e2.salary)\n);\n```\n\nFor sorting by name:\n\n```java\nemployees.sort(\n    (e1, e2) -> e1.name.compareTo(e2.name)\n);\n```\n\nFor sorting by ID:\n\n```java\nemployees.sort(\n    (e1, e2) -> Integer.compare(e1.id, e2.id)\n);\n```\n\n## 6. Comparator using Comparator.comparing()\n\nJava provides built-in methods to make sorting even simpler.\n\nSort by salary\n\n```java\nemployees.sort(Comparator.comparingDouble(e -> e.salary));\n```\n\nSort by name\n\n```java\nemployees.sort(Comparator.comparing(e -> e.name));\n```\n\nSort by ID\n\n```java\nemployees.sort(Comparator.comparingInt(e -> e.id));\n```\n\nDescending salary\n\n```java\nemployees.sort(\n    Comparator.comparingDouble((Employee e) -> e.salary)\n              .reversed()\n);\n```\n\nThis is a common style you'll encounter in real Java applications.\n\n## 7. Sorting by multiple fields\n\nNow let's solve a practical requirement.\n\nSuppose employees must be sorted:\n- By salary in descending order.\n- If salary is the same, by name alphabetically.\n\nYou can write:\n\n```java\nemployees.sort(\n    Comparator.comparingDouble((Employee e) -> e.salary)\n              .reversed()\n              .thenComparing(e -> e.name)\n);\n```\n\nThis is called comparator chaining.\n\nExample data:\n\n| ID | Name | Salary |\n| --- | --- | --- |\n| 101 | Rahul | 50000 |\n| 102 | Amit | 70000 |\n| 103 | Priya | 50000 |\n| 104 | Karan | 70000 |\n\nSorted output:\n\n| ID | Name | Salary |\n| --- | --- | --- |\n| 102 | Amit | 70000 |\n| 104 | Karan | 70000 |\n| 101 | Rahul | 50000 |\n| 103 | Priya | 50000 |\n\nNotice that employees with equal salaries are sorted alphabetically.\n\n## 8. Comparable vs Comparator\n\nThis is a very common interview question.\n\n| Feature | Comparable | Comparator |\n| --- | --- | --- |\n| Package | java.lang | java.util |\n| Method | compareTo() | compare() |\n| Sorting logic | Inside the class | Outside the class |\n| Sorting options | Usually one natural order | Multiple possible orders |\n| Modifies original class | Yes | No |\n| Functional interface | Yes | Yes |\n\nEasy way to remember:\n- `Comparable` = Class compares itself with another object.\n- `Comparator` = Separate object compares two objects.\n\n## 9. Important interview concepts\n\n**Q1. What is the difference between compareTo() and equals()?**\n- `compareTo()` is used for ordering.\n- `equals()` is used for logical equality.\nThey are not required to behave identically, although consistent behavior is recommended, particularly for sorted collections.\n\n**Q2. What happens if compareTo() returns zero?**\nThe two objects are considered equal for natural ordering.\nFor a `TreeSet`, this means the second object will not be added if an existing element compares as zero.\n\n**Q3. Can we use Comparator without implementing Comparable?**\nYes. `Comparator` is independent of `Comparable`.\n\n**Q4. Can we sort a HashMap directly?**\nA `HashMap` itself does not maintain sorted order.\nYou can sort its entries and collect them into a `LinkedHashMap` to preserve that sorted iteration order.\n\n**Q5. What is a stable sort?**\nA stable sort preserves the relative order of elements that compare equally.\nJava's list sorting methods are stable.\n\n## 10. Spring Boot connection\n\nImagine an Employee Management API.\n\nYou have an endpoint:\n\n```text\nGET /employees\n```\n\nYou want to support:\n\n```text\nGET /employees?sortBy=salary\n```\n\nOr:\n\n```text\nGET /employees?sortBy=name\n```\n\nIn a Spring Data JPA application, you can use its `Sort` and `Pageable` features to handle sorting at the database-query level.\n\nFor example:\n\n```java\nemployeeRepository.findAll(\n    Sort.by(Sort.Direction.DESC, \"salary\")\n);\n```\n\nThis is how sorting becomes useful in real backend applications.\n\n## 11. Practical exercises\n\nTry these using the `Employee` class.\n\n**Exercise 1 – Comparable**\nImplement `Comparable` to sort employees by ID in ascending order.\n\n**Exercise 2 – Comparator**\nSort employees by salary in descending order.\n\n**Exercise 3 – Multiple fields**\nSort employees by:\n- Department alphabetically.\n- Salary descending within the same department.\n\n**Exercise 4 – Predict the output**\n\n```java\nList<Integer> numbers = new ArrayList<>(\n    Arrays.asList(40, 10, 30, 20)\n);\n\nnumbers.sort(Comparator.reverseOrder());\n\nSystem.out.println(numbers);\n```\n\nWhat will be printed?",
  "quiz": {
    "title": "Comparable & Comparator quiz",
    "questions": [
      {
        "prompt": "Which method belongs to Comparable?",
        "options": [
          "compare()",
          "compareTo()",
          "sort()",
          "equalsTo()"
        ],
        "correct": 1,
        "explanation": "Comparable defines compareTo(T other)."
      },
      {
        "prompt": "Where is Comparator defined?",
        "options": [
          "java.lang",
          "java.io",
          "java.util",
          "java.sql"
        ],
        "correct": 2,
        "explanation": "Comparator belongs to the java.util package."
      },
      {
        "prompt": "Which one supports multiple sorting strategies?",
        "options": [
          "Comparable",
          "Comparator",
          "Object",
          "Iterable"
        ],
        "correct": 1,
        "explanation": "You can create multiple Comparator implementations for different sorting criteria."
      },
      {
        "prompt": "What does Comparator.comparingDouble() do?",
        "options": [
          "Sorts strings",
          "Compares objects using a double-valued key",
          "Converts objects to double",
          "Removes duplicate values"
        ],
        "correct": 1,
        "explanation": "It creates a comparator based on a double-valued sort key."
      },
      {
        "prompt": "What does thenComparing() help achieve?",
        "options": [
          "Reverse an entire list",
          "Sort using a secondary criterion",
          "Remove duplicate objects",
          "Convert a list into a map"
        ],
        "correct": 1,
        "explanation": "thenComparing adds another sorting criterion when the previous comparison is equal."
      }
    ]
  }
});
})();
