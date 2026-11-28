(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m01-t08", {
    title: "Topic 8: Arrays in Java",
    summary:
      "One-dimensional arrays, default values, 0-based indexing, traversal, sum/average, min/max, linear search, sorting, two-pointer reversal, 2D arrays, java.util.Arrays, and Array vs ArrayList.",
    diagrams: {
      "array-index": {
        type: "grid",
        title: "Array index visualization",
        cols: 5,
        items: [
          { title: "10", sub: "Index 0", tone: "info" },
          { title: "20", sub: "Index 1", tone: "info" },
          { title: "30", sub: "Index 2", tone: "info" },
          { title: "40", sub: "Index 3", tone: "info" },
          { title: "50", sub: "Index 4", tone: "info" }
        ],
        caption: "Indexes start at 0, not 1."
      },
      "matrix-grid": {
        type: "grid",
        title: "Matrix visualization",
        cols: 3,
        items: [
          { kicker: "[0][0]", title: "1", tone: "info" },
          { kicker: "[0][1]", title: "2", tone: "info" },
          { kicker: "[0][2]", title: "3", tone: "info" },
          { kicker: "[1][0]", title: "4", tone: "info" },
          { kicker: "[1][1]", title: "5", tone: "info" },
          { kicker: "[1][2]", title: "6", tone: "info" },
          { kicker: "[2][0]", title: "7", tone: "info" },
          { kicker: "[2][1]", title: "8", tone: "info" },
          { kicker: "[2][2]", title: "9", tone: "info" }
        ],
        caption: "3 rows × 3 columns"
      }
    },
    markdown: `## 1. What is an array?

An array is a data structure that stores multiple values of the same data type in a single variable.

Without an array:

\`\`\`java
int emp1 = 101;
int emp2 = 102;
int emp3 = 103;
int emp4 = 104;
int emp5 = 105;
\`\`\`

With an array:

\`\`\`java
int[] employeeIds = {101, 102, 103, 104, 105};
\`\`\`

Much cleaner!

Important characteristics of arrays:
- Arrays store multiple elements.
- All elements must have a compatible type.
- Arrays have a fixed length after creation.
- Array indexing starts at \`0\`.
- Arrays are objects in Java.
- Arrays can store primitives or object references.

## 2. Declaring and initializing arrays

### Method 1 – Declare and initialize together

\`\`\`java
int[] numbers = {10, 20, 30, 40, 50};
\`\`\`

### Method 2 – Declare first, initialize later

\`\`\`java
int[] numbers;

numbers = new int[]{10, 20, 30, 40, 50};
\`\`\`

### Method 3 – Create an array with a fixed size

\`\`\`java
int[] numbers = new int[5];

System.out.println(numbers[0]);
\`\`\`

Output:

\`\`\`text
0
\`\`\`

Default values depend on the element type:

| Data type | Default value |
| --- | --- |
| \`int\` | \`0\` |
| \`long\` | \`0L\` |
| \`double\` | \`0.0\` |
| \`float\` | \`0.0f\` |
| \`boolean\` | \`false\` |
| \`char\` | \`'\\u0000'\` |
| Reference types | \`null\` |

## 3. Understanding array indexes

\`\`\`java
int[] numbers = {10, 20, 30, 40, 50};
\`\`\`

{{diagram:array-index}}

Access elements using their index:

\`\`\`java
System.out.println(numbers[0]); // 10
System.out.println(numbers[2]); // 30
System.out.println(numbers[4]); // 50
\`\`\`

You can also update an element:

\`\`\`java
numbers[1] = 200;

System.out.println(numbers[1]);
\`\`\`

Output:

\`\`\`text
200
\`\`\`

**Important:** Accessing an invalid index causes \`ArrayIndexOutOfBoundsException\`.

\`\`\`java
int[] numbers = {10, 20, 30};

System.out.println(numbers[5]); // Error at runtime
\`\`\`

Valid indexes are \`0\` through \`length - 1\`.

## 4. Finding array length

Use the \`.length\` property.

\`\`\`java
int[] numbers = {10, 20, 30, 40, 50};

System.out.println(numbers.length);
\`\`\`

Output:

\`\`\`text
5
\`\`\`

Notice that arrays use \`.length\`, not \`.length()\`. This is different from a \`String\`:

\`\`\`java
String name = "Java";
System.out.println(name.length());
\`\`\`

- For arrays: \`numbers.length\`
- For Strings: \`name.length()\`

## 5. Traversing arrays using loops

### Method 1 – Traditional for loop

\`\`\`java
int[] numbers = {10, 20, 30, 40, 50};

for (int i = 0; i < numbers.length; i++) {
    System.out.println(numbers[i]);
}
\`\`\`

Output:

\`\`\`text
10
20
30
40
50
\`\`\`

Why use \`i < numbers.length\`? Because the last valid index is always one less than the array length.

### Method 2 – Enhanced for loop

\`\`\`java
int[] numbers = {10, 20, 30, 40, 50};

for (int number : numbers) {
    System.out.println(number);
}
\`\`\`

| Traditional for | Enhanced for |
| --- | --- |
| Gives you the index | Doesn't directly give the index |
| Can update elements using indexes | Better suited for reading elements |
| More control over iteration | Simpler syntax |

## 6. Calculating sum and average

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int[] marks = {80, 90, 70, 85, 95};

        int sum = 0;

        for (int mark : marks) {
            sum += mark;
        }

        double average = (double) sum / marks.length;

        System.out.println("Total: " + sum);
        System.out.println("Average: " + average);
    }
}
\`\`\`

Output:

\`\`\`text
Total: 420
Average: 84.0
\`\`\`

Why use \`(double) sum\`? Without casting, integer division would discard the decimal part.

## 7. Finding the maximum and minimum value

### Find maximum

\`\`\`java
int[] numbers = {15, 8, 45, 22, 10};

int max = numbers[0];

for (int number : numbers) {

    if (number > max) {
        max = number;
    }
}

System.out.println("Maximum: " + max);
\`\`\`

Output:

\`\`\`text
Maximum: 45
\`\`\`

### Find minimum

\`\`\`java
int[] numbers = {15, 8, 45, 22, 10};

int min = numbers[0];

for (int number : numbers) {

    if (number < min) {
        min = number;
    }
}

System.out.println("Minimum: " + min);
\`\`\`

Output:

\`\`\`text
Minimum: 8
\`\`\`

Why initialize with \`numbers[0]\` instead of \`0\`? Because the array might contain only negative numbers. Check \`numbers.length > 0\` before accessing the first element.

## 8. Searching an element in an array

Suppose you want to find whether employee ID \`103\` exists in an array. You can use linear search.

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int[] employeeIds = {101, 102, 103, 104, 105};

        int searchId = 103;
        boolean found = false;

        for (int id : employeeIds) {

            if (id == searchId) {
                found = true;
                break;
            }
        }

        if (found) {
            System.out.println("Employee found");
        } else {
            System.out.println("Employee not found");
        }
    }
}
\`\`\`

Output:

\`\`\`text
Employee found
\`\`\`

**Time complexity:** Linear search is \`O(n)\`, meaning it may need to inspect every element.

## 9. Sorting arrays

\`\`\`java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {

        int[] numbers = {50, 10, 40, 20, 30};

        Arrays.sort(numbers);

        System.out.println(Arrays.toString(numbers));
    }
}
\`\`\`

Output:

\`\`\`text
[10, 20, 30, 40, 50]
\`\`\`

## 10. Reversing an array

\`\`\`java
public class Main {
    public static void main(String[] args) {

        int[] numbers = {10, 20, 30, 40, 50};

        int left = 0;
        int right = numbers.length - 1;

        while (left < right) {

            int temp = numbers[left];

            numbers[left] = numbers[right];
            numbers[right] = temp;

            left++;
            right--;
        }

        System.out.println(java.util.Arrays.toString(numbers));
    }
}
\`\`\`

Output:

\`\`\`text
[50, 40, 30, 20, 10]
\`\`\`

This technique is called the **two-pointer approach**.

## 11. Two-dimensional arrays

A two-dimensional array is an array containing other arrays. Think of it as a table with rows and columns.

\`\`\`java
int[][] matrix = {
    {1, 2, 3},
    {4, 5, 6},
    {7, 8, 9}
};
\`\`\`

{{diagram:matrix-grid}}

Access elements using row and column indexes:

\`\`\`java
System.out.println(matrix[0][0]); // 1
System.out.println(matrix[1][2]); // 6
System.out.println(matrix[2][1]); // 8
\`\`\`

Traversing a two-dimensional array:

\`\`\`java
for (int i = 0; i < matrix.length; i++) {

    for (int j = 0; j < matrix[i].length; j++) {

        System.out.print(matrix[i][j] + " ");
    }

    System.out.println();
}
\`\`\`

Output:

\`\`\`text
1 2 3
4 5 6
7 8 9
\`\`\`

Here:
- \`matrix.length\` gives the number of rows.
- \`matrix[i].length\` gives the number of columns in that row.
- Java also supports **jagged arrays**, where different rows can have different lengths.

## 12. Useful methods from the Arrays class

| Method | Purpose |
| --- | --- |
| \`Arrays.toString()\` | Converts a one-dimensional array to readable text |
| \`Arrays.sort()\` | Sorts an array |
| \`Arrays.equals()\` | Compares array contents |
| \`Arrays.fill()\` | Fills an array with a value |
| \`Arrays.copyOf()\` | Copies an array |
| \`Arrays.binarySearch()\` | Searches a sorted array |

\`\`\`java
import java.util.Arrays;

int[] numbers = {10, 20, 30};

int[] copy = Arrays.copyOf(numbers, numbers.length);

System.out.println(Arrays.equals(numbers, copy));
\`\`\`

Output:

\`\`\`text
true
\`\`\`

**Important:** \`binarySearch()\` should generally be used on a sorted array. For an unsorted array, its result is not reliable.

## 13. Arrays vs ArrayList

| Feature | Array | ArrayList |
| --- | --- | --- |
| Size | Fixed | Dynamically resizable |
| Stores primitives directly | Yes | No, uses wrapper classes |
| Access by index | Yes | Yes |
| Built-in methods | Limited | Many useful methods |
| Package | Built into Java | \`java.util\` |

\`\`\`java
// Array
int[] numbers = new int[3];

// ArrayList
ArrayList<Integer> list = new ArrayList<>();
list.add(10);
list.add(20);
\`\`\`

## 14. Real-world Spring Boot connection

\`\`\`java
public class EmployeeService {

    public int[] getEmployeeIds() {

        return new int[]{101, 102, 103, 104};
    }
}
\`\`\`

A service can return an array of IDs, but in many real-world Spring Boot applications, you will more commonly work with collections such as \`List<Employee> employees;\` because the number of employees returned by a database query can change dynamically.

## 15. Interview questions

1. What is an array in Java?
2. Why does array indexing start from zero?
3. Can an array store different data types?
4. What happens when you access an invalid index?
5. What is the difference between \`.length\` and \`.length()\`?
6. What is the difference between a traditional \`for\` loop and enhanced \`for\` loop?
7. How do you find the maximum value in an array?
8. What is linear search, and what is its time complexity?
9. What is a two-dimensional array?
10. What is a jagged array?
11. What is the difference between an array and an \`ArrayList\`?
12. Why should you sort an array before using binary search?

## 16. Practical exercises

### Exercise 1 – Sum of array elements
Given \`int[] numbers = {10, 20, 30, 40, 50};\`, calculate the sum using an enhanced \`for\` loop. Expected output: \`150\`.

### Exercise 2 – Find the largest number
Given \`int[] numbers = {15, 85, 25, 60, 45};\`, find the maximum value without using \`Arrays.sort()\`. Expected output: \`85\`.

### Exercise 3 – Reverse an array
Given \`int[] numbers = {1, 2, 3, 4, 5};\`, reverse it without creating another array. Expected output: \`[5, 4, 3, 2, 1]\`.

### Exercise 4 – Find an element
Given \`int[] numbers = {10, 20, 30, 40, 50}; int search = 30;\`, use linear search and print \`Element found at index 2\`.

### Exercise 5 – Two-dimensional array
Given \`int[][] matrix = { {1, 2, 3}, {4, 5, 6}, {7, 8, 9} };\`, calculate the sum of all elements using nested loops. Expected output: \`45\`.`,
    quiz: {
      title: "Topic 8 quiz",
      questions: [
        {
          prompt: "What is the first index of a Java array?",
          options: ["1", "-1", "0", "Depends on size"],
          correct: 2,
          explanation: "Java arrays use zero-based indexing."
        },
        {
          prompt: "What happens when you access numbers[10] in an array of length 5?",
          options: ["Returns 0", "Returns null", "ArrayIndexOutOfBoundsException", "Compilation error"],
          correct: 2,
          explanation: "Index 10 is outside the valid range 0–4."
        },
        {
          prompt: "Which property returns an array's size?",
          options: ["length()", "size()", "length", "count()"],
          correct: 2,
          explanation: "Array length is accessed using the length property."
        },
        {
          prompt: "What is the time complexity of linear search in the worst case?",
          options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
          correct: 2,
          explanation: "Linear search may inspect every element."
        },
        {
          prompt: "Which method sorts an array?",
          options: ["Arrays.order()", "Arrays.sort()", "Arrays.search()", "Arrays.arrange()"],
          correct: 1,
          explanation: "Arrays.sort() sorts array elements."
        }
      ]
    }
  });
})();
