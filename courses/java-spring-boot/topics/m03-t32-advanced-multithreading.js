(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t32", {
    title: "Topic 32 – Advanced Multithreading and Concurrency",
    summary:
      "Runnable vs Callable, volatile memory visibility, AtomicInteger, Deadlock & prevention, ReentrantLock vs synchronized, ConcurrentHashMap, BlockingQueue, and Spring Boot @Async.",
    classHierarchy: {
      type: "hierarchy",
      title: "Java Advanced Concurrency Type Hierarchy",
      subtitle:
        "Lock, ConcurrentMap, BlockingQueue, and Callable are interfaces; Number is an abstract class; ReentrantLock, AtomicInteger, ConcurrentHashMap, and ArrayBlockingQueue are concrete classes.",
      tiers: [
        {
          nodes: [
            {
              name: "Lock",
              kind: "interface",
              sub: "lock() / unlock() / tryLock()",
              detail: "Explicit locking contract in java.util.concurrent.locks with timed & interruptible locking.",
            },
            {
              name: "Number",
              kind: "abstract",
              sub: "java.lang.Number",
              detail: "Abstract parent class of numeric wrappers and AtomicInteger / AtomicLong.",
            },
            {
              name: "ConcurrentMap<K, V>",
              kind: "interface",
              sub: "extends Map<K, V>",
              detail: "Map providing thread-safe atomic operations for concurrent access.",
            },
            {
              name: "BlockingQueue<E>",
              kind: "interface",
              sub: "extends Queue<E>",
              detail: "Thread-safe queue whose put() blocks when full and take() blocks when empty.",
            },
          ],
        },
        {
          relation: "implements / extends",
          nodes: [
            {
              name: "ReentrantLock",
              kind: "class",
              sub: "implements Lock",
              detail: "Explicit reentrant lock; always pair lock() with unlock() inside a finally block.",
            },
            {
              name: "AtomicInteger",
              kind: "class",
              sub: "extends Number",
              detail: "Thread-safe integer with atomic incrementAndGet(), getAndIncrement(), addAndGet().",
            },
            {
              name: "ConcurrentHashMap<K, V>",
              kind: "class",
              sub: "implements ConcurrentMap",
              detail: "High-concurrency thread-safe map; does not allow null keys or null values.",
            },
            {
              name: "ArrayBlockingQueue<E>",
              kind: "class",
              sub: "implements BlockingQueue",
              detail: "Bounded array-backed blocking queue ideal for producer-consumer workflows.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "callable-flow": {
        type: "flow",
        title: "Callable Execution Flow",
        steps: [
          { kicker: "Callable Task", title: "Calculate 100 + 200", tone: "info" },
          { kicker: "ExecutorService", title: "Executes the task on a worker thread", tone: "accent" },
          { kicker: "Future", title: "Holds the pending result" },
          { kicker: "future.get()", title: "Result = 300", tone: "success" },
        ],
      },
      "deadlock-situation": {
        type: "flow",
        title: "Deadlock Situation",
        steps: [
          {
            cols: 2,
            grid: [
              {
                kicker: "Thread 1",
                title: "Holds Lock 1",
                sub: "Waiting for Lock 2",
                tone: "warn",
              },
              {
                kicker: "Thread 2",
                title: "Holds Lock 2",
                sub: "Waiting for Lock 1",
                tone: "warn",
              },
            ],
          },
          { kicker: "Result", title: "Neither thread can proceed", tone: "accent" },
        ],
      },
    },
    markdown: `In Topic 28, we learned the basics of multithreading:
- Creating threads
- \`Runnable\`
- Thread lifecycle
- Synchronization
- \`ExecutorService\`
- \`Future\` and \`CompletableFuture\`

Now let's go one level deeper.

These concepts are especially useful when developing backend applications that handle multiple requests, background jobs, database operations, and asynchronous processing.

## 1. Runnable vs Callable

We already studied \`Runnable\`. Now let's understand \`Callable\`.

Both are used to define tasks that can execute in another thread.

The main difference is that **Callable can return a result**.

| \`Runnable\` | \`Callable\` |
| --- | --- |
| Uses \`run()\` | Uses \`call()\` |
| Does not return a result | Returns a result |
| Cannot throw checked exceptions directly | Can throw checked exceptions |
| Used with \`ExecutorService\` | Used with \`ExecutorService\` |

### Example using Callable

\`\`\`java
import java.util.concurrent.*;

public class Main {

    public static void main(String[] args) throws Exception {

        ExecutorService executor =
                Executors.newSingleThreadExecutor();

        Callable<Integer> task = () -> {
            return 100 + 200;
        };

        Future<Integer> future = executor.submit(task);

        Integer result = future.get();

        System.out.println("Result: " + result);

        executor.shutdown();
    }
}
\`\`\`

Output:

\`\`\`text
Result: 300
\`\`\`

Let's understand the flow:
1. We create a \`Callable\` task.
2. The task performs a calculation.
3. \`submit()\` sends it to \`ExecutorService\`.
4. The result is represented by a \`Future\`.
5. \`get()\` retrieves the result.

{{diagram:callable-flow}}

## 2. What is the volatile keyword?

This is a very important Java concurrency concept.

Imagine two threads accessing the same variable.

\`\`\`java
class SharedData {

    boolean running = true;
}
\`\`\`

Thread 1:

\`\`\`java
while (sharedData.running) {
    // Keep running
}
\`\`\`

Thread 2:

\`\`\`java
sharedData.running = false;
\`\`\`

You might expect Thread 1 to immediately notice that \`running\` has become \`false\`.

But without proper visibility guarantees, one thread may not observe another thread's latest update promptly.

This is related to **visibility problems** in multithreading.

### Solution: \`volatile\`

\`\`\`java
class SharedData {

    volatile boolean running = true;
}
\`\`\`

Now changes to \`running\` made by one thread become visible to other threads according to Java's memory visibility rules.

**What does \`volatile\` guarantee?**
- Visibility of updates between threads.
- Ordering guarantees around volatile reads and writes.

**What does \`volatile\` NOT guarantee?**
It does not make compound operations atomic.

For example:

\`\`\`java
volatile int count = 0;

count++;
\`\`\`

This is still not thread-safe.

Why? Because \`count++\` involves multiple steps:
1. Read the current value.
2. Add one.
3. Write the new value.

Two threads can interfere with each other during these steps.

For counters shared across threads, consider \`AtomicInteger\` or synchronization.

## 3. What is AtomicInteger?

Java provides atomic classes through the \`java.util.concurrent.atomic\` package.

These classes support thread-safe operations without requiring you to write synchronized blocks for simple operations.

Example:

\`\`\`java
import java.util.concurrent.atomic.AtomicInteger;

public class Main {

    public static void main(String[] args) {

        AtomicInteger count = new AtomicInteger(0);

        count.incrementAndGet();

        count.incrementAndGet();

        System.out.println(count.get());
    }
}
\`\`\`

Output:

\`\`\`text
2
\`\`\`

Important methods:

| Method | Purpose |
| --- | --- |
| \`get()\` | Returns current value |
| \`set()\` | Updates value |
| \`incrementAndGet()\` | Increments and returns new value |
| \`getAndIncrement()\` | Returns old value, then increments |
| \`addAndGet()\` | Adds a value and returns the result |

### AtomicInteger vs volatile

| \`volatile\` | \`AtomicInteger\` |
| --- | --- |
| Provides visibility guarantees | Provides atomic operations |
| Does not make \`count++\` atomic | \`incrementAndGet()\` is atomic |
| Useful for simple shared flags | Useful for shared counters |

## 4. What is Deadlock?

Deadlock is one of the most important problems in multithreading.

Imagine two people:
- Person A has a pen and needs a notebook.
- Person B has a notebook and needs a pen.

Neither person wants to release what they already have. Both keep waiting. This is similar to deadlock in Java.

### Java example

\`\`\`java
public class Main {

    static Object lock1 = new Object();
    static Object lock2 = new Object();

    public static void main(String[] args) {

        Thread t1 = new Thread(() -> {

            synchronized (lock1) {

                System.out.println("Thread 1: Locked lock1");

                synchronized (lock2) {

                    System.out.println("Thread 1: Locked lock2");
                }
            }
        });

        Thread t2 = new Thread(() -> {

            synchronized (lock2) {

                System.out.println("Thread 2: Locked lock2");

                synchronized (lock1) {

                    System.out.println("Thread 2: Locked lock1");
                }
            }
        });

        t1.start();
        t2.start();
    }
}
\`\`\`

This program may enter a deadlock depending on the timing.

{{diagram:deadlock-situation}}

### How to prevent deadlock?

One common solution is to acquire locks in the same order everywhere.

For example:

\`\`\`java
synchronized (lock1) {

    synchronized (lock2) {

        // Perform operation
    }
}
\`\`\`

Both threads should follow the same lock order.

Other techniques include:
- Avoid unnecessary nested locks.
- Use time-limited lock acquisition with \`tryLock()\`.
- Keep synchronized sections short.
- Avoid holding locks while performing slow external operations.

## 5. What is ReentrantLock?

We used the \`synchronized\` keyword earlier.

Java also provides an explicit locking mechanism called \`ReentrantLock\`.

Example:

\`\`\`java
import java.util.concurrent.locks.ReentrantLock;

class BankAccount {

    private int balance = 1000;

    private final ReentrantLock lock = new ReentrantLock();

    public void withdraw(int amount) {

        lock.lock();

        try {

            if (balance >= amount) {

                balance -= amount;

                System.out.println("Balance: " + balance);

            } else {

                System.out.println("Insufficient balance");
            }

        } finally {

            lock.unlock();
        }
    }
}
\`\`\`

Notice this structure:

\`\`\`java
lock.lock();

try {

    // Critical section

} finally {

    lock.unlock();
}
\`\`\`

Why use \`finally\`? Because we must release the lock even if an exception occurs.

### synchronized vs ReentrantLock

| \`synchronized\` | \`ReentrantLock\` |
| --- | --- |
| Built-in Java keyword | Class from concurrency package |
| Automatically releases lock when leaving synchronized block | Must explicitly unlock |
| Simpler to use | Offers more advanced controls |
| No timed lock acquisition | Supports \`tryLock()\` with timeout |
| Lock is managed by JVM | Lock is explicitly managed |

For simple synchronization, \`synchronized\` is often sufficient. Use \`ReentrantLock\` when you need its additional capabilities.

## 6. What are Concurrent Collections?

Suppose multiple threads access the same \`HashMap\`.

\`\`\`java
Map<Integer, String> map = new HashMap<>();
\`\`\`

Regular \`HashMap\` is not designed for concurrent modification by multiple threads.

Java provides specialized concurrent collections.

Some examples:

| Collection | Purpose |
| --- | --- |
| \`ConcurrentHashMap\` | Thread-safe key-value storage |
| \`CopyOnWriteArrayList\` | Thread-safe list, useful when reads are frequent |
| \`BlockingQueue\` | Supports waiting when adding or removing elements |

### Example – ConcurrentHashMap

\`\`\`java
import java.util.concurrent.ConcurrentHashMap;

public class Main {

    public static void main(String[] args) {

        ConcurrentHashMap<Integer, String> employees =
                new ConcurrentHashMap<>();

        employees.put(101, "Alex");
        employees.put(102, "David");

        System.out.println(employees.get(101));
    }
}
\`\`\`

Output:

\`\`\`text
Alex
\`\`\`

\`ConcurrentHashMap\` is designed for concurrent access. It does not allow \`null\` keys or \`null\` values.

## 7. What is BlockingQueue?

Imagine a food delivery system:
- Producers prepare orders.
- Consumers process orders.
- Orders wait in a queue until a consumer is ready.

A \`BlockingQueue\` helps implement this producer-consumer pattern.

\`\`\`java
import java.util.concurrent.*;

public class Main {

    public static void main(String[] args) throws Exception {

        BlockingQueue<String> queue =
                new ArrayBlockingQueue<>(2);

        queue.put("Order 1");
        queue.put("Order 2");

        System.out.println(queue.take());

        System.out.println(queue.take());
    }
}
\`\`\`

Output:

\`\`\`text
Order 1
Order 2
\`\`\`

The important methods:
- \`put()\` waits if the queue is full.
- \`take()\` waits if the queue is empty.

This is particularly useful for coordinating background tasks.

## 8. How These Concepts Connect to Spring Boot

Imagine your Spring Boot application receives 100 requests simultaneously. Different requests may execute on different threads.

Your application might use:

| Java concept | Backend application use |
| --- | --- |
| \`Callable\` | Background task that returns a result |
| \`volatile\` | Shared status flags |
| \`AtomicInteger\` | Thread-safe counters |
| \`synchronized\` | Protecting shared mutable data |
| \`ReentrantLock\` | Advanced locking requirements |
| \`ConcurrentHashMap\` | Shared in-memory data |
| \`BlockingQueue\` | Background task processing |
| \`ExecutorService\` | Managing worker threads |

**Important Spring Boot connection:**

Spring's \`@Async\` uses task executors to execute methods asynchronously. You can configure a thread pool rather than creating threads manually.

For example:

\`\`\`java
@Service
public class ReportService {

    @Async
    public CompletableFuture<String> generateReport() {

        String result = "Report generated";

        return CompletableFuture.completedFuture(result);
    }
}
\`\`\`

This is a simplified example of asynchronous service execution.

## 9. Important Interview Questions

**Q1. What is the difference between \`Runnable\` and \`Callable\`?**
\`Runnable\` does not return a result, whereas \`Callable\` can return a result and throw checked exceptions.

**Q2. What is \`volatile\`?**
It ensures visibility of variable updates across threads, but does not guarantee atomicity of compound operations.

**Q3. What is \`AtomicInteger\`?**
A thread-safe integer supporting atomic operations such as incrementing and updating.

**Q4. What is deadlock?**
A situation where threads wait indefinitely for locks held by each other.

**Q5. What is \`ReentrantLock\`?**
An explicit locking mechanism that offers features such as timed lock acquisition and interruptible locking.

**Q6. Why use \`ConcurrentHashMap\` instead of \`HashMap\`?**
\`ConcurrentHashMap\` is designed to support safe concurrent access and updates.

**Q7. What is \`BlockingQueue\`?**
A thread-safe queue that can block producers when full and consumers when empty.

## 10. Practical Exercises

Try these five exercises.

### Exercise 1 – Callable
Create a \`Callable\` task that returns the result of:

\`\`\`java
100 + 200 + 300
\`\`\`

Retrieve the result using \`Future\`.

### Exercise 2 – AtomicInteger
Create an \`AtomicInteger\` initialized to \`0\`. Increment it five times and print the final value.

### Exercise 3 – volatile
What problem does the \`volatile\` keyword solve? Does it make \`count++\` thread-safe?

### Exercise 4 – Deadlock
Explain how two threads can cause deadlock when each holds one lock and waits for the other.

### Exercise 5 – Collections
Which collection would you choose when multiple threads need to access and update a shared key-value map?

## Topic 32 – Quick Revision

| Concept | Remember |
| --- | --- |
| \`Callable\` | Returns a result |
| \`volatile\` | Visibility |
| \`AtomicInteger\` | Atomic counter operations |
| Deadlock | Threads waiting on each other's locks |
| \`ReentrantLock\` | Explicit locking |
| \`ConcurrentHashMap\` | Concurrent key-value storage |
| \`BlockingQueue\` | Producer-consumer coordination |`,
  });
})();
