(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t33", {
    title: "Topic 33 – Java I/O, File Handling and Serialization",
    summary:
      "Byte streams (InputStream/OutputStream), character streams (Reader/Writer, BufferedReader), buffering, try-with-resources, modern Java NIO (Files & Path), Serialization/Deserialization, serialVersionUID, transient, and Java vs JSON serialization in Spring Boot.",
    classHierarchy: {
      type: "hierarchy",
      title: "Java I/O, NIO & Serialization Hierarchy",
      subtitle:
        "AutoCloseable, Closeable, Serializable, and Path are interfaces; InputStream, OutputStream, Reader, and Writer are abstract classes; concrete stream and helper classes extend/implement them.",
      tiers: [
        {
          nodes: [
            {
              name: "AutoCloseable",
              kind: "interface",
              sub: "void close()",
              detail: "Enables automatic resource cleanup with try-with-resources.",
            },
            {
              name: "Serializable",
              kind: "interface",
              sub: "Marker interface",
              detail: "Marks a class as eligible for Java's default object serialization mechanism.",
            },
            {
              name: "Path",
              kind: "interface",
              sub: "java.nio.file.Path",
              detail: "Modern representation of a file/directory path used with java.nio.file.Files.",
            },
          ],
        },
        {
          relation: "extends AutoCloseable (via Closeable)",
          nodes: [
            {
              name: "InputStream",
              kind: "abstract",
              sub: "Byte input stream",
              detail: "Abstract parent for reading raw bytes (FileInputStream, BufferedInputStream, ObjectInputStream).",
            },
            {
              name: "OutputStream",
              kind: "abstract",
              sub: "Byte output stream",
              detail: "Abstract parent for writing raw bytes (FileOutputStream, BufferedOutputStream, ObjectOutputStream).",
            },
            {
              name: "Reader",
              kind: "abstract",
              sub: "Character input stream",
              detail: "Abstract parent for reading text characters with encoding support (FileReader, BufferedReader).",
            },
            {
              name: "Writer",
              kind: "abstract",
              sub: "Character output stream",
              detail: "Abstract parent for writing text characters (FileWriter, BufferedWriter).",
            },
          ],
        },
        {
          relation: "extends stream / reader / writer",
          nodes: [
            {
              name: "FileInputStream / ObjectInputStream",
              kind: "class",
              sub: "extends InputStream",
              detail: "Reads bytes from files or deserializes objects from byte streams.",
            },
            {
              name: "FileOutputStream / ObjectOutputStream",
              kind: "class",
              sub: "extends OutputStream",
              detail: "Writes bytes to files or serializes objects to byte streams.",
            },
            {
              name: "FileReader / BufferedReader",
              kind: "class",
              sub: "extends Reader",
              detail: "Reads text lines efficiently with internal buffering (readLine()).",
            },
            {
              name: "FileWriter / BufferedWriter",
              kind: "class",
              sub: "extends Writer",
              detail: "Writes text characters efficiently to files.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "byte-stream-flow": {
        type: "flow",
        title: "Byte Stream Flow",
        steps: [
          { kicker: "InputStream", title: "Reads bytes from a file", tone: "info" },
          { kicker: "Java Application", title: "Processes the data", tone: "accent" },
          { kicker: "OutputStream", title: "Writes bytes to a destination", tone: "success" },
        ],
      },
      "serialization-flow": {
        type: "flow",
        title: "Serialization & Deserialization Process",
        steps: [
          { kicker: "Java Object", title: "Employee: 101, Alex, 50000", tone: "info" },
          { kicker: "Serialization", title: "Byte Stream — Object data converted into bytes", tone: "accent" },
          { kicker: "File / Storage", title: "Data saved for later use (employee.ser)" },
          { kicker: "Deserialization", title: "Bytes converted back into an object", tone: "success" },
        ],
      },
    },
    markdown: `In this topic, we'll learn how Java interacts with files and external data.

Imagine you are developing an Employee Management System. Your application needs to:
- Read employee details from a file.
- Write employee information into a file.
- Process large amounts of data.
- Save objects so they can be restored later.

Java provides the **I/O (Input/Output) API** for these operations. Let's understand it step by step.

## 1. What is Java I/O?

I/O stands for:
- **Input:** Receiving data.
- **Output:** Sending or writing data.

Think of a simple example: You open a text file and read its contents.
- Reading the file = Input.
- Writing new information into the file = Output.

Java provides classes inside the \`java.io\` package to perform these operations.

## 2. Understanding InputStream and OutputStream

Java I/O mainly provides two important abstract classes for byte-based operations.
1. \`InputStream\`
2. \`OutputStream\`

### InputStream

Used to read bytes from a source. Examples:
- Reading an image.
- Reading a PDF.
- Reading a binary file.

### OutputStream

Used to write bytes to a destination. Examples:
- Writing an image.
- Creating a PDF.
- Writing binary data.

{{diagram:byte-stream-flow}}

Common implementations:

| Input classes | Output classes |
| --- | --- |
| \`FileInputStream\` | \`FileOutputStream\` |
| \`BufferedInputStream\` | \`BufferedOutputStream\` |
| \`ByteArrayInputStream\` | \`ByteArrayOutputStream\` |

## 3. Reading a File Using FileInputStream

Suppose you have a file called \`data.txt\` containing:

\`\`\`text
Hello Java
Welcome to Spring Boot
\`\`\`

Let's read it using Java.

\`\`\`java
import java.io.FileInputStream;
import java.io.IOException;

public class Main {

    public static void main(String[] args) {

        try (FileInputStream fis =
                 new FileInputStream("data.txt")) {

            int data;

            while ((data = fis.read()) != -1) {

                System.out.print((char) data);
            }

        } catch (IOException e) {

            System.out.println(e.getMessage());
        }
    }
}
\`\`\`

Output:

\`\`\`text
Hello Java
Welcome to Spring Boot
\`\`\`

Let's understand the important parts.

\`\`\`java
new FileInputStream("data.txt")
\`\`\`

Opens the file for reading.

\`\`\`java
fis.read()
\`\`\`

Reads one byte at a time and returns \`-1\` when the end of the file is reached.

\`\`\`java
(char) data
\`\`\`

Converts the byte value into a character for this simple text example.

> **Important:** \`FileInputStream\` works with bytes. For general text, especially UTF-8 or other multibyte encodings, use character-based readers instead.

## 4. Writing to a File Using FileOutputStream

Now let's write information into a file.

\`\`\`java
import java.io.FileOutputStream;
import java.io.IOException;

public class Main {

    public static void main(String[] args) {

        String message = "Learning Java I/O";

        try (FileOutputStream fos =
                 new FileOutputStream("output.txt")) {

            byte[] data = message.getBytes();

            fos.write(data);

            System.out.println("File written successfully");

        } catch (IOException e) {

            System.out.println(e.getMessage());
        }
    }
}
\`\`\`

Output:

\`\`\`text
File written successfully
\`\`\`

The file \`output.txt\` will contain:

\`\`\`text
Learning Java I/O
\`\`\`

Notice:

\`\`\`java
message.getBytes()
\`\`\`

Converts the String into bytes. For predictable text encoding, prefer:

\`\`\`java
byte[] data = message.getBytes(StandardCharsets.UTF_8);
\`\`\`

You can also append to an existing file:

\`\`\`java
new FileOutputStream("output.txt", true)
\`\`\`

The second argument \`true\` enables append mode. Without it, the existing file contents are overwritten.

## 5. Character Streams – Reader and Writer

So far, we have learned byte streams. But what if we are specifically working with text?

Java provides:
- \`Reader\` – Reads characters.
- \`Writer\` – Writes characters.

These are useful for text files because they handle character encoding.

Common classes:

| \`Reader\` | \`Writer\` |
| --- | --- |
| \`FileReader\` | \`FileWriter\` |
| \`BufferedReader\` | \`BufferedWriter\` |
| \`InputStreamReader\` | \`OutputStreamWriter\` |

### Reading a file using BufferedReader

\`\`\`java
import java.io.*;

public class Main {

    public static void main(String[] args) {

        try (BufferedReader br =
                 new BufferedReader(new FileReader("data.txt"))) {

            String line;

            while ((line = br.readLine()) != null) {

                System.out.println(line);
            }

        } catch (IOException e) {

            System.out.println(e.getMessage());
        }
    }
}
\`\`\`

Output:

\`\`\`text
Hello Java
Welcome to Spring Boot
\`\`\`

Why use \`BufferedReader\`? Instead of reading one character at a time from the underlying source, it reads and stores chunks of characters in an internal buffer. This can reduce the number of expensive underlying read operations.

For modern Java applications, you can also specify UTF-8 explicitly:

\`\`\`java
BufferedReader br = Files.newBufferedReader(
    Path.of("data.txt"),
    StandardCharsets.UTF_8
);
\`\`\`

## 6. Understanding Buffering

Imagine reading a 100-page book. Would you prefer:
- Reading one character, going back to the shelf, then reading another?
- Taking several pages at once and reading them together?

The second approach is more efficient. This is the basic idea behind buffering.

| Without buffering | With buffering |
| --- | --- |
| Frequent underlying read/write operations | Fewer underlying operations |
| Can be slower for repeated small operations | Often improves performance |
| Direct stream operations | Uses an intermediate memory buffer |

Common buffered classes:
- \`BufferedInputStream\`
- \`BufferedOutputStream\`
- \`BufferedReader\`
- \`BufferedWriter\`

## 7. Try-with-resources

You may have noticed this syntax in our examples:

\`\`\`java
try (FileInputStream fis =
         new FileInputStream("data.txt")) {

    // Read file

}
\`\`\`

Why are we using it? Whenever we open a file, database connection, or network resource, we should close it after use. Otherwise, resources can remain occupied unnecessarily.

Earlier, we could write:

\`\`\`java
FileInputStream fis = null;

try {

    fis = new FileInputStream("data.txt");

    // Read file

} catch (IOException e) {

    e.printStackTrace();

} finally {

    if (fis != null) {

        try {
            fis.close();
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
\`\`\`

But this requires additional code. Try-with-resources automatically closes resources that implement \`AutoCloseable\`. It was introduced in Java 7. This is the preferred approach for file handling.

## 8. Modern File Handling – Java NIO

Java also provides the NIO API (\`java.nio\` and \`java.nio.file\`). For everyday file operations, the \`Files\` and \`Path\` classes are very convenient.

### Reading a complete file

\`\`\`java
import java.nio.file.*;
import java.io.IOException;

public class Main {

    public static void main(String[] args)
            throws IOException {

        Path path = Path.of("data.txt");

        String content = Files.readString(path);

        System.out.println(content);
    }
}
\`\`\`

### Writing to a file

\`\`\`java
Path path = Path.of("output.txt");

Files.writeString(
    path,
    "Hello from Java NIO"
);
\`\`\`

### Checking whether a file exists

\`\`\`java
Path path = Path.of("data.txt");

if (Files.exists(path)) {

    System.out.println("File exists");

} else {

    System.out.println("File does not exist");
}
\`\`\`

### File handling comparison

| Traditional I/O | Modern NIO |
| --- | --- |
| \`FileInputStream\` | \`Files.newInputStream\` |
| \`FileOutputStream\` | \`Files.newOutputStream\` |
| \`FileReader\` | \`Files.newBufferedReader\` |
| \`FileWriter\` | \`Files.newBufferedWriter\` |
| \`File\` | \`Path\` |

NIO also provides advanced capabilities such as channels, buffers, and non-blocking I/O.

---

## 9. What is Serialization?

Now let's understand another important concept.

Imagine you have an \`Employee\` object:

\`\`\`java
Employee emp = new Employee(101, "Alex", 50000);
\`\`\`

This object exists in your application's memory. But what if you want to save this object's state into a file and restore it later?

Java provides **Serialization**:
- **Serialization** means converting an object's state into a byte stream.
- **Deserialization** means reconstructing an object from that byte stream.

{{diagram:serialization-flow}}

## 10. How to Serialize an Object

Java provides:
- \`Serializable\` interface.
- \`ObjectOutputStream\`.
- \`ObjectInputStream\`.

Let's create an \`Employee\` class.

\`\`\`java
import java.io.Serializable;

class Employee implements Serializable {

    private static final long serialVersionUID = 1L;

    int id;
    String name;
    double salary;

    Employee(int id, String name, double salary) {

        this.id = id;
        this.name = name;
        this.salary = salary;
    }
}
\`\`\`

Notice:

\`\`\`java
implements Serializable
\`\`\`

This marks the class as eligible for Java's default serialization mechanism. \`Serializable\` is a marker interface. It does not require you to implement any methods.

### Serialization code

\`\`\`java
import java.io.*;

public class Main {

    public static void main(String[] args) {

        Employee emp = new Employee(101, "Alex", 50000);

        try (ObjectOutputStream out =
                 new ObjectOutputStream(
                     new FileOutputStream("employee.ser"))) {

            out.writeObject(emp);

            System.out.println("Object serialized");

        } catch (IOException e) {

            e.printStackTrace();
        }
    }
}
\`\`\`

Output:

\`\`\`text
Object serialized
\`\`\`

The file \`employee.ser\` now contains the serialized object data.

## 11. How to Deserialize an Object

Now let's restore the object.

\`\`\`java
import java.io.*;

public class Main {

    public static void main(String[] args) {

        try (ObjectInputStream in =
                 new ObjectInputStream(
                     new FileInputStream("employee.ser"))) {

            Employee emp = (Employee) in.readObject();

            System.out.println(emp.id);
            System.out.println(emp.name);
            System.out.println(emp.salary);

        } catch (IOException | ClassNotFoundException e) {

            e.printStackTrace();
        }
    }
}
\`\`\`

Output:

\`\`\`text
101
Alex
50000.0
\`\`\`

Notice this line:

\`\`\`java
(Employee) in.readObject();
\`\`\`

We need casting because \`readObject()\` returns an \`Object\`.

> **Important:** Only deserialize trusted data. Java native deserialization can be dangerous when processing untrusted input.

## 12. What is serialVersionUID?

You might have noticed this declaration:

\`\`\`java
private static final long serialVersionUID = 1L;
\`\`\`

This is a version identifier for a serializable class. It helps Java check whether the class used to deserialize an object is compatible with the class used to serialize it.

If the versions are incompatible, Java may throw:

\`\`\`text
InvalidClassException
\`\`\`

Defining an explicit \`serialVersionUID\` helps you control compatibility instead of relying on a generated value.

## 13. What is the transient keyword?

Sometimes you don't want a particular field to be serialized. For example, suppose an \`Employee\` class contains a password.

\`\`\`java
class Employee implements Serializable {

    int id;
    String name;

    transient String password;
}
\`\`\`

The \`transient\` keyword tells Java's default serialization mechanism not to serialize that field.

After deserialization, the transient field gets its default value:
- Numeric types: \`0\`
- Boolean: \`false\`
- Object references: \`null\`

> **Important:** \`transient\` is not encryption. Never store sensitive information in serialized files expecting it to be protected.

---

## 14. How Does This Relate to Spring Boot?

In Spring Boot applications, you'll encounter I/O and serialization concepts in several places.

| Concept | Real-world application |
| --- | --- |
| \`BufferedReader\` | Reading configuration or text files |
| \`Files\` / \`Path\` | Uploading and processing files |
| \`InputStream\` | Receiving uploaded files |
| \`OutputStream\` | Writing or downloading files |
| Serialization | Converting object state into bytes |
| JSON serialization | Converting Java objects into JSON |

One important distinction: **Java Serialization and JSON Serialization are not the same thing.**

For example, when your Spring Boot REST API returns an \`Employee\`:

\`\`\`java
@GetMapping("/employees/{id}")
public Employee getEmployee() {

    return new Employee(101, "Alex", 50000);
}
\`\`\`

Spring Boot commonly uses Jackson to convert the Java object into JSON. The response might look like:

\`\`\`json
{
  "id": 101,
  "name": "Alex",
  "salary": 50000
}
\`\`\`

This is JSON serialization, not Java native object serialization. We'll explore JSON processing more when we reach Spring Boot REST APIs.

---

## 15. Important Interview Questions

**Q1. What is Java I/O?**
Java I/O provides classes and interfaces to read and write data from files, streams, and other sources.

**Q2. Difference between \`InputStream\` and \`Reader\`?**
- \`InputStream\` reads bytes.
- \`Reader\` reads characters.

**Q3. Difference between \`FileInputStream\` and \`BufferedReader\`?**
\`FileInputStream\` reads bytes, whereas \`BufferedReader\` reads text characters efficiently using buffering.

**Q4. What is try-with-resources?**
A feature that automatically closes resources implementing \`AutoCloseable\`.

**Q5. What is Serialization?**
Converting an object's state into a byte stream.

**Q6. What is Deserialization?**
Reconstructing an object from serialized data.

**Q7. What is \`transient\`?**
It prevents a field from being included in Java's default serialization process.

**Q8. What is \`serialVersionUID\`?**
A version identifier used to check serialization compatibility.

**Q9. Difference between Java Serialization and JSON Serialization?**
Java Serialization uses Java's object serialization format, while JSON Serialization converts objects into JSON text.

---

## 16. Practical Exercises

Try these five exercises.

### Exercise 1 – File Reading
Create a file named \`student.txt\` containing:

\`\`\`text
Alex
David
John
\`\`\`

Write Java code using \`BufferedReader\` to read and print all three names.

### Exercise 2 – File Writing
Write the following text into \`output.txt\` using \`FileWriter\`:

\`\`\`text
I am learning Java.
I will learn Spring Boot.
\`\`\`

### Exercise 3 – NIO
Which class would you use to:
1. Represent a file path?
2. Read the complete contents of a text file?
3. Write text into a file?

### Exercise 4 – Serialization
Create a \`Student\` class with:
- ID
- Name
- Marks

Serialize the \`Student\` object into a file.

### Exercise 5 – Conceptual
Explain the difference between:
- Serialization
- Deserialization
- \`transient\`
- \`serialVersionUID\`

---

## Topic 33 – Quick Revision

| Concept | Remember |
| --- | --- |
| \`InputStream\` | Reads bytes |
| \`OutputStream\` | Writes bytes |
| \`Reader\` | Reads characters |
| \`Writer\` | Writes characters |
| \`BufferedReader\` | Efficient text reading |
| \`BufferedWriter\` | Efficient text writing |
| Try-with-resources | Automatically closes resources |
| \`Path\` | Represents a file path |
| \`Files\` | Provides file operations |
| Serialization | Object to byte stream |
| Deserialization | Byte stream to object |
| \`transient\` | Excludes a field from default serialization |`,
  });
})();
