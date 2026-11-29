(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t28", {
    title: "Topic 28 – Multithreading and Concurrency in Java",
    summary:
      "Threads vs processes, extending Thread vs implementing Runnable, start()/run()/sleep(), six thread lifecycle states, race conditions & synchronized, ExecutorService thread pools, Future & CompletableFuture, and Spring Boot @Async.",
    classHierarchy: {
      type: "hierarchy",
      title: "Java Concurrency & Threading Type Hierarchy",
      subtitle:
        "Runnable, Callable, Executor, ExecutorService, Future, and CompletionStage are interfaces; Thread and CompletableFuture are concrete classes.",
      tiers: [
        {
          nodes: [
            {
              name: "Runnable",
              kind: "interface",
              sub: "void run()",
              detail: "Functional interface defining a task with no return value and no checked exceptions.",
            },
            {
              name: "Callable<V>",
              kind: "interface",
              sub: "V call() throws Exception",
              detail: "Functional interface defining a task that can return a result and declare checked exceptions.",
            },
            {
              name: "Executor",
              kind: "interface",
              sub: "void execute(Runnable)",
              detail: "Root interface for decoupling task submission from how threads run tasks.",
            },
            {
              name: "Future<V>",
              kind: "interface",
              sub: "V get()",
              detail: "Represents a pending asynchronous computation result.",
            },
            {
              name: "CompletionStage<T>",
              kind: "interface",
              sub: "thenApply / thenAccept",
              detail: "Stage of an asynchronous computation supporting non-blocking chaining and composition.",
            },
          ],
        },
        {
          relation: "implements / extends",
          nodes: [
            {
              name: "Thread",
              kind: "class",
              sub: "implements Runnable",
              detail: "Represents a thread of execution. Always call start() rather than run() directly.",
            },
            {
              name: "ExecutorService",
              kind: "interface",
              sub: "extends Executor",
              detail: "Manages thread pools (Executors.newFixedThreadPool, submit(), shutdown()).",
            },
            {
              name: "CompletableFuture<T>",
              kind: "class",
              sub: "implements Future & CompletionStage",
              detail: "Supports supplyAsync(), thenApply(), thenAccept(), combining tasks, and async error handling.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "thread-lifecycle": {
        type: "flow",
        title: "Java Thread Lifecycle (6 States)",
        steps: [
          { kicker: "1", title: "NEW", sub: "Thread object created, but not started", tone: "info" },
          { kicker: "2", title: "RUNNABLE", sub: "Started and eligible to run; may be executing", tone: "accent" },
          {
            cols: 2,
            grid: [
              {
                kicker: "3",
                title: "BLOCKED",
                sub: "Waiting to acquire a monitor lock",
                tone: "warn",
              },
              {
                kicker: "4 & 5",
                title: "WAITING / TIMED_WAITING",
                sub: "Waiting indefinitely or for a specified time (e.g. sleep())",
                tone: "warn",
              },
            ],
          },
          { kicker: "6", title: "TERMINATED", sub: "Execution completed", tone: "success" },
        ],
      },
      "race-condition": {
        type: "flow",
        title: "Understanding the Problem — Race Condition",
        steps: [
          { kicker: "Shared Resource", title: "Shared bank balance: ₹1,000", tone: "info" },
          {
            cols: 2,
            grid: [
              {
                kicker: "Thread 1",
                title: "Reads ₹1,000",
                sub: "Withdraws ₹700",
                tone: "warn",
              },
              {
                kicker: "Thread 2",
                title: "Reads ₹1,000",
                sub: "Withdraws ₹700",
                tone: "warn",
              },
            ],
          },
          {
            kicker: "Result without synchronization",
            title: "Both may incorrectly proceed based on the same balance!",
            tone: "accent",
          },
        ],
      },
    },
    markdown: `Let's understand how Java can perform multiple tasks at the same time. This is an important concept in backend development because Spring Boot applications often handle multiple users and requests simultaneously.

## 1. What is a Thread?

A thread is the smallest unit of execution within a program.

Think of a restaurant:
- **Restaurant** = Process
- **Each waiter** = Thread
- **Each waiter handles different customer orders** = Different tasks

A Java application can have multiple threads working simultaneously.

### Example

Imagine your Spring Boot application receives three requests:
- User A wants to view products.
- User B wants to place an order.
- User C wants to check payment status.

Instead of handling everything sequentially, different threads can process these requests concurrently.

## 2. Process vs Thread

These two terms are related but different.

| Process | Thread |
| --- | --- |
| A running program | A unit of execution inside a process |
| Has its own memory space | Shares process memory |
| More resource-intensive | Generally lightweight |
| Can contain multiple threads | Exists inside a process |

**Example:** When you open Chrome, it runs as a process. Within its execution environment, multiple threads can perform tasks such as handling user interactions, rendering, and background operations.

## 3. Creating a Thread in Java

Java provides multiple ways to create and execute threads. Let's start with two basic approaches.

### Approach 1: Extending the Thread class

\`\`\`java
class MyThread extends Thread {

    @Override
    public void run() {
        System.out.println("Thread is running");
    }
}

public class Main {
    public static void main(String[] args) {

        MyThread t1 = new MyThread();

        t1.start();
    }
}
\`\`\`

Output:

\`\`\`text
Thread is running
\`\`\`

Let's understand the important methods:

| Method | Purpose |
| --- | --- |
| \`start()\` | Starts a new thread |
| \`run()\` | Contains the task to execute |
| \`sleep()\` | Pauses the current thread temporarily |
| \`join()\` | Waits for another thread to finish |

> **Important:** Always use \`start()\` to start a new thread.

What happens if you call \`run()\` directly?

\`\`\`java
t1.run();
\`\`\`

It executes like a normal method call on the current thread. It does not create a new thread.

### Approach 2: Implementing Runnable

This is generally preferred over extending \`Thread\`.

\`\`\`java
class MyTask implements Runnable {

    @Override
    public void run() {
        System.out.println("Task is running");
    }
}

public class Main {
    public static void main(String[] args) {

        MyTask task = new MyTask();

        Thread t1 = new Thread(task);

        t1.start();
    }
}
\`\`\`

**Why use \`Runnable\`?**
- Java does not support multiple class inheritance.
- If you extend \`Thread\`, you cannot extend another class.
- But with \`Runnable\`, your class can implement the interface and still extend another class.

## 4. Understanding start(), run() and sleep()

Let's see a practical example.

\`\`\`java
public class Main {

    public static void main(String[] args) {

        Thread t1 = new Thread(() -> {

            for (int i = 1; i <= 3; i++) {

                System.out.println("Worker: " + i);

                try {
                    Thread.sleep(1000);
                } catch (InterruptedException e) {
                    System.out.println("Thread interrupted");
                }
            }
        });

        t1.start();

        System.out.println("Main thread finished");
    }
}
\`\`\`

Output:

\`\`\`text
Main thread finished
Worker: 1
Worker: 2
Worker: 3
\`\`\`

The exact ordering can vary because both threads execute independently.

Notice:
- \`main()\` runs on the main thread.
- \`t1.start()\` creates and starts another thread.
- \`Thread.sleep(1000)\` pauses the worker thread for approximately one second.
- The main thread does not automatically wait for the worker thread.

## 5. Thread Lifecycle

A thread moves through different states during execution.

Java defines six thread states:

{{diagram:thread-lifecycle}}

Remember these distinctions:
- **BLOCKED:** waiting to acquire a synchronized lock.
- **WAITING:** waiting for another thread to perform an action.
- **TIMED_WAITING:** waiting for a specified period, such as with \`sleep()\`.

You can check a thread's state using:

\`\`\`java
System.out.println(t1.getState());
\`\`\`

## 6. What is Synchronization?

This is one of the most important multithreading concepts.

Imagine two threads accessing the same bank account.
- Current balance = ₹1,000.
- Both threads attempt to withdraw ₹700.

Without proper synchronization, both threads might read the original balance before either updates it. This can lead to an incorrect balance.

This problem is called a **race condition**.

{{diagram:race-condition}}

### Solution: \`synchronized\`

Java provides the \`synchronized\` keyword to control access to shared resources.

\`\`\`java
class BankAccount {

    private int balance = 1000;

    public synchronized void withdraw(int amount) {

        if (balance >= amount) {

            balance = balance - amount;

            System.out.println("Remaining: " + balance);

        } else {

            System.out.println("Insufficient balance");
        }
    }
}
\`\`\`

Now only one thread at a time can execute this synchronized method on the same account object. The other thread must wait until the lock is released.

> **Important:** Synchronization protects shared mutable data when used correctly. It does not automatically make every multithreaded application safe.

## 7. ExecutorService – Managing Threads Professionally

Creating threads manually is useful for learning, but real applications often need a better way to manage them.

Java provides \`ExecutorService\`.

Think of it as a manager that maintains a pool of workers and assigns tasks to them. Instead of creating a new thread for every task, we submit tasks to the executor.

\`\`\`java
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class Main {

    public static void main(String[] args) {

        ExecutorService executor =
                Executors.newFixedThreadPool(2);

        executor.submit(() ->
            System.out.println("Task 1")
        );

        executor.submit(() ->
            System.out.println("Task 2")
        );

        executor.shutdown();
    }
}
\`\`\`

Output:

\`\`\`text
Task 1
Task 2
\`\`\`

Here:
- \`newFixedThreadPool(2)\` creates a pool with two worker threads.
- \`submit()\` sends tasks to the pool.
- \`shutdown()\` stops accepting new tasks and allows submitted tasks to finish.

## 8. Future and CompletableFuture

Suppose you request some data from a database. You don't necessarily want your application to block while waiting for the result. Java provides asynchronous programming tools for this.

### Future

A \`Future\` represents a result that may become available later.

\`\`\`java
import java.util.concurrent.*;

public class Main {

    public static void main(String[] args) throws Exception {

        ExecutorService executor =
                Executors.newSingleThreadExecutor();

        Future<Integer> future = executor.submit(() -> {
            Thread.sleep(2000);
            return 100;
        });

        System.out.println("Doing other work...");

        Integer result = future.get();

        System.out.println("Result: " + result);

        executor.shutdown();
    }
}
\`\`\`

Output:

\`\`\`text
Doing other work...
Result: 100
\`\`\`

\`future.get()\` waits until the result is available.

### CompletableFuture

\`CompletableFuture\` provides more powerful asynchronous operations, including chaining tasks without manually waiting after each step.

\`\`\`java
import java.util.concurrent.CompletableFuture;

public class Main {

    public static void main(String[] args) {

        CompletableFuture.supplyAsync(() -> 100)

            .thenApply(result -> result * 2)

            .thenAccept(result ->
                System.out.println(result)
            );

        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
\`\`\`

Output:

\`\`\`text
200
\`\`\`

Understand the flow:
- \`supplyAsync()\` executes a task asynchronously and returns \`100\`.
- \`thenApply()\` transforms the result by multiplying it by \`2\`.
- \`thenAccept()\` consumes the final result.

In real applications, you should manage task completion and errors rather than relying on \`Thread.sleep()\` as done in this small demonstration.

## 9. How does this relate to Spring Boot?

Suppose you build an e-commerce application. A user places an order. Your backend might need to:
- Save the order.
- Send an email.
- Update inventory.
- Send a notification.

Some operations can be handled asynchronously. Spring Boot provides tools such as:

| Spring Boot feature | Purpose |
| --- | --- |
| \`@Async\` | Execute supported methods asynchronously |
| \`@EnableAsync\` | Enable Spring's asynchronous method execution |
| \`TaskExecutor\` | Configure thread execution |
| \`CompletableFuture\` | Represent and compose asynchronous results |

Example:

\`\`\`java
@Service
public class EmailService {

    @Async
    public void sendEmail() {

        System.out.println(
            "Sending email: " +
            Thread.currentThread().getName()
        );
    }
}
\`\`\`

To enable asynchronous execution:

\`\`\`java
@SpringBootApplication
@EnableAsync
public class Application {

    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}
\`\`\`

Now Spring can execute the annotated method using its configured task executor when called through the Spring-managed bean proxy.

## 10. Important Interview Questions

**Q1. What is multithreading?**
Executing multiple threads concurrently within a single process.

**Q2. Difference between \`start()\` and \`run()\`?**
\`start()\` starts a new thread.
\`run()\` is an ordinary method call if invoked directly.

**Q3. What is a race condition?**
When multiple threads access shared data and the outcome depends on the timing or order of their execution.

**Q4. What is synchronization?**
A mechanism to control access to shared resources so that only one thread at a time can execute a protected synchronized section using the same lock.

**Q5. Difference between \`Runnable\` and \`Callable\`?**

| \`Runnable\` | \`Callable\` |
| --- | --- |
| Does not return a result | Can return a result |
| Cannot declare checked exceptions | Can declare checked exceptions |
| Uses \`run()\` | Uses \`call()\` |

**Q6. Difference between \`Future\` and \`CompletableFuture\`?**
\`Future\` represents a pending result. \`CompletableFuture\` additionally supports asynchronous chaining, combining tasks, and handling results and exceptions.

## 11. Practical Exercises

Try these yourself.

### Exercise 1 – Basic Thread
Create a thread using the \`Runnable\` interface that prints:

\`\`\`text
Java
Java
Java
Java
Java
\`\`\`

### Exercise 2 – Thread Understanding
What is the difference between these two statements?

\`\`\`java
t1.start();
\`\`\`

\`\`\`java
t1.run();
\`\`\`

### Exercise 3 – Synchronization
Why do we use the \`synchronized\` keyword when multiple threads access the same bank account?

### Exercise 4 – ExecutorService
What does this statement mean?

\`\`\`java
Executors.newFixedThreadPool(3);
\`\`\`

### Exercise 5 – Future vs CompletableFuture
Which one supports chaining asynchronous operations using methods such as \`thenApply()\` and \`thenAccept()\`?

## Topic 28 – Quick Revision

| Concept | Remember |
| --- | --- |
| \`Thread\` | Smallest unit of execution |
| \`Runnable\` | Defines a task |
| \`start()\` | Starts a new thread |
| \`sleep()\` | Pauses current thread |
| Synchronization | Controls shared-resource access |
| \`ExecutorService\` | Manages thread pools |
| \`Future\` | Represents a result available later |
| \`CompletableFuture\` | Supports asynchronous task composition |`,
  });
})();
