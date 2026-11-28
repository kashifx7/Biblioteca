(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t17", {
    title: "Topic 17 – Java Collections Framework (Part 1)",
    summary:
      "Core Collections hierarchy — List (ArrayList, LinkedList), Set (HashSet, LinkedHashSet, TreeSet), and Map (HashMap, LinkedHashMap, TreeMap) with Spring Boot usage.",
    classHierarchy: {
      type: "hierarchy",
      title: "Java Collections Framework Hierarchy",
      subtitle: "Notice that Collection, List, Set, and Map are interfaces — and Map does NOT extend Collection.",
      tiers: [
        {
          nodes: [
            { name: "Iterable<E>", kind: "interface", sub: "java.lang", detail: "Enables enhanced for-each iteration across collections." },
            { name: "Map<K, V>", kind: "interface", sub: "Separate interface (java.util)", detail: "Stores key-value pairs with unique keys. Part of the Collections Framework, but does not extend Collection." }
          ]
        },
        {
          relation: "extends Iterable",
          nodes: [
            { name: "Collection<E>", kind: "interface", sub: "java.util", detail: "Root interface for List, Set, and Queue." }
          ]
        },
        {
          relation: "extends Collection",
          nodes: [
            { name: "List<E>", kind: "interface", sub: "Ordered, duplicates allowed", detail: "Index-based ordered collection." },
            { name: "Set<E>", kind: "interface", sub: "Unique elements only", detail: "No duplicate elements allowed." }
          ]
        },
        {
          relation: "implements List / Set / Map",
          nodes: [
            { name: "ArrayList / LinkedList / Vector", kind: "class", sub: "implements List", detail: "ArrayList (dynamic array) and LinkedList (doubly linked list)." },
            { name: "HashSet / LinkedHashSet / TreeSet", kind: "class", sub: "implements Set", detail: "Unordered O(1), insertion-ordered O(1), or sorted O(log n)." },
            { name: "HashMap / LinkedHashMap / TreeMap", kind: "class", sub: "implements Map", detail: "Unordered, insertion-ordered, or key-sorted key-value stores." }
          ]
        }
      ],
      caption: "Important: Map is part of the Collections Framework, but it does not extend the Collection interface."
    },
    diagrams: {
      "arraylist-repr": {
        type: "grid",
        title: "Conceptual ArrayList representation",
        cols: 4,
        items: [
          { title: "Rahul", sub: "Index 0", tone: "info" },
          { title: "Amit", sub: "Index 1", tone: "info" },
          { title: "Priya", sub: "Index 2", tone: "info" },
          { title: "Karan", sub: "Index 3", tone: "info" }
        ],
        caption: "Each element can be accessed using its index."
      },
      "linkedlist-repr": {
        type: "flow",
        direction: "row",
        title: "Conceptual LinkedList representation",
        steps: [
          { kicker: "Node 1", title: "10", tone: "info" },
          { kicker: "Node 2", title: "20", edgeLabel: "prev ⇄ next", tone: "info" },
          { kicker: "Node 3", title: "30", edgeLabel: "prev ⇄ next", tone: "info" }
        ],
        caption: "Each node links to both its previous and next node."
      }
    },
    markdown: `We've completed Core Java and OOP. Now we're entering Advanced Java. The first topic is the Java Collections Framework, which is extremely important for backend development, Spring Boot, and coding interviews.

## 1. What is the Collections Framework?

Suppose you have an employee management application and need to store employee names, IDs, details, and unique email addresses. Arrays have limitations:

\`\`\`java
String[] employees = new String[3];

employees[0] = "Rahul";
employees[1] = "Amit";
employees[2] = "Priya";
\`\`\`

Problems:
- Fixed size.
- Difficult to add or remove elements dynamically.
- Limited built-in operations.
- Managing unique values or key-value relationships requires additional logic.

**Definition:** The Java Collections Framework is a set of interfaces and classes used to store, manage, and manipulate groups of objects.

## 2. Collections Framework hierarchy

**Important:** \`Map\` is part of the Collections Framework, but it does not extend the \`Collection\` interface. *(Inspect the interactive hierarchy flowchart at the top of this lesson.)*

## 3. List interface

A \`List\` is an ordered collection that allows duplicate elements.

\`\`\`java
import java.util.*;

public class Main {
    public static void main(String[] args) {

        List<String> employees = new ArrayList<>();

        employees.add("Rahul");
        employees.add("Amit");
        employees.add("Priya");
        employees.add("Rahul");

        System.out.println(employees);
    }
}
\`\`\`

Output:

\`\`\`text
[Rahul, Amit, Priya, Rahul]
\`\`\`

Notice: duplicates are allowed, insertion order is maintained, and elements can be accessed using indexes.

### Important List methods

| Method | Purpose |
| --- | --- |
| \`add()\` | Add an element |
| \`get()\` | Get element by index |
| \`set()\` | Replace an element |
| \`remove()\` | Remove an element |
| \`size()\` | Get number of elements |
| \`contains()\` | Check if element exists |
| \`isEmpty()\` | Check whether list is empty |
| \`clear()\` | Remove all elements |

\`\`\`java
List<String> names = new ArrayList<>();

names.add("Rahul");
names.add("Amit");
names.add("Priya");

System.out.println(names.get(0));

names.set(1, "Karan");

names.remove("Priya");

System.out.println(names);
System.out.println(names.size());
\`\`\`

Output:

\`\`\`text
Rahul
[Rahul, Karan]
2
\`\`\`

### Important: Generics

\`\`\`java
List<String> names = new ArrayList<>();

names.add("Rahul");
// names.add(100); // Compilation error
\`\`\`

Generics provide compile-time type safety.

## 4. ArrayList

\`ArrayList\` internally uses a dynamically growing array.

{{diagram:arraylist-repr}}

\`\`\`java
List<Integer> numbers = new ArrayList<>();

numbers.add(10);
numbers.add(20);
numbers.add(30);

System.out.println(numbers.get(1));
\`\`\`

Output:

\`\`\`text
20
\`\`\`

### ArrayList performance

| Operation | Typical performance |
| --- | --- |
| Access by index | \`O(1)\` |
| Add at end | \`O(1)\` amortized |
| Insert in middle | \`O(n)\` |
| Remove from middle | \`O(n)\` |
| Search by value | \`O(n)\` |

Why is inserting in the middle \`O(n)\`? Because existing elements may need to shift to make space. For most everyday Java applications, \`ArrayList\` is a good default choice.

## 5. LinkedList

Unlike \`ArrayList\`, \`LinkedList\` uses a doubly linked structure where each node contains data plus references to the previous and next nodes.

{{diagram:linkedlist-repr}}

\`\`\`java
LinkedList<String> names = new LinkedList<>();

names.add("Rahul");
names.add("Amit");
names.add("Priya");

names.addFirst("Karan");
names.addLast("Vikas");

System.out.println(names);
\`\`\`

Output:

\`\`\`text
[Karan, Rahul, Amit, Priya, Vikas]
\`\`\`

### ArrayList vs LinkedList

| Feature | ArrayList | LinkedList |
| --- | --- | --- |
| Internal structure | Dynamic array | Doubly linked list |
| Access by index | Fast \`O(1)\` | \`O(n)\` |
| Add at end | \`O(1)\` amortized | \`O(1)\` |
| Add at beginning | \`O(n)\` | \`O(1)\` |
| Remove first element | \`O(n)\` | \`O(1)\` |
| Memory usage | Generally lower | Higher due to node references |

**Interview tip:** Don't assume \`LinkedList\` is always faster for insertion and deletion. \`ArrayList\` often performs better in real applications due to memory locality and lower overhead.

## 6. Set interface

A \`Set\` is a collection that does not allow duplicate elements.

\`\`\`java
Set<String> names = new HashSet<>();

names.add("Rahul");
names.add("Amit");
names.add("Priya");
names.add("Rahul");

System.out.println(names);
\`\`\`

Possible output:

\`\`\`text
[Priya, Rahul, Amit]
\`\`\`

### Three important Set implementations

1. **\`HashSet\`:** No guaranteed order, no duplicates, \`O(1)\` average operations.
2. **\`LinkedHashSet\`:** Maintains insertion order.

\`\`\`java
Set<Integer> numbers = new LinkedHashSet<>();

numbers.add(30);
numbers.add(10);
numbers.add(20);

System.out.println(numbers);
\`\`\`

Output:

\`\`\`text
[30, 10, 20]
\`\`\`

3. **\`TreeSet\`:** Stores elements in sorted order.

\`\`\`java
Set<Integer> numbers = new TreeSet<>();

numbers.add(30);
numbers.add(10);
numbers.add(20);

System.out.println(numbers);
\`\`\`

Output:

\`\`\`text
[10, 20, 30]
\`\`\`

### Set comparison

| Feature | HashSet | LinkedHashSet | TreeSet |
| --- | --- | --- | --- |
| Duplicates | No | No | No |
| Order | No guarantee | Insertion order | Sorted order |
| Typical operations | \`O(1)\` average | \`O(1)\` average | \`O(log n)\` |
| Internal structure | Hash table | Hash table + linked ordering | Tree |

## 7. Map interface

A \`Map\` stores data in key-value pairs. Keys must be unique; values can be duplicated.

\`\`\`java
import java.util.*;

public class Main {
    public static void main(String[] args) {

        Map<Integer, String> employees = new HashMap<>();

        employees.put(101, "Rahul");
        employees.put(102, "Amit");
        employees.put(103, "Priya");

        System.out.println(employees.get(101));
    }
}
\`\`\`

Output:

\`\`\`text
Rahul
\`\`\`

### Important Map methods

| Method | Purpose |
| --- | --- |
| \`put()\` | Add or update a key-value pair |
| \`get()\` | Get value using key |
| \`remove()\` | Remove a key |
| \`containsKey()\` | Check if key exists |
| \`containsValue()\` | Check if value exists |
| \`keySet()\` | Get all keys |
| \`values()\` | Get all values |
| \`entrySet()\` | Get all key-value entries |
| \`getOrDefault()\` | Get value or a fallback |
| \`putIfAbsent()\` | Insert only if key is absent |

\`\`\`java
Map<Integer, String> employees = new HashMap<>();

employees.put(101, "Rahul");
employees.put(102, "Amit");

employees.put(101, "Karan");

System.out.println(employees.get(101));
System.out.println(employees.size());
\`\`\`

Output:

\`\`\`text
Karan
2
\`\`\`

### Iterating over a Map

\`\`\`java
for (Map.Entry<Integer, String> entry : employees.entrySet()) {

    System.out.println(
        entry.getKey() + " : " + entry.getValue()
    );
}
\`\`\`

### Three important Map implementations

| Implementation | Ordering |
| --- | --- |
| \`HashMap\` | No guaranteed order |
| \`LinkedHashMap\` | Insertion order by default |
| \`TreeMap\` | Sorted by key |

## 8. Real-world Spring Boot connection

\`\`\`java
@Service
public class EmployeeService {

    private List<Employee> employees = new ArrayList<>();

    public List<Employee> getAllEmployees() {
        return employees;
    }

    public Employee getEmployeeById(int id) {
        return employees.stream()
            .filter(emp -> emp.getId() == id)
            .findFirst()
            .orElse(null);
    }
}
\`\`\`

Later, Spring Data JPA will usually return types such as \`List<Employee>\` when fetching multiple database records.

## 9. Quick revision

| Requirement | Recommended collection |
| --- | --- |
| Store ordered items with duplicates | \`ArrayList\` |
| Frequent operations at both ends | \`LinkedList\` |
| Store unique elements | \`HashSet\` |
| Store unique elements in insertion order | \`LinkedHashSet\` |
| Store unique sorted elements | \`TreeSet\` |
| Store key-value pairs | \`HashMap\` |
| Store key-value pairs in insertion order | \`LinkedHashMap\` |
| Store key-value pairs sorted by key | \`TreeMap\` |

## 10. Interview questions

1. What is the Java Collections Framework?
2. What is the difference between \`Collection\` and \`Collections\`?
3. What is the difference between \`List\`, \`Set\` and \`Map\`?
4. \`ArrayList\` vs \`LinkedList\`?
5. \`HashSet\` vs \`LinkedHashSet\` vs \`TreeSet\`?
6. \`HashMap\` vs \`Hashtable\`?
7. Can \`HashMap\` contain null keys and values?
8. Why is \`Map\` not a child of \`Collection\`?
9. What is the purpose of Generics?
10. What happens when you insert an existing key into \`HashMap\`?

## 11. Practice exercises

### Exercise 1 – ArrayList
Create a list of five employee names. Add, remove, update, and retrieve elements.

### Exercise 2 – HashSet
Create a list of numbers containing duplicates. Convert it into a \`HashSet\` and print the unique numbers.

### Exercise 3 – HashMap
Create a \`HashMap\` containing five employee IDs and employee names. Print all key-value pairs.

### Exercise 4 – Frequency counter
Given \`int[] numbers = {1, 2, 2, 3, 3, 3, 4};\`, use a \`HashMap\` to count how many times each number appears.`,
    quiz: {
      title: "Collections quiz",
      questions: [
        {
          prompt: "Which collection allows duplicates and maintains insertion order?",
          options: ["HashSet", "ArrayList", "TreeSet", "HashMap"],
          correct: 1,
          explanation: "ArrayList maintains insertion order and allows duplicates."
        },
        {
          prompt: "Which collection stores unique elements in sorted order?",
          options: ["HashSet", "LinkedHashSet", "TreeSet", "ArrayList"],
          correct: 2,
          explanation: "TreeSet maintains elements in sorted order without duplicates."
        },
        {
          prompt: "Which collection stores key-value pairs?",
          options: ["List", "Set", "Map", "Collection"],
          correct: 2,
          explanation: "Map stores values associated with unique keys."
        },
        {
          prompt: "What happens when you put an existing key into a HashMap?",
          options: [
            "A duplicate key is created",
            "The existing value is replaced",
            "The entry is ignored always",
            "An exception is thrown"
          ],
          correct: 1,
          explanation: "Putting an existing key updates its associated value."
        },
        {
          prompt: "What is the average time complexity of HashSet contains()?",
          options: ["O(n)", "O(log n)", "O(1)", "O(n²)"],
          correct: 2,
          explanation: "HashSet generally provides O(1) average lookup time, assuming good hash distribution."
        }
      ]
    }
  });
})();
