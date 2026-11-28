(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m02-t15", {
    title: "Topic 15 – Polymorphism in Java",
    summary:
      "Polymorphism means one thing having many forms — method overloading, method overriding, dynamic method dispatch, upcasting/downcasting, and Spring Boot interface decoupling.",
    classHierarchy: {
      type: "hierarchy",
      title: "Polymorphism Class & Interface Hierarchy",
      subtitle: "Parent class or interface references dispatch to concrete child implementations at runtime.",
      tiers: [
        {
          nodes: [
            { name: "Payment", kind: "class", sub: "Parent class · void pay()", detail: "Base class reference holding CardPayment or UPIPayment objects." },
            { name: "PaymentService", kind: "interface", sub: "Spring Boot contract", detail: "Interface injected into OrderService so implementations can swap without changing business logic." }
          ]
        },
        {
          relation: "extends Payment / implements PaymentService",
          nodes: [
            { name: "CardPayment", kind: "class", sub: "extends Payment", detail: "Overrides pay() for credit card processing." },
            { name: "UPIPayment", kind: "class", sub: "extends Payment", detail: "Overrides pay() for UPI processing." },
            { name: "CardPaymentService", kind: "class", sub: "implements PaymentService", detail: "Concrete Spring implementation for card payments." },
            { name: "UPIPaymentService", kind: "class", sub: "implements PaymentService", detail: "Concrete Spring implementation for UPI payments." }
          ]
        }
      ]
    },
    diagrams: {
      "poly-types": {
        type: "grid",
        title: "Types of polymorphism",
        cols: 2,
        items: [
          {
            kicker: "1. Compile-time polymorphism",
            title: "Method Overloading",
            sub: "The compiler decides which method to call based on the arguments.",
            tone: "info"
          },
          {
            kicker: "2. Runtime polymorphism",
            title: "Method Overriding",
            sub: "The JVM determines which overridden method to execute based on the actual object.",
            tone: "accent"
          }
        ]
      }
    },
    markdown: `Polymorphism is one of the four main pillars of OOP: Encapsulation, Inheritance, Polymorphism, and Abstraction.

## 1. What is polymorphism?

Polymorphism means **one thing having many forms**.

In Java, it allows us to use a common parent class or interface reference to work with different child-class objects.

Imagine you have a Payment system: Credit Card Payment, UPI Payment, Cash Payment. All three perform a payment, but each has a different implementation.

\`\`\`java
class Payment {
    void pay() {
        System.out.println("Processing payment");
    }
}

class CardPayment extends Payment {
    @Override
    void pay() {
        System.out.println("Payment through Credit Card");
    }
}

class UPIPayment extends Payment {
    @Override
    void pay() {
        System.out.println("Payment through UPI");
    }
}
\`\`\`

Now:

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
Payment through Credit Card
Payment through UPI
\`\`\`

Notice something important: both variables have the reference type \`Payment\`, but they execute different implementations. That's polymorphism.

## 2. Types of polymorphism

{{diagram:poly-types}}

## 3. Compile-time polymorphism – Method Overloading

Method overloading means creating multiple methods with the same name but different parameter lists.

\`\`\`java
class Calculator {

    int add(int a, int b) {
        return a + b;
    }

    int add(int a, int b, int c) {
        return a + b + c;
    }

    double add(double a, double b) {
        return a + b;
    }
}
\`\`\`

Usage:

\`\`\`java
public class Main {
    public static void main(String[] args) {

        Calculator calc = new Calculator();

        System.out.println(calc.add(10, 20));
        System.out.println(calc.add(10, 20, 30));
        System.out.println(calc.add(10.5, 20.5));
    }
}
\`\`\`

Output:

\`\`\`text
30
60
31.0
\`\`\`

**Important interview point:** You cannot overload methods by changing only their return type.

\`\`\`java
int calculate(int a) {
    return a;
}

// Invalid: only return type is different
double calculate(int a) {
    return a;
}
\`\`\`

## 4. Runtime polymorphism – Method Overriding

Method overriding occurs when a child class provides its own implementation of a method inherited from its parent.

\`\`\`java
class Animal {

    void sound() {
        System.out.println("Animal makes a sound");
    }
}

class Dog extends Animal {

    @Override
    void sound() {
        System.out.println("Dog barks");
    }
}

class Cat extends Animal {

    @Override
    void sound() {
        System.out.println("Cat meows");
    }
}
\`\`\`

Usage:

\`\`\`java
public class Main {
    public static void main(String[] args) {

        Animal a1 = new Dog();
        Animal a2 = new Cat();

        a1.sound();
        a2.sound();
    }
}
\`\`\`

Output:

\`\`\`text
Dog barks
Cat meows
\`\`\`

Why? Because Java checks the actual object type at runtime when deciding which overridden instance method to execute. This is called **dynamic method dispatch**.

## 5. Method overloading vs overriding

| Feature | Overloading | Overriding |
| --- | --- | --- |
| Meaning | Same method name, different parameters | Child changes inherited method implementation |
| Classes | Can happen in same class | Requires inheritance |
| Parameters | Must differ | Must match (or use valid covariant return rules) |
| Return type | Can differ if parameters differ | Same or covariant return type |
| Polymorphism | Compile-time | Runtime |
| Binding | Compile-time selection | Runtime dispatch |

## 6. Upcasting and downcasting

### Upcasting
Upcasting means assigning a child object to a parent reference. Java performs upcasting automatically.

\`\`\`java
Animal animal = new Dog();
animal.sound();
\`\`\`

Output:

\`\`\`text
Dog barks
\`\`\`

### Downcasting
Downcasting means converting a parent reference back into a child reference.

\`\`\`java
Animal animal = new Dog();

Dog dog = (Dog) animal;
dog.sound();
\`\`\`

But this is dangerous:

\`\`\`java
Animal animal = new Cat();

Dog dog = (Dog) animal; // ClassCastException
\`\`\`

### Safer approach – instanceof

\`\`\`java
Animal animal = new Dog();

if (animal instanceof Dog) {
    Dog dog = (Dog) animal;
    dog.sound();
}
\`\`\`

In modern Java, you can also use pattern matching:

\`\`\`java
if (animal instanceof Dog dog) {
    dog.sound();
}
\`\`\`

## 7. Polymorphism with collections

\`\`\`java
import java.util.*;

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

class Cat extends Animal {
    @Override
    void sound() {
        System.out.println("Cat meows");
    }
}

public class Main {
    public static void main(String[] args) {

        List<Animal> animals = new ArrayList<>();

        animals.add(new Dog());
        animals.add(new Cat());
        animals.add(new Dog());

        for (Animal animal : animals) {
            animal.sound();
        }
    }
}
\`\`\`

Output:

\`\`\`text
Dog barks
Cat meows
Dog barks
\`\`\`

## 8. Important interview concepts

- **Fields are not polymorphic:** Field access depends on the reference type, not the actual object type.
- **Static methods are hidden, not overridden:** They are resolved based on the reference/class context.
- **Private methods cannot be overridden:** They aren't inherited in the normal overriding sense.
- **Constructors cannot be overridden:** They are not inherited.
- **Final methods cannot be overridden:** A child class cannot replace their implementation.
- **Interfaces support polymorphism:** Multiple classes can implement the same interface with different behavior.

## 9. How polymorphism is used in Spring Boot

\`\`\`java
interface PaymentService {
    void processPayment();
}
\`\`\`

Two implementations:

\`\`\`java
class CardPaymentService implements PaymentService {

    @Override
    public void processPayment() {
        System.out.println("Processing card payment");
    }
}
\`\`\`

\`\`\`java
class UPIPaymentService implements PaymentService {

    @Override
    public void processPayment() {
        System.out.println("Processing UPI payment");
    }
}
\`\`\`

A service can depend on the interface:

\`\`\`java
class OrderService {

    private final PaymentService paymentService;

    OrderService(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    void placeOrder() {
        paymentService.processPayment();
    }
}
\`\`\`

This is an important design pattern in Spring Boot: code depends on an abstraction rather than being tightly coupled to a specific implementation.

## 10. Interview questions

1. What is polymorphism in Java?
2. What is the difference between compile-time and runtime polymorphism?
3. Can we overload a method by changing only its return type?
4. What is dynamic method dispatch?
5. What is upcasting? Is it automatic?
6. What happens if we downcast an object to an incompatible child class?
7. Can static methods be overridden?
8. Why do we use interfaces with polymorphism in Spring Boot?

## 11. Practical exercises

### Exercise 1 – Calculator
Create a \`Calculator\` class with overloaded \`multiply()\` methods: two integers, three integers, and two doubles.

### Exercise 2 – Animals
Create a parent class \`Animal\` and child classes \`Dog\`, \`Cat\`, and \`Cow\`. Override the \`sound()\` method in each child class.

### Exercise 3 – Runtime polymorphism
Create a \`List<Animal>\` containing a \`Dog\`, \`Cat\`, and \`Cow\`. Iterate over it and call \`sound()\`.

### Exercise 4 – Casting
Create an \`Animal\` reference holding a \`Dog\` object. Perform upcasting and safe downcasting using \`instanceof\`.`,
    quiz: {
      title: "Polymorphism quiz",
      questions: [
        {
          prompt: "Which type of polymorphism is achieved through method overloading?",
          options: ["Runtime polymorphism", "Compile-time polymorphism", "Dynamic dispatch", "Inheritance"],
          correct: 1,
          explanation: "Overloading is resolved by the compiler using the method arguments."
        },
        {
          prompt: "What determines which overridden method executes?",
          options: ["Reference type only", "Variable name", "Actual object type", "Return type"],
          correct: 2,
          explanation: "Runtime polymorphism uses the actual object's class to select the overridden instance method."
        },
        {
          prompt: "Can Java overload methods by changing only the return type?",
          options: ["Yes", "No", "Only with static methods", "Only with inheritance"],
          correct: 1,
          explanation: "The parameter list must differ; return type alone is insufficient."
        },
        {
          prompt: "What happens when you downcast an object to an incompatible child class?",
          options: ["Automatic conversion", "NullPointerException", "ClassCastException", "Compilation always succeeds"],
          correct: 2,
          explanation: "An incompatible runtime object causes ClassCastException."
        },
        {
          prompt: "Can static methods be overridden?",
          options: ["Yes, always", "No, they are hidden", "Only in interfaces", "Only when final"],
          correct: 1,
          explanation: "Static methods are hidden rather than overridden."
        }
      ]
    }
  });
})();
