(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t34", {
    title: "Topic 34 – Java Annotations and Reflection API",
    summary:
      "Built-in annotations (@Override, @Deprecated, @SuppressWarnings, @FunctionalInterface), meta-annotations (@Target, @Retention), custom annotations, Reflection (Class, Field, Method, Constructor), and how Spring Boot scans and wires beans.",
    classHierarchy: {
      type: "hierarchy",
      title: "Java Annotations & Reflection API Hierarchy",
      subtitle:
        "Annotation, AnnotatedElement, and Member are interfaces; AccessibleObject and Executable are abstract/base classes; Class, Field, Method, and Constructor are concrete classes.",
      tiers: [
        {
          nodes: [
            {
              name: "Annotation",
              kind: "interface",
              sub: "java.lang.annotation",
              detail: "Common interface extended implicitly by every Java annotation type (@interface).",
            },
            {
              name: "AnnotatedElement",
              kind: "interface",
              sub: "isAnnotationPresent / getAnnotation",
              detail: "Implemented by Class, Field, Method, Constructor, and Package to read runtime annotations.",
            },
            {
              name: "Member",
              kind: "interface",
              sub: "getName / getModifiers",
              detail: "Implemented by Field, Method, and Constructor to describe class members.",
            },
          ],
        },
        {
          relation: "implements AnnotatedElement",
          nodes: [
            {
              name: "Class<T>",
              kind: "class",
              sub: "java.lang.Class",
              detail: "Runtime metadata representation of a loaded class, interface, enum, or annotation.",
            },
            {
              name: "AccessibleObject",
              kind: "class",
              sub: "setAccessible(boolean)",
              detail: "Base class for Field, Method, and Constructor providing runtime access control.",
            },
          ],
        },
        {
          relation: "extends AccessibleObject · implements Member",
          nodes: [
            {
              name: "Field",
              kind: "class",
              sub: "get() / set()",
              detail: "Represents a class field discovered via getDeclaredFields() or getFields().",
            },
            {
              name: "Executable",
              kind: "abstract",
              sub: "extends AccessibleObject",
              detail: "Abstract superclass shared by Method and Constructor.",
            },
          ],
        },
        {
          relation: "extends Executable",
          nodes: [
            {
              name: "Method",
              kind: "class",
              sub: "invoke(obj, args...)",
              detail: "Represents a class method that can be inspected and invoked dynamically at runtime.",
            },
            {
              name: "Constructor<T>",
              kind: "class",
              sub: "newInstance(args...)",
              detail: "Represents a constructor used by frameworks to instantiate beans dynamically.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "annotation-example": {
        type: "flow",
        title: "Example of an Annotation",
        steps: [
          { kicker: "Annotation – metadata", title: "@Override", tone: "accent" },
          { kicker: "Method", title: "public String toString()", tone: "info" },
          {
            kicker: "Compile-Time Check",
            title: "Compiler checks whether the method correctly overrides an inherited method",
            tone: "success",
          },
        ],
      },
      "retention-policies": {
        type: "grid",
        title: "Annotation Retention Policies",
        cols: 3,
        items: [
          { kicker: "RetentionPolicy", title: "SOURCE", sub: "Source code only" },
          { kicker: "RetentionPolicy", title: "CLASS", sub: "Stored in compiled class file", tone: "info" },
          {
            kicker: "RetentionPolicy",
            title: "RUNTIME",
            sub: "Can be inspected using Reflection API",
            tone: "accent",
          },
        ],
      },
      "spring-annotation-flow": {
        type: "flow",
        title: "How Spring Processes Annotated Classes",
        steps: [
          { kicker: "Step 1 – Application starts", title: "Spring Boot initializes its application context", tone: "info" },
          { kicker: "Step 2 – Component scanning", title: "Spring discovers candidate components" },
          { kicker: "Step 3 – Annotation processing", title: "Spring examines annotations and metadata", tone: "accent" },
          { kicker: "Step 4 – Bean creation and configuration", title: "Spring creates and manages application components" },
          {
            kicker: "Step 5 – Application ready",
            title: "Request mappings and dependency injection are configured",
            tone: "success",
          },
        ],
      },
    },
    markdown: `This is a particularly important topic before starting Spring Framework and Spring Boot.

Why? Because Spring Boot uses annotations extensively:

\`\`\`java
@SpringBootApplication
@RestController
@Service
@Autowired
@GetMapping
@Entity
\`\`\`

You have probably seen these annotations in Java projects. Now let's understand what they actually do and how Java processes them.

We'll divide this topic into two parts:
1. Java Annotations
2. Java Reflection API

---

## Part 1 – Java Annotations

## 1. What are Annotations?

Annotations are metadata that provide additional information about Java code.

They don't directly represent business logic. Instead, they provide information that the compiler, development tools, or frameworks can use.

For example:

\`\`\`java
@Override
public String toString() {
    return "Hello Java";
}
\`\`\`

What does \`@Override\` mean? It tells Java that this method is intended to override a method inherited from a parent class. If you accidentally write the wrong method signature, Java reports a compilation error.

Think of annotations as instructions or labels attached to your code.

{{diagram:annotation-example}}

## 2. Common Built-in Annotations

Java provides several built-in annotations. Let's understand the most important ones.

### A. \`@Override\`

Used when a method overrides a method from a parent class or implements an interface method.

\`\`\`java
class Animal {

    void sound() {
        System.out.println("Animal sound");
    }
}

class Dog extends Animal {

    @Override
    void sound() {
        System.out.println("Dog barks");
    }
}
\`\`\`

Output:

\`\`\`text
Dog barks
\`\`\`

Why use \`@Override\`? It helps catch mistakes at compile time. For example, if you accidentally write \`sounds()\` instead of \`sound()\`, Java will report an error.

### B. \`@Deprecated\`

Indicates that a class, method, or field is no longer recommended for use.

\`\`\`java
class Calculator {

    @Deprecated
    public int oldAddition(int a, int b) {
        return a + b;
    }

    public int addition(int a, int b) {
        return a + b;
    }
}
\`\`\`

When another class uses \`oldAddition()\`, the compiler or IDE can show a deprecation warning. It does not automatically delete or disable the method.

### C. \`@SuppressWarnings\`

Used to suppress specific compiler warnings.

\`\`\`java
@SuppressWarnings("unchecked")
public void example() {

    List list = new ArrayList();

    list.add("Java");
}
\`\`\`

Here, we suppress an unchecked-operation warning. Use it carefully. Suppressing a warning doesn't fix the underlying issue.

### D. \`@FunctionalInterface\`

We studied functional interfaces in Topic 22. This annotation ensures that an interface has exactly one abstract method.

\`\`\`java
@FunctionalInterface
interface Calculator {

    int add(int a, int b);
}
\`\`\`

If you add another abstract method, Java reports a compilation error. Default and static methods are allowed because they are not additional abstract methods.

---

## 3. What are Meta-Annotations?

Meta-annotations are annotations used to define other annotations. Java provides several important meta-annotations.

| Annotation | Purpose |
| --- | --- |
| \`@Target\` | Specifies where an annotation can be applied |
| \`@Retention\` | Specifies how long an annotation is retained |
| \`@Documented\` | Includes annotation information in generated documentation |
| \`@Inherited\` | Allows an annotation on a class to be inherited by subclasses |
| \`@Repeatable\` | Allows an annotation to be applied multiple times |

Let's understand the two most important ones.

### A. \`@Target\`

Suppose you want to create an annotation that can only be applied to methods. You can use \`@Target\`.

\`\`\`java
import java.lang.annotation.*;

@Target(ElementType.METHOD)
@interface MyAnnotation {
}
\`\`\`

Now you can use it on methods:

\`\`\`java
class Employee {

    @MyAnnotation
    public void display() {

        System.out.println("Employee details");
    }
}
\`\`\`

But applying \`@MyAnnotation\` to a class would cause a compilation error.

Other target types include:
- \`TYPE\` – Classes, interfaces, enums, and annotation types.
- \`FIELD\` – Fields.
- \`METHOD\` – Methods.
- \`PARAMETER\` – Method parameters.
- \`CONSTRUCTOR\` – Constructors.
- \`TYPE_USE\` – Uses of a type.

### B. \`@Retention\`

Retention defines how long annotation information is available. Java provides three retention policies:

| Policy | Meaning |
| --- | --- |
| \`SOURCE\` | Available only in source code; discarded by compiler |
| \`CLASS\` | Stored in the \`.class\` file; not necessarily available through runtime reflection |
| \`RUNTIME\` | Available at runtime through reflection |

{{diagram:retention-policies}}

This is particularly important because Spring frequently uses runtime annotations to discover classes and methods.

---

## 4. Creating Your Own Custom Annotation

Now let's create an annotation ourselves. Suppose we want to mark certain methods as important.

First, define the annotation:

\`\`\`java
import java.lang.annotation.*;

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Important {
}
\`\`\`

Now use it:

\`\`\`java
class Employee {

    @Important
    public void calculateSalary() {

        System.out.println("Calculating salary");
    }

    public void displayDetails() {

        System.out.println("Employee details");
    }
}
\`\`\`

We have created our own annotation called \`@Important\`. But how can we actually read it? This brings us to the next part.

---

## Part 2 – Java Reflection API

## 5. What is Reflection?

Reflection allows Java code to inspect information about classes, methods, constructors, fields, and annotations at runtime.

Normally, you write code like this:

\`\`\`java
Employee emp = new Employee();
emp.displayDetails();
\`\`\`

You already know the class and method names. But what if a framework needs to discover classes and methods dynamically without knowing them beforehand? That's where Reflection becomes useful.

**Simple analogy:** Imagine a company HR system. You have an employee record containing:
- Employee name.
- Employee ID.
- Department.
- Designation.

Reflection is like inspecting that record to discover its structure and information at runtime.

## 6. Understanding the Class Object

Every loaded Java class has an associated \`Class\` object. You can obtain it in three common ways.

### Method 1 – Using \`.class\`

\`\`\`java
Class<?> clazz = Employee.class;
\`\`\`

### Method 2 – Using \`getClass()\`

\`\`\`java
Employee emp = new Employee();

Class<?> clazz = emp.getClass();
\`\`\`

### Method 3 – Using \`Class.forName()\`

\`\`\`java
Class<?> clazz = Class.forName("com.example.Employee");
\`\`\`

\`Class.forName()\` loads a class by its fully qualified name and initializes it by default. The class must be available to the class loader.

## 7. Inspecting Class Information

Let's create an \`Employee\` class:

\`\`\`java
class Employee {

    private int id;

    private String name;

    public Employee() {
    }

    public void display() {
        System.out.println("Employee details");
    }

    public void calculateSalary() {
        System.out.println("Calculating salary");
    }
}
\`\`\`

Now inspect it using Reflection.

\`\`\`java
import java.lang.reflect.*;

public class Main {

    public static void main(String[] args) {

        Class<?> clazz = Employee.class;

        System.out.println("Class: " + clazz.getName());

        System.out.println("Methods:");

        for (Method method : clazz.getDeclaredMethods()) {

            System.out.println(method.getName());
        }

        System.out.println("Fields:");

        for (Field field : clazz.getDeclaredFields()) {

            System.out.println(field.getName());
        }

        System.out.println("Constructors:");

        for (Constructor<?> constructor :
                clazz.getDeclaredConstructors()) {

            System.out.println(constructor.getName());
        }
    }
}
\`\`\`

Output:

\`\`\`text
Class: Employee
Methods:
display
calculateSalary
Fields:
id
name
Constructors:
Employee
\`\`\`

Notice that we didn't manually call each method or field. Reflection discovered them at runtime.

### Important Reflection methods

| Method | Purpose |
| --- | --- |
| \`getName()\` | Gets class or member name |
| \`getDeclaredFields()\` | Gets fields declared in the class |
| \`getDeclaredMethods()\` | Gets methods declared in the class |
| \`getDeclaredConstructors()\` | Gets constructors declared in the class |
| \`getMethods()\` | Gets public methods, including inherited ones |
| \`getFields()\` | Gets public fields, including inherited ones |

**Important difference:**
- \`getDeclaredMethods()\` includes methods declared in the class, including private methods.
- \`getMethods()\` returns public methods, including inherited public methods.

## 8. Calling Methods Using Reflection

This is where Reflection becomes more interesting.

Normally:

\`\`\`java
Employee emp = new Employee();

emp.display();
\`\`\`

Using Reflection:

\`\`\`java
import java.lang.reflect.Method;

public class Main {

    public static void main(String[] args) throws Exception {

        Employee emp = new Employee();

        Class<?> clazz = emp.getClass();

        Method method = clazz.getMethod("display");

        method.invoke(emp);
    }
}
\`\`\`

Output:

\`\`\`text
Employee details
\`\`\`

Let's understand:

\`\`\`java
Method method = clazz.getMethod("display");
\`\`\`

Finds the public method named \`display\`.

\`\`\`java
method.invoke(emp);
\`\`\`

Invokes that method on the \`Employee\` object. You can also invoke methods that accept parameters by supplying the parameter types to \`getMethod()\` and the argument values to \`invoke()\`.

## 9. Accessing Private Fields Using Reflection

Reflection can also inspect private fields.

\`\`\`java
import java.lang.reflect.Field;

public class Main {

    public static void main(String[] args) throws Exception {

        Employee emp = new Employee();

        Class<?> clazz = emp.getClass();

        Field field = clazz.getDeclaredField("name");

        field.setAccessible(true);

        field.set(emp, "Alex");

        System.out.println(field.get(emp));
    }
}
\`\`\`

Output:

\`\`\`text
Alex
\`\`\`

Let's understand:
- \`getDeclaredField("name")\` finds the private field.
- \`setAccessible(true)\` requests access beyond normal Java access checks.
- \`field.set()\` updates the field.
- \`field.get()\` retrieves the field value.

> **Important:** Reflection can bypass ordinary access restrictions in some circumstances, but Java module boundaries and security restrictions may prevent access. It should be used carefully.

---

## 10. How Spring Boot Uses Annotations and Reflection

This is the most important section for your Spring Boot learning. You may have seen code like:

\`\`\`java
@RestController
public class EmployeeController {

    @GetMapping("/employees")
    public String getEmployees() {

        return "Employee list";
    }
}
\`\`\`

But how does Spring know that:
- This class is a controller?
- This method handles GET requests?
- This method should be executed when \`/employees\` is requested?

Let's understand conceptually.

{{diagram:spring-annotation-flow}}

Spring uses multiple mechanisms, including Reflection, annotation metadata, component scanning, and bean post-processors. Not every Spring operation is performed through Reflection alone.

### Example: \`@Service\`

\`\`\`java
@Service
public class EmployeeService {

    public String getEmployee() {

        return "Alex";
    }
}
\`\`\`

Spring discovers this class as a service component and manages its lifecycle as a bean.

### Example: \`@Autowired\`

\`\`\`java
@RestController
public class EmployeeController {

    @Autowired
    private EmployeeService employeeService;
}
\`\`\`

Spring resolves the dependency and injects the managed \`EmployeeService\` bean. This is called **Dependency Injection**. We'll study it in detail when we start Spring Framework.

---

## 11. Annotations vs Reflection

These concepts are related, but they are not the same.

| Annotations | Reflection |
| --- | --- |
| Provide metadata | Inspects classes and members at runtime |
| Written using \`@\` | Uses classes such as \`Class\`, \`Method\`, and \`Field\` |
| Can be processed at compile time or runtime | Primarily used for runtime inspection and operations |
| Example: \`@Service\` | Example: \`getDeclaredMethods()\` |

Remember: Annotations provide information. Reflection can inspect that information and other class metadata at runtime.

---

## 12. Important Interview Questions

**Q1. What are annotations in Java?**
Annotations provide metadata about Java classes, methods, fields, and other program elements.

**Q2. What is \`@Override\`?**
It indicates that a method is intended to override an inherited method.

**Q3. What is \`@Retention\`?**
It specifies how long an annotation is retained: \`SOURCE\`, \`CLASS\`, or \`RUNTIME\`.

**Q4. What is \`@Target\`?**
It specifies where an annotation can be applied.

**Q5. What is Reflection?**
Reflection allows Java programs to inspect classes, methods, constructors, and fields at runtime.

**Q6. Why does Spring Boot use Reflection?**
Spring uses runtime metadata and reflection-based mechanisms to discover components, inspect annotations, configure beans, and invoke methods.

**Q7. Difference between \`getMethods()\` and \`getDeclaredMethods()\`?**
\`getMethods()\` returns public methods, including inherited ones. \`getDeclaredMethods()\` returns methods declared directly in the class, including non-public methods.

**Q8. What is a marker annotation?**
\`@Override\` has no members, but it is not generally described as a marker annotation in the same sense as annotations such as \`@FunctionalInterface\` or custom marker annotations. A custom marker annotation carries metadata simply through its presence.

---

## 13. Practical Exercises

Try these five exercises.

### Exercise 1 – Built-in Annotation
Create a parent class with a method named \`display()\`. Override it in a child class using \`@Override\`.

### Exercise 2 – Custom Annotation
Create an annotation named \`@MyInfo\` with:
- Runtime retention.
- Method target.

Apply it to a method.

### Exercise 3 – Reflection
Create an \`Employee\` class with:
- ID
- Name
- \`display()\` method

Use Reflection to print all declared fields and methods.

### Exercise 4 – Method Invocation
Use Reflection to invoke the \`display()\` method without calling it directly.

### Exercise 5 – Conceptual
Explain the relationship between annotations and Reflection in Spring Boot.

---

## Topic 34 – Quick Revision

| Concept | Remember |
| --- | --- |
| Annotation | Metadata about code |
| \`@Override\` | Checks method overriding |
| \`@Deprecated\` | Marks outdated API |
| \`@Target\` | Defines annotation location |
| \`@Retention\` | Defines annotation lifetime |
| Custom annotation | Annotation created by developers |
| Reflection | Inspects classes at runtime |
| \`Class\` | Represents class metadata |
| \`Method\` | Represents method metadata |
| \`Field\` | Represents field metadata |
| \`invoke()\` | Calls a method using Reflection |`,
  });
})();
