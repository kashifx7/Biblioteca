(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t18", {
  "title": "Topic 18 – HashMap Internals, hashCode() and equals() in Java",
  "summary": "How HashMap actually stores and retrieves data internally using hashing, hashCode(), equals(), collisions, and resizing.",
  "classHierarchy": {
    "type": "hierarchy",
    "title": "Map & HashMap Class / Interface Hierarchy",
    "subtitle": "How HashMap relates to Map, AbstractMap, and Set / HashSet.",
    "tiers": [
      {
        "nodes": [
          {
            "name": "Map<K, V>",
            "kind": "interface",
            "sub": "java.util",
            "detail": "Root key-value mapping contract (put, get, remove, containsKey)."
          },
          {
            "name": "Set<E>",
            "kind": "interface",
            "sub": "java.util",
            "detail": "Unique elements contract; HashSet uses a HashMap internally."
          }
        ]
      },
      {
        "relation": "implements / extends",
        "nodes": [
          {
            "name": "AbstractMap<K, V>",
            "kind": "abstract",
            "sub": "implements Map<K, V>",
            "detail": "Skeletal Map implementation extended by HashMap."
          },
          {
            "name": "HashMap<K, V>",
            "kind": "class",
            "sub": "extends AbstractMap · implements Map",
            "detail": "Hash-table Map using hashCode(), equals(), buckets, and Red-Black Trees."
          },
          {
            "name": "HashSet<E>",
            "kind": "class",
            "sub": "implements Set<E>",
            "detail": "Stores unique elements as keys inside an internal HashMap."
          }
        ]
      }
    ]
  },
  "diagrams": {
    "hashmap-storage": {
      "type": "flow",
      "title": "Conceptual HashMap storage",
      "steps": [
        {
          "title": "Key: 101",
          "tone": "accent"
        },
        {
          "title": "hashCode()",
          "edgeLabel": "step 1"
        },
        {
          "title": "Hash calculation",
          "edgeLabel": "step 2"
        },
        {
          "edgeLabel": "bucket index",
          "cols": 4,
          "grid": [
            {
              "kicker": "Bucket 0",
              "title": "Empty"
            },
            {
              "kicker": "Bucket 1",
              "title": "101 → Rahul",
              "tone": "success"
            },
            {
              "kicker": "Bucket 2",
              "title": "Empty"
            },
            {
              "kicker": "Bucket 3",
              "title": "Empty"
            }
          ]
        }
      ],
      "caption": "Illustrative buckets only. Actual HashMap indexing uses the hash and current table capacity."
    },
    "hashmap-collision": {
      "type": "flow",
      "title": "Illustration of a collision",
      "steps": [
        {
          "title": "Bucket 2",
          "tone": "warn"
        },
        {
          "title": "Key A | Value: Rahul",
          "tone": "info"
        },
        {
          "title": "Key B | Value: Amit",
          "tone": "info"
        }
      ],
      "caption": "Conceptual linked bucket. Actual implementation details depend on the bucket size and table capacity."
    },
    "hashmap-resizing": {
      "type": "grid",
      "title": "Example: HashMap resizing",
      "cols": 2,
      "items": [
        {
          "kicker": "Before",
          "title": "16 Buckets",
          "sub": "12 entries threshold"
        },
        {
          "kicker": "After",
          "title": "32 Buckets",
          "sub": "24 entries threshold",
          "tone": "success"
        }
      ],
      "caption": "Illustration of the default resizing behavior when the threshold is exceeded."
    }
  },
  "markdown": "This is one of the most important topics in Advanced Java and frequently appears in Java developer interviews.\n\nIn the previous lesson, we learned that HashMap stores data in key-value pairs.\n\nNow we'll understand how HashMap actually stores and retrieves data internally.\n\n## 1. Quick revision: What is HashMap?\n\nA HashMap stores data using key-value pairs.\n\n```java\nMap<Integer, String> employees = new HashMap<>();\n\nemployees.put(101, \"Rahul\");\nemployees.put(102, \"Amit\");\nemployees.put(103, \"Priya\");\n\nSystem.out.println(employees.get(101));\n```\n\nOutput:\n\n```text\nRahul\n```\n\nHere:\n- `101` is the key.\n- `\"Rahul\"` is the value.\n- Keys must be unique.\n- Values can be duplicated.\n- One `null` key and multiple `null` values are allowed.\n\nBut how does Java know where to store employee 101?\n\nThat's where hashing comes in.\n\n## 2. What is hashing?\n\nHashing is a technique used to convert an object's key into a hash value.\n\nThink of a large office with hundreds of employees.\n\nInstead of searching every employee manually, you assign each employee a storage location using a calculation.\n\nHashMap uses a similar approach.\n\n{{diagram:hashmap-storage}}\n\nHashMap doesn't directly use the entire hash code as an array index. It calculates a bucket index from the hash and internal table capacity.\n\n## 3. What is hashCode()?\n\nEvery Java object inherits the `hashCode()` method from the `Object` class.\n\n```java\nString name = \"Rahul\";\n\nSystem.out.println(name.hashCode());\n```\n\nIt returns an integer hash value.\n\nImportant rules:\n- If two objects are equal according to `equals()`, they must have the same hash code.\n- Two objects with the same hash code are not necessarily equal.\n- A hash code does not need to be unique.\n\nFor example:\n\n```java\nString a = \"Hello\";\nString b = \"Hello\";\n\nSystem.out.println(a.hashCode());\nSystem.out.println(b.hashCode());\n\nSystem.out.println(a.equals(b));\n```\n\nOutput:\n\n```text\n69609650\n69609650\ntrue\n```\n\nBoth strings have equal content, so their hash codes are equal.\n\n## 4. What is equals()?\n\nThe `equals()` method checks whether two objects should be considered logically equal.\n\nExample:\n\n```java\nString a = new String(\"Rahul\");\nString b = new String(\"Rahul\");\n\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));\n```\n\nOutput:\n\n```text\nfalse\ntrue\n```\n\nWhy?\n- `==` checks whether both references point to the same object.\n- `equals()` checks logical equality according to the class implementation.\n\nFor `String`, `equals()` compares the content.\n\nFor a custom class, you need to implement `equals()` yourself if you want logical equality based on fields.\n\n## 5. How HashMap uses hashCode() and equals()\n\nThis is the most important part.\n\nWhen you execute:\n\n```java\nemployees.put(101, \"Rahul\");\n```\n\nHashMap broadly performs these steps:\n1. Calculates the key's hash.\n2. Uses the hash to determine the bucket.\n3. Checks whether the bucket already contains an entry with an equal key.\n4. If the key exists, replaces its value.\n5. Otherwise, inserts a new entry.\n\nWhen you execute:\n\n```java\nemployees.get(101);\n```\n\nHashMap:\n1. Calculates the hash for key 101.\n2. Locates the corresponding bucket.\n3. Checks candidate keys using hash and equality.\n4. Returns the matching value.\n\n## 6. What is a hash collision?\n\nA collision occurs when two different keys are assigned to the same bucket.\n\nFor example, imagine:\n\n```text\nKey A → Bucket 2\nKey B → Bucket 2\n```\n\nBoth keys want to use the same bucket.\n\nHashMap handles this situation internally.\n\nModern Java HashMap uses:\n- A linked structure for entries in a bucket.\n- A balanced Red-Black Tree when a bucket becomes sufficiently crowded and the table is large enough.\n\n{{diagram:hashmap-collision}}\n\n### When does HashMap convert a bucket into a tree?\n\nIn modern Java implementations:\n- Treeification is generally triggered when a bucket reaches 8 entries.\n- The table must generally have a capacity of at least 64.\n- If the table is smaller, HashMap may resize instead.\n- When a tree bucket becomes small enough, it may convert back to a linked structure.\n\nThese are implementation details, not guarantees of the `Map` interface.\n\n## 7. How does HashMap work internally? Complete example\n\nLet's create a custom `Employee` class and use it as a HashMap key.\n\n```java\nimport java.util.*;\n\nclass Employee {\n\n    int id;\n    String name;\n\n    Employee(int id, String name) {\n        this.id = id;\n        this.name = name;\n    }\n}\n\npublic class Main {\n\n    public static void main(String[] args) {\n\n        Map<Employee, String> employees = new HashMap<>();\n\n        Employee e1 = new Employee(101, \"Rahul\");\n\n        employees.put(e1, \"Developer\");\n\n        Employee e2 = new Employee(101, \"Rahul\");\n\n        System.out.println(employees.get(e2));\n    }\n}\n```\n\nWhat do you expect?\n\n**Important concept**\nThe output is:\n\n```text\nnull\n```\n\nWhy?\nAlthough `e1` and `e2` have the same field values, they are two different objects.\nOur `Employee` class has not overridden `equals()` or `hashCode()`.\nTherefore, the inherited `Object` implementations use object identity semantics for equality and hash codes.\nHashMap cannot recognize `e2` as an equal key to `e1`.\n\nLet's fix this.\n\n## 8. Overriding equals() and hashCode()\n\nWe need to tell Java that two `Employee` objects are logically equal when their IDs are equal.\n\n```java\nimport java.util.*;\n\nclass Employee {\n\n    int id;\n    String name;\n\n    Employee(int id, String name) {\n        this.id = id;\n        this.name = name;\n    }\n\n    @Override\n    public boolean equals(Object obj) {\n\n        if (this == obj) {\n            return true;\n        }\n\n        if (!(obj instanceof Employee)) {\n            return false;\n        }\n\n        Employee other = (Employee) obj;\n\n        return this.id == other.id;\n    }\n\n    @Override\n    public int hashCode() {\n        return Objects.hash(id);\n    }\n}\n```\n\nNow:\n\n```java\npublic class Main {\n\n    public static void main(String[] args) {\n\n        Map<Employee, String> employees = new HashMap<>();\n\n        Employee e1 = new Employee(101, \"Rahul\");\n        Employee e2 = new Employee(101, \"Rahul\");\n\n        employees.put(e1, \"Developer\");\n\n        System.out.println(employees.get(e2));\n    }\n}\n```\n\nOutput:\n\n```text\nDeveloper\n```\n\nNow HashMap recognizes both objects as logically equal.\n\n**Important:** Always override `hashCode()` whenever you override `equals()` for objects intended to be used as HashMap keys or HashSet elements.\n\n## 9. What happens if you override equals() but not hashCode()?\n\nThis is a very common interview question.\n\nSuppose:\n\n```java\nclass Employee {\n\n    int id;\n\n    Employee(int id) {\n        this.id = id;\n    }\n\n    @Override\n    public boolean equals(Object obj) {\n\n        if (!(obj instanceof Employee)) {\n            return false;\n        }\n\n        Employee other = (Employee) obj;\n\n        return this.id == other.id;\n    }\n}\n```\n\nHere:\nTwo `Employee` objects with the same ID are logically equal.\nBut they may have different hash codes because we didn't override `hashCode()`.\nHashMap first uses the hash to locate candidate entries. It might therefore look in a different bucket and fail to find the logically equal key.\n\n**Interview answer:** Overriding `equals()` without overriding `hashCode()` breaks the hash-based collection contract and can cause incorrect lookup behavior.\n\n## 10. How HashSet works internally\n\nHere's an interesting fact:\nHashSet internally uses a HashMap.\n\nExample:\n\n```java\nSet<String> names = new HashSet<>();\n\nnames.add(\"Rahul\");\nnames.add(\"Amit\");\nnames.add(\"Rahul\");\n```\n\nConceptually, HashSet stores elements as keys in an internal HashMap, using a shared dummy object as the value.\n\nSimplified representation:\n\n```text\nHashMap internally\n\n\"Rahul\" → PRESENT\n\"Amit\"  → PRESENT\n```\n\nWhen you add `\"Rahul\"` again, HashMap finds that the key already exists, so HashSet does not add a duplicate.\nThis is why understanding HashMap also helps you understand HashSet.\n\n## 11. HashMap capacity, load factor and resizing\n\nThree important terms:\n\n1. Capacity\nThe number of buckets in the internal table.\nThe default initial capacity is 16.\n\n2. Load factor\nControls when HashMap should resize its internal table.\nDefault load factor is 0.75.\n\n3. Threshold\nThe number of entries allowed before resizing is triggered.\n\nFormula:\n`Threshold = Capacity × LoadFactor`\n\nExample:\n`16 × 0.75 = 12`\n\nWhen the number of entries exceeds the threshold, HashMap generally resizes its table.\n\n{{diagram:hashmap-resizing}}\n\nResizing involves redistributing entries into the new table. This can take additional time.\n\n## 12. Time complexity of HashMap\n\n| Operation | Average case | Worst case |\n| --- | --- | --- |\n| put() | O(1) | O(n) in general |\n| get() | O(1) | O(n) in general |\n| remove() | O(1) | O(n) in general |\n\nWith well-distributed hashes, operations are generally very fast. Treeified buckets can provide O(log n) search behavior under suitable conditions.\n\n## 13. Important interview questions\n1. How does HashMap work internally?\n2. What is hashing?\n3. What is a hash collision?\n4. What is the difference between hashCode() and equals()?\n5. What happens if two objects have the same hash code?\n6. Why should we override both equals() and hashCode()?\n7. What is the default HashMap capacity?\n8. What is the default load factor?\n9. When does HashMap resize?\n10. How does HashSet work internally?\n11. What is a Red-Black Tree?\n12. Can we use a custom object as a HashMap key?\n\n## 14. One important real-world warning: Mutable HashMap keys\n\nConsider this:\n\n```java\nEmployee e1 = new Employee(101, \"Rahul\");\n\nMap<Employee, String> employees = new HashMap<>();\n\nemployees.put(e1, \"Developer\");\n\n// Changing the key's ID after insertion\ne1.id = 102;\n\nSystem.out.println(employees.get(e1));\n```\n\nThis can return `null`.\n\nWhy?\nThe object's hash code was calculated using ID 101 when it was inserted. After changing the ID to 102, its hash code changes, so HashMap may search in a different bucket.\n\n**Best practice:** Use immutable fields for HashMap keys whenever possible.\n\n## 15. Practical exercises\n\nThese are particularly useful for interviews.\n\n**Exercise 1 – Employee equality**\nCreate an `Employee` class with:\n- `id`\n- `name`\n\nOverride `equals()` and `hashCode()` using only the employee ID.\nCreate two employees with the same ID and compare them.\n\nExpected:\n\n```java\ne1.equals(e2); // true\n```\n\n**Exercise 2 – HashMap**\nCreate a HashMap containing:\n\n```text\n101 → Rahul\n102 → Amit\n103 → Priya\n```\n\nThen:\n- Retrieve employee 102.\n- Update employee 101 to Karan.\n- Remove employee 103.\n- Print the final map.\n\n**Exercise 3 – Frequency counter**\nGiven:\n\n```java\nint[] numbers = {1, 2, 2, 3, 3, 3, 4, 4};\n```\n\nUse HashMap to calculate the frequency of each number.\n\nExpected:\n\n```text\n1 = 1\n2 = 2\n3 = 3\n4 = 2\n```\n\n**Exercise 4 – Interview challenge**\nWhat will be the output?\n\n```java\nMap<String, Integer> map = new HashMap<>();\n\nmap.put(\"Java\", 10);\nmap.put(\"Python\", 20);\nmap.put(\"Java\", 30);\n\nSystem.out.println(map.size());\nSystem.out.println(map.get(\"Java\"));\n```\n\nThink about why.",
  "quiz": {
    "title": "HashMap quiz",
    "questions": [
      {
        "prompt": "What happens when two different keys have the same hash code?",
        "options": [
          "One key is deleted",
          "A collision occurs",
          "HashMap throws an exception",
          "Both keys become equal"
        ],
        "correct": 1,
        "explanation": "A collision means multiple keys map to the same bucket. HashMap handles them internally."
      },
      {
        "prompt": "Which condition is required by the hashCode contract?",
        "options": [
          "Equal objects must have equal hash codes",
          "Different objects must have different hash codes",
          "Every object must return zero",
          "Hash codes must be unique"
        ],
        "correct": 0,
        "explanation": "If equals() returns true, both objects must have the same hash code."
      },
      {
        "prompt": "What is the default HashMap load factor?",
        "options": [
          "0.5",
          "1.0",
          "0.75",
          "2.0"
        ],
        "correct": 2,
        "explanation": "The default load factor is 0.75."
      },
      {
        "prompt": "What does HashSet use internally?",
        "options": [
          "ArrayList",
          "TreeMap",
          "HashMap",
          "LinkedList"
        ],
        "correct": 2,
        "explanation": "HashSet uses a HashMap internally to store its elements as keys."
      },
      {
        "prompt": "What can happen if you change a key's hash-relevant field after inserting it into a HashMap?",
        "options": [
          "The map automatically updates every bucket",
          "Lookup may fail",
          "The map becomes sorted",
          "The key is automatically removed"
        ],
        "correct": 1,
        "explanation": "Changing hash-relevant fields can make the entry difficult to locate."
      }
    ]
  }
});
})();
