(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m02-t16", {
    title: "Topic 16 – Abstraction in Java",
    summary:
      "Abstraction hides implementation details and exposes only essential functionality using abstract classes and interfaces — the final pillar of OOP.",
    classHierarchy: {
      type: "hierarchy",
      title: "Abstract Classes vs. Interfaces in Action",
      subtitle: "Classes extend one abstract base class for shared state, and implement multiple interfaces for capabilities/contracts.",
      tiers: [
        {
          nodes: [
            { name: "Employee", kind: "abstract", sub: "abstract double calculateSalary()", detail: "Shared base class holding name, id, displayDetails(), and an abstract salary contract." },
            { name: "NotificationService", kind: "interface", sub: "Spring Boot contract", detail: "Pure contract injected into OrderService for loose coupling." },
            { name: "Camera / MusicPlayer", kind: "interface", sub: "Multiple capabilities", detail: "Interfaces supporting multiple inheritance in Smartphone." }
          ]
        },
        {
          relation: "extends (abstract class) / implements (interface)",
          nodes: [
            { name: "PermanentEmployee", kind: "class", sub: "extends Employee", detail: "Implements calculateSalary() returning monthlySalary." },
            { name: "ContractEmployee", kind: "class", sub: "extends Employee", detail: "Implements calculateSalary() returning hourlyRate * hoursWorked." },
            { name: "EmailNotificationService / SmsNotificationService", kind: "class", sub: "implements NotificationService", detail: "Spring @Service beans interchangeable via @Qualifier or @Primary." },
            { name: "Smartphone", kind: "class", sub: "implements Camera, MusicPlayer", detail: "Implements multiple interfaces simultaneously." }
          ]
        }
      ]
    },
    markdown: `Abstraction is the fourth and final pillar of Object-Oriented Programming (OOP): Encapsulation, Inheritance, Polymorphism, and Abstraction.

## 1. What is abstraction?

Abstraction means **hiding implementation details and showing only essential functionality to the user**.

Think about an ATM machine. When you withdraw money:
- You insert your card.
- Enter your PIN.
- Enter the amount.
- Receive your money.

You don't need to understand how the ATM communicates with the bank server, verifies your account, or processes the transaction internally. You only interact with the required functionality. That's abstraction.

In Java, we primarily achieve abstraction using:
- Abstract classes
- Interfaces

## 2. Abstract classes

An abstract class is a class declared using the \`abstract\` keyword. You cannot create an object directly from an abstract class.

\`\`\`java
abstract class Animal {

    abstract void sound();

    void sleep() {
        System.out.println("Animal is sleeping");
    }
}
\`\`\`

Notice two things:
- \`sound()\` is an abstract method. It has no implementation.
- \`sleep()\` is a normal method. It has an implementation.

A child class must implement inherited abstract methods unless the child is also abstract.

\`\`\`java
class Dog extends Animal {

    @Override
    void sound() {
        System.out.println("Dog barks");
    }
}
\`\`\`

Usage:

\`\`\`java
public class Main {

    public static void main(String[] args) {

        // Animal a = new Animal(); // Not allowed

        Dog dog = new Dog();

        dog.sound();
        dog.sleep();
    }
}
\`\`\`

Output:

\`\`\`text
Dog barks
Animal is sleeping
\`\`\`

### Why do we need abstract classes?

Imagine you're developing an employee management system. Every employee has a name, employee ID, and a common method to display details, but salary calculation differs depending on the employee type.

\`\`\`java
abstract class Employee {

    String name;
    int id;

    Employee(String name, int id) {
        this.name = name;
        this.id = id;
    }

    abstract double calculateSalary();

    void displayDetails() {
        System.out.println("Name: " + name);
        System.out.println("ID: " + id);
    }
}
\`\`\`

Permanent employee:

\`\`\`java
class PermanentEmployee extends Employee {

    double monthlySalary;

    PermanentEmployee(String name, int id, double salary) {
        super(name, id);
        this.monthlySalary = salary;
    }

    @Override
    double calculateSalary() {
        return monthlySalary;
    }
}
\`\`\`

Contract employee:

\`\`\`java
class ContractEmployee extends Employee {

    double hourlyRate;
    int hoursWorked;

    ContractEmployee(String name, int id, double rate, int hours) {
        super(name, id);
        this.hourlyRate = rate;
        this.hoursWorked = hours;
    }

    @Override
    double calculateSalary() {
        return hourlyRate * hoursWorked;
    }
}
\`\`\`

Usage:

\`\`\`java
public class Main {

    public static void main(String[] args) {

        Employee e1 =
            new PermanentEmployee("Rahul", 101, 50000);

        Employee e2 =
            new ContractEmployee("Amit", 102, 500, 80);

        System.out.println(e1.calculateSalary());
        System.out.println(e2.calculateSalary());
    }
}
\`\`\`

Output:

\`\`\`text
50000.0
40000.0
\`\`\`

Both employees follow the same abstract contract, but their salary calculations are different.

## 3. Interfaces in Java

An interface is a contract that defines what a class must provide. Think of an interface as a set of rules.

\`\`\`java
interface Payment {

    void pay();
}
\`\`\`

Implementations:

\`\`\`java
class CardPayment implements Payment {

    @Override
    public void pay() {
        System.out.println("Payment through Card");
    }
}

class UPIPayment implements Payment {

    @Override
    public void pay() {
        System.out.println("Payment through UPI");
    }
}
\`\`\`

Usage:

\`\`\`java
public class Main {

    public static void main(String[] args) {

        Payment p1 = new CardPayment();
        Payment p2 = new UPIPayment();

        p1.pay();
        p2.pay();
    }
}
\`\`\`

Output:

\`\`\`text
Payment through Card
Payment through UPI
\`\`\`

Here, \`Payment\` is the interface reference, and \`CardPayment\` is the actual object. This combines abstraction with runtime polymorphism.

## 4. Abstract class vs Interface

| Feature | Abstract class | Interface |
| --- | --- | --- |
| Declaration | \`abstract class\` | \`interface\` |
| Object creation | Not allowed directly | Not allowed directly |
| Methods | Abstract and concrete | Abstract, default, static, private methods |
| Variables | Instance and static variables | Constants (\`public static final\`) |
| Constructor | Yes | No |
| Inheritance | Extend one class | Implement multiple interfaces |
| Access modifiers | Different access modifiers | Interface methods have specific rules |
| Purpose | Shared base and state | Common contract/capability |

### Important interface rules

1. **Abstract methods:** \`void start();\`
2. **Default methods:** \`default void stop() { System.out.println("Vehicle stopped"); }\` — implementing classes inherit this and can override it.
3. **Static methods:** \`static void serviceInfo() { ... }\` — called using \`Vehicle.serviceInfo();\`.
4. **Private methods:** Helper methods to reuse logic within default or static methods.
5. **Variables:** \`int MAX_SPEED = 120;\` is implicitly \`public static final int MAX_SPEED = 120;\`.

## 5. Multiple inheritance through interfaces

Java does not allow a class to extend multiple classes (\`class C extends A, B\` is invalid), but Java allows implementing multiple interfaces:

\`\`\`java
interface Camera {
    void takePhoto();
}

interface MusicPlayer {
    void playMusic();
}

class Smartphone implements Camera, MusicPlayer {

    @Override
    public void takePhoto() {
        System.out.println("Taking photo");
    }

    @Override
    public void playMusic() {
        System.out.println("Playing music");
    }
}
\`\`\`

Now \`Smartphone\` supports both capabilities.

## 6. When should you use an abstract class vs an interface?

- **Abstract class:** Use when classes share common state or implementation (e.g., \`Employee\`, \`PermanentEmployee\`, \`ContractEmployee\`).
- **Interface:** Use when you want to define a common capability or contract (e.g., \`Payment\`, \`Notification\`, \`Runnable\`).

A class can extend one abstract or concrete class while implementing multiple interfaces.

## 7. Abstraction in Spring Boot

\`\`\`java
public interface NotificationService {
    void sendNotification(String message);
}
\`\`\`

Email & SMS implementations:

\`\`\`java
@Service
public class EmailNotificationService
        implements NotificationService {

    @Override
    public void sendNotification(String message) {
        System.out.println("Email: " + message);
    }
}

@Service
public class SmsNotificationService
        implements NotificationService {

    @Override
    public void sendNotification(String message) {
        System.out.println("SMS: " + message);
    }
}
\`\`\`

Consumer depending on the interface:

\`\`\`java
@Service
public class OrderService {

    private final NotificationService notificationService;

    public OrderService(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    public void placeOrder() {
        notificationService.sendNotification("Order placed!");
    }
}
\`\`\`

Why is this useful?
- \`OrderService\` doesn't need to know how email or SMS works.
- You can change the implementation without rewriting the business logic.
- You can create mock implementations for testing.
- The application becomes loosely coupled.

**One important detail:** if both implementations are registered as Spring beans, Spring needs to know which one to inject — handled using \`@Qualifier\` or \`@Primary\`.

## 8. Common interview questions

1. What is abstraction in Java?
2. Can we create an object of an abstract class?
3. Can an abstract class have a constructor?
4. Can an abstract class contain normal methods?
5. Can an abstract class implement an interface?
6. Can an interface extend another interface?
7. Can a class implement multiple interfaces?
8. What is the difference between abstraction and encapsulation?
9. Why do we use interfaces in Spring Boot?
10. What is the difference between \`extends\` and \`implements\`?

**Important distinction:** Abstraction hides implementation complexity. Encapsulation protects data by controlling access to it.

## 9. Practical exercises

### Exercise 1 – Abstract class
Create an abstract class \`Shape\` with abstract method \`double calculateArea();\`. Create \`Circle\` and \`Rectangle\` and implement the area calculation in both.

### Exercise 2 – Interface
Create an interface \`Bank\` with \`void deposit(double amount);\` and \`void withdraw(double amount);\`. Implement it in \`SBI\` and \`HDFC\` classes.

### Exercise 3 – Multiple interfaces
Create \`Camera\` and \`MusicPlayer\` interfaces and implement both in a \`Smartphone\` class.

### Exercise 4 – Design
Create a \`NotificationService\` interface and implement Email, SMS, and WhatsApp notifications using a common interface reference.`,
    quiz: {
      title: "Abstraction quiz",
      questions: [
        {
          prompt: "Which keyword is used to declare an abstract class?",
          options: ["interface", "abstract", "extends", "implements"],
          correct: 1,
          explanation: "The abstract keyword declares an abstract class."
        },
        {
          prompt: "Can an abstract class have a constructor?",
          options: ["Yes", "No", "Only private constructors", "Only static constructors"],
          correct: 0,
          explanation: "Abstract classes can have constructors used when their child objects are created."
        },
        {
          prompt: "Can a Java class implement multiple interfaces?",
          options: ["No", "Yes", "Only two", "Only if they are abstract"],
          correct: 1,
          explanation: "A Java class can implement multiple interfaces."
        },
        {
          prompt: "Which feature is best suited for defining a common contract?",
          options: ["Constructor", "Interface", "Local variable", "Static block"],
          correct: 1,
          explanation: "Interfaces define contracts that different classes can implement."
        },
        {
          prompt: "What is the main difference between abstraction and encapsulation?",
          options: [
            "They are identical",
            "Abstraction hides complexity; encapsulation controls access to data",
            "Encapsulation hides complexity; abstraction controls access to data",
            "Neither is an OOP concept"
          ],
          correct: 1,
          explanation: "Abstraction focuses on essential behavior, while encapsulation protects internal state."
        }
      ]
    }
  });
})();
