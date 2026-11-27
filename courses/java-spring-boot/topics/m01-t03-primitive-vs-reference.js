(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m01-t03", {
    title: "Topic 3 – Primitive vs Reference Data Types",
    summary:
      "How Java stores data, what happens when you create objects, Stack vs Heap memory, Pass-by-value, == vs .equals(), and String vs StringBuilder.",
    classHierarchy: {
      type: "hierarchy",
      title: "Reference Classes Covered in This Topic",
      subtitle: "Reference variables point to objects on the Heap; String and StringBuilder both implement CharSequence.",
      tiers: [
        {
          nodes: [
            { name: "Object", kind: "class", sub: "java.lang · default equals()", detail: "Default Object.equals() checks reference identity (same as ==)." },
            { name: "CharSequence", kind: "interface", sub: "java.lang", detail: "Common interface implemented by both String and StringBuilder." }
          ]
        },
        {
          relation: "extends Object · implements CharSequence",
          nodes: [
            { name: "String", kind: "class", sub: "Immutable · overrides equals()", detail: "Immutable text object; literals reuse the String Pool." },
            { name: "StringBuilder", kind: "class", sub: "Mutable · not thread-safe", detail: "Modifies its internal character buffer in place." },
            { name: "Employee", kind: "class", sub: "Custom class", detail: "Created with new Employee(); variables hold references pointing to the Heap object." }
          ]
        }
      ]
    },
    diagrams: {
      "prim-copy": {
        type: "grid",
        title: "Primitive variable copying",
        cols: 2,
        items: [
          { kicker: "Variable a", title: "10", tone: "info" },
          { kicker: "Variable b", title: "20", tone: "accent" }
        ],
        caption: "Two independent values after assignment and modification."
      },
      "ref-copy": {
        type: "flow",
        title: "Reference copying",
        steps: [
          {
            cols: 2,
            grid: [
              { kicker: "Reference", title: "e1" },
              { kicker: "Reference", title: "e2" }
            ]
          },
          { title: "One Employee object", sub: "name = \"David\"", edgeLabel: "both point to", tone: "accent" }
        ],
        caption: "Both references point to this same object."
      },
      "stack-heap": {
        type: "grid",
        title: "Simplified JVM memory view",
        cols: 2,
        items: [
          {
            kicker: "Stack (main thread)",
            title: "age = 25 · emp → ref",
            sub: "Primitive local variable + Local reference variable",
            tone: "info"
          },
          {
            kicker: "Heap",
            title: "Employee object",
            sub: "name = \"John\" (created using new Employee())",
            tone: "success"
          }
        ],
        caption: "Reference points from Stack to Heap. Simplified conceptual model."
      },
      "string-pool": {
        type: "flow",
        title: "String pool concept",
        steps: [
          {
            cols: 2,
            grid: [
              { title: "s1 = \"Java\"" },
              { title: "s2 = \"Java\"" }
            ]
          },
          { kicker: "String pool", title: "\"Java\"", sub: "One shared String object", tone: "success" }
        ]
      }
    },
    markdown: `This topic will help you understand:
- How Java stores data.
- What happens when you create objects.
- Why two variables can refer to the same object.
- How Java passes arguments to methods.
- Why \`==\` and \`.equals()\` behave differently.

## 1. First, understand the fundamental difference

Java has two broad categories of data types.

- **Primitive data type:** Stores a value directly.

\`\`\`java
int a = 10;
int b = a;
\`\`\`

Here, \`a\` and \`b\` contain independent integer values.

- **Reference data type:** Stores a reference to an object.

\`\`\`java
Employee e1 = new Employee();
Employee e2 = e1;
\`\`\`

Here, both references point to the same \`Employee\` object.

## 2. Primitive data types – How copying works

Consider:

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int a = 10;
        int b = a;

        b = 20;

        System.out.println(a);
        System.out.println(b);
    }
}
\`\`\`

Output:

\`\`\`text
10
20
\`\`\`

Why? When you write \`int b = a;\`, Java copies the value of \`a\` into \`b\`. Changing \`b\` does not affect \`a\`.

{{diagram:prim-copy}}

## 3. Reference data types – How copying works

Now let's create an \`Employee\` class.

\`\`\`java
class Employee {
    String name;
}

public class Main {
    public static void main(String[] args) {

        Employee e1 = new Employee();
        e1.name = "John";

        Employee e2 = e1;
        e2.name = "David";

        System.out.println(e1.name);
        System.out.println(e2.name);
    }
}
\`\`\`

Output:

\`\`\`text
David
David
\`\`\`

Why did both print \`David\`?

Because \`Employee e2 = e1;\` copies the reference, not the \`Employee\` object. Both variables refer to the same object.

{{diagram:ref-copy}}

This concept is extremely important when working with Java objects, collections and Spring services.

## 4. Stack vs Heap memory

This is where we connect primitive and reference variables to JVM memory.

The JVM uses different runtime memory areas. Two important areas are:

### Stack memory
- Each thread has its own JVM stack.
- Stores method call frames.
- Holds local variables and intermediate calculations.
- Each method call creates a new stack frame.
- Frames are removed when methods complete.

### Heap memory
- Shared runtime memory area across threads.
- Stores objects and arrays.
- Managed by the garbage collector.
- Objects can remain in memory beyond the method that created them, while reachable.

Example:

\`\`\`java
class Employee {
    String name;
}

public class Main {
    public static void main(String[] args) {

        int age = 25;

        Employee emp = new Employee();
        emp.name = "John";
    }
}
\`\`\`

{{diagram:stack-heap}}

**One important clarification:** this is a simplified conceptual diagram. JVM implementations can optimise how values are represented, so don't assume every local variable always occupies a physical stack slot or that every object necessarily has a straightforward heap allocation.

### What happens when a method finishes?

\`\`\`java
public static void main(String[] args) {
    Employee emp = new Employee();
    emp.name = "John";
}
\`\`\`

When \`main()\` finishes:
- Its stack frame is removed.
- The local reference \`emp\` disappears.
- If no other reachable reference points to that \`Employee\` object, it becomes eligible for garbage collection.

**Important:** Eligible for garbage collection does not mean immediately deleted.

## 5. What is Garbage Collection?

Garbage Collection (GC) is the JVM's automatic memory management mechanism. It identifies objects that are no longer reachable and reclaims their memory.

Example:

\`\`\`java
class Employee {
    String name;
}

public class Main {
    public static void main(String[] args) {

        Employee e1 = new Employee();
        e1.name = "John";

        e1 = null;
    }
}
\`\`\`

Initially:

\`\`\`text
e1 ──────> Employee object
\`\`\`

After \`e1 = null;\`, the reference no longer points to the object. If no other reference exists, the object becomes eligible for garbage collection.

**Interview question: Can we force garbage collection?**

You can request it using:

\`\`\`java
System.gc();
\`\`\`

But the JVM is not guaranteed to run garbage collection immediately.

## 6. Pass-by-value in Java

A common interview question: **Is Java pass-by-value or pass-by-reference?**

**Answer:** Java is always pass-by-value.

### Case A: Passing primitive values

\`\`\`java
public class Main {

    static void changeValue(int number) {
        number = 100;
    }

    public static void main(String[] args) {

        int value = 10;

        changeValue(value);

        System.out.println(value);
    }
}
\`\`\`

Output:

\`\`\`text
10
\`\`\`

Why? The method receives a copy of the primitive value. Changing the method parameter does not change the original variable.

### Case B: Passing object references

\`\`\`java
class Employee {
    String name;
}

public class Main {

    static void changeName(Employee emp) {
        emp.name = "David";
    }

    public static void main(String[] args) {

        Employee employee = new Employee();
        employee.name = "John";

        changeName(employee);

        System.out.println(employee.name);
    }
}
\`\`\`

Output:

\`\`\`text
David
\`\`\`

Why? The method receives a copy of the reference. Both references point to the same object. The method modifies that shared object's field.

### The tricky part: Reassigning the reference

\`\`\`java
class Employee {
    String name;
}

public class Main {

    static void changeEmployee(Employee emp) {
        emp = new Employee();
        emp.name = "David";
    }

    public static void main(String[] args) {

        Employee employee = new Employee();
        employee.name = "John";

        changeEmployee(employee);

        System.out.println(employee.name);
    }
}
\`\`\`

Output:

\`\`\`text
John
\`\`\`

Why? Because \`emp\` is only a copy of the original reference. When we execute \`emp = new Employee();\`, we change the method's local reference, not the original \`employee\` reference.

| Operation inside method | Original object affected? |
| --- | --- |
| Modify object field | Yes |
| Modify array element | Yes |
| Add item to passed mutable List | Yes |
| Reassign method parameter | No |
| Assign parameter to null | No |

## 7. == vs .equals()

- **\`==\` operator:** For primitives, compares values. For references, compares object identity (whether they refer to the same object).
- **\`.equals()\` method:** Compares logical equality according to the implementation of that method. The default implementation in \`Object\` behaves like identity comparison. Classes such as \`String\` override it to compare content.

### Example 1: Comparing primitive values

\`\`\`java
int a = 10;
int b = 10;
System.out.println(a == b);
\`\`\`

Output:

\`\`\`text
true
\`\`\`

### Example 2: Comparing Strings

\`\`\`java
String s1 = new String("Java");
String s2 = new String("Java");

System.out.println(s1 == s2);
System.out.println(s1.equals(s2));
\`\`\`

Output:

\`\`\`text
false
true
\`\`\`

Why?
- \`s1 == s2\` → \`false\` because they are two distinct String objects.
- \`s1.equals(s2)\` → \`true\` because their contents are equal.

### Example 3: String literal comparison

\`\`\`java
String s1 = "Java";
String s2 = "Java";

System.out.println(s1 == s2);
\`\`\`

Output:

\`\`\`text
true
\`\`\`

Why? Java uses a String pool to reuse identical string literals in many circumstances. Both references point to the same pooled String object.

{{diagram:string-pool}}

**Best practice:** When comparing String contents, use \`.equals()\` rather than \`==\`.

For null-safe comparison:

\`\`\`java
String status = null;
System.out.println("ACTIVE".equals(status));
\`\`\`

Output:

\`\`\`text
false
\`\`\`

This avoids a \`NullPointerException\` that would occur with \`status.equals("ACTIVE")\`.

## 8. Mutable vs Immutable objects

- **Immutable object:** Once created, its internal state cannot be changed. Example: \`String\`.

\`\`\`java
String name = "John";
name.concat(" Smith");
System.out.println(name);
\`\`\`

Output:

\`\`\`text
John
\`\`\`

Why? \`concat()\` returns a new \`String\`. It doesn't modify the original.

Correct usage:

\`\`\`java
name = name.concat(" Smith");
System.out.println(name);
\`\`\`

Output:

\`\`\`text
John Smith
\`\`\`

- **Mutable object:** Its state can be modified after creation. Example: \`StringBuilder\`.

\`\`\`java
StringBuilder name = new StringBuilder("John");
name.append(" Smith");
System.out.println(name);
\`\`\`

Output:

\`\`\`text
John Smith
\`\`\`

| Feature | String | StringBuilder |
| --- | --- | --- |
| Mutable | No | Yes |
| Modification | Creates new String | Modifies existing object |
| Thread-safe | Yes, due to immutability | No |
| Common use | Text values | Building/modifying text |

## Topic 3 – Complete revision summary

| Concept | Key takeaway |
| --- | --- |
| Primitive | Holds a primitive value |
| Reference | Holds a reference to an object |
| Stack | Method execution frames |
| Heap | Objects and arrays |
| Garbage Collection | Reclaims unreachable objects |
| Pass-by-value | Java always passes arguments by value |
| \`==\` | Compares primitive values or reference identity |
| \`.equals()\` | Compares logical equality when implemented |
| String | Immutable |
| StringBuilder | Mutable |

## Topic 3 – Interview questions

1. What is the difference between primitive and reference data types?
2. What is the difference between Stack and Heap memory?
3. What happens when we assign one object reference to another?
4. Is Java pass-by-value or pass-by-reference?
5. Why does changing an object's property inside a method affect the original object?
6. Why does \`==\` return false for two different String objects with identical content?
7. What is String Pool?
8. Can we force garbage collection?
9. What is the difference between String and StringBuilder?
10. What happens when an object becomes unreachable?

## Practical exercises

### Exercise 1 – Predict the output

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int a = 10;
        int b = a;
        b = 50;

        System.out.println(a);
        System.out.println(b);
    }
}
\`\`\`

### Exercise 2 – Object references

\`\`\`java
class Employee {
    String name;
}

public class Main {
    public static void main(String[] args) {

        Employee e1 = new Employee();
        e1.name = "John";

        Employee e2 = e1;
        e2.name = "David";

        e1 = new Employee();
        e1.name = "Alex";

        System.out.println(e1.name);
        System.out.println(e2.name);
    }
}
\`\`\`

Predict both outputs and explain why.

### Exercise 3 – Pass-by-value

\`\`\`java
public class Main {

    static void modify(int x) {
        x = 100;
    }

    public static void main(String[] args) {

        int number = 50;
        modify(number);

        System.out.println(number);
    }
}
\`\`\`

Why doesn't the original value change?

### Exercise 4 – String comparison

\`\`\`java
public class Main {
    public static void main(String[] args) {

        String s1 = "Java";
        String s2 = "Java";
        String s3 = new String("Java");

        System.out.println(s1 == s2);
        System.out.println(s1 == s3);
        System.out.println(s1.equals(s3));
    }
}
\`\`\`

Predict all three outputs.

### Exercise 5 – StringBuilder

\`\`\`java
public class Main {
    public static void main(String[] args) {

        StringBuilder sb = new StringBuilder("Hello");
        sb.append(" Java");

        System.out.println(sb);
    }
}
\`\`\`

Explain why the original object changes.`,
    quiz: {
      title: "Topic 3 knowledge check",
      questions: [
        {
          prompt: "What happens when Employee e2 = e1 is executed?",
          options: [
            "A new Employee object is created",
            "The object is copied completely",
            "The reference is copied",
            "The object is deleted"
          ],
          correct: 2,
          explanation: "Both variables now refer to the same object."
        },
        {
          prompt: "Which memory area is shared across JVM threads?",
          options: ["Each thread's stack", "Heap", "Local method frame", "CPU register only"],
          correct: 1,
          explanation: "The JVM heap is shared between threads."
        },
        {
          prompt: "Is Java pass-by-reference?",
          options: [
            "Yes, always",
            "Only for objects",
            "Only for primitives",
            "No, Java is always pass-by-value"
          ],
          correct: 3,
          explanation: "For objects, the value being copied is the reference."
        },
        {
          prompt: "What does == compare for objects?",
          options: [
            "Only their field values",
            "Their reference identity",
            "Their hash code",
            "Their class name"
          ],
          correct: 1,
          explanation: "It checks whether both references identify the same object."
        },
        {
          prompt: "Which one is immutable?",
          options: ["StringBuilder", "ArrayList", "String", "HashMap"],
          correct: 2,
          explanation: "String objects cannot be modified after creation."
        }
      ]
    }
  });
})();
