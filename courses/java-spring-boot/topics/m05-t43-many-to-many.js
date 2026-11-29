(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t43", {
    title: "Topic 43 – Many-to-Many Relationships in JPA",
    summary:
      "Mapping M:N relationships using @ManyToMany, junction tables with @JoinTable (joinColumns & inverseJoinColumns), mappedBy on the inverse side, and when to model the junction table as a separate entity.",
    classHierarchy: {
      type: "hierarchy",
      title: "JPA Many-to-Many Mapping Types",
      subtitle:
        "@ManyToMany, @JoinTable, @JoinColumn, and List<E> are interfaces/annotations; Student, Course, and ArrayList<E> are concrete classes.",
      tiers: [
        {
          nodes: [
            {
              name: "@ManyToMany",
              kind: "interface",
              sub: "M:N annotation",
              detail: "Marks both ends of a many-to-many association; the inverse side sets mappedBy.",
            },
            {
              name: "@JoinTable",
              kind: "interface",
              sub: "Junction table mapping",
              detail: "Defines the join table name, joinColumns, and inverseJoinColumns on the owning side.",
            },
            {
              name: "List<E>",
              kind: "interface",
              sub: "java.util.List",
              detail: "Collection interface holding associated Student or Course entities.",
            },
          ],
        },
        {
          relation: "implements List / mapped with @Entity",
          nodes: [
            {
              name: "Student",
              kind: "class",
              sub: "Owning side (@JoinTable)",
              detail: "Defines @JoinTable(name = \"student_courses\") with List<Course> courses = new ArrayList<>().",
            },
            {
              name: "Course",
              kind: "class",
              sub: "Inverse side (mappedBy)",
              detail: "Uses @ManyToMany(mappedBy = \"courses\") on List<Student> students.",
            },
            {
              name: "ArrayList<E>",
              kind: "class",
              sub: "implements List<E>",
              detail: "Concrete list implementation initializing collections to avoid NullPointerException.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "many-to-many-overview": {
        type: "grid",
        title: "Many-to-Many with a Junction Table",
        cols: 3,
        items: [
          { kicker: "Entity A", title: "Students", sub: "Student ID, Name", tone: "info" },
          { kicker: "Many-to-Many", title: "student_courses", sub: "Junction table connecting both", tone: "accent" },
          { kicker: "Entity B", title: "Courses", sub: "Course ID, Course Name", tone: "success" },
        ],
      },
    },
    markdown: `## 1. What is a Many-to-Many relationship?

A Many-to-Many relationship means multiple records in one table can be associated with multiple records in another table.

**Example: Students and Courses**
- One student can enroll in multiple courses.
- One course can have multiple students.

{{diagram:many-to-many-overview}}

A junction table connects the two tables.

## 2. How does the database handle this?

Relational databases generally use a third table called a **junction table** (also called a join table).

For example:

**students**

| id | name |
| --- | --- |
| 1 | Alex |
| 2 | David |

**courses**

| id | course_name |
| --- | --- |
| 101 | Java |
| 102 | Python |

**student_courses**

| student_id | course_id |
| --- | --- |
| 1 | 101 |
| 1 | 102 |
| 2 | 101 |

This means Alex is enrolled in Java and Python, while David is enrolled in Java.

## 3. JPA implementation

**Student.java**

\`\`\`java
@Entity
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @ManyToMany
    @JoinTable(
        name = "student_courses",
        joinColumns = @JoinColumn(name = "student_id"),
        inverseJoinColumns = @JoinColumn(name = "course_id")
    )
    private List<Course> courses = new ArrayList<>();
}
\`\`\`

**Course.java**

\`\`\`java
@Entity
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String courseName;

    @ManyToMany(mappedBy = "courses")
    private List<Student> students = new ArrayList<>();
}
\`\`\`

### Understanding \`@JoinTable\`

| Property | Meaning |
| --- | --- |
| \`name\` | Junction table name |
| \`joinColumns\` | Foreign key referencing the owning entity |
| \`inverseJoinColumns\` | Foreign key referencing the other entity |

Here, \`Student\` is the owning side.

**Real-world use cases:**
- Students and Courses
- Users and Roles
- Products and Categories
- Employees and Projects

> **Important:** If the junction table needs additional information, such as enrollment date, marks or payment status, create a separate entity instead of using a direct \`@ManyToMany\` relationship.`,
  });
})();
