(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t45", {
    title: "Topic 45 – Fetch Types: Lazy vs Eager",
    summary:
      "Controlling when related database records load using FetchType.LAZY vs FetchType.EAGER, default fetch strategies for all four JPA relationships, and avoiding excessive fetching.",
    classHierarchy: {
      type: "hierarchy",
      title: "JPA FetchType Configuration",
      subtitle:
        "FetchType is an enum in jakarta.persistence used on @OneToOne, @OneToMany, @ManyToOne, and @ManyToMany relationship annotations.",
      tiers: [
        {
          nodes: [
            {
              name: "FetchType",
              kind: "class",
              sub: "jakarta.persistence enum",
              detail: "Two strategies: FetchType.LAZY (on access) and FetchType.EAGER (on parent load).",
            },
            {
              name: "@ManyToOne / @OneToOne",
              kind: "interface",
              sub: "Default: FetchType.EAGER",
              detail: "Single-valued associations default to EAGER unless explicitly configured as LAZY.",
            },
            {
              name: "@OneToMany / @ManyToMany",
              kind: "interface",
              sub: "Default: FetchType.LAZY",
              detail: "Collection-valued associations default to LAZY so collections load only when accessed.",
            },
          ],
        },
      ],
    },
    markdown: `This is one of the most important Hibernate concepts for real-world applications.

## 1. What is fetching?

Fetching means retrieving related database records when an entity is loaded.

Suppose we have:
- Department
- Employees

When we retrieve a department, should Hibernate immediately retrieve all employees? Or should it retrieve employees only when we access them? This is where **Lazy** and **Eager** fetching come in.

## 2. Lazy Loading

Lazy loading means related data is fetched only when accessed.

\`\`\`java
@OneToMany(
    mappedBy = "department",
    fetch = FetchType.LAZY
)
private List<Employee> employees;
\`\`\`

Example:

\`\`\`java
Department department =
    departmentRepository.findById(1L).orElseThrow();

System.out.println(department.getDepartmentName());
\`\`\`

At this point, Hibernate may only retrieve the department.

When you execute:

\`\`\`java
System.out.println(department.getEmployees());
\`\`\`

Hibernate may execute another SQL query to retrieve the employees.

## 3. Eager Loading

Eager loading means related data is fetched as part of loading the entity, although the provider may use different SQL strategies.

\`\`\`java
@ManyToOne(fetch = FetchType.EAGER)
private Department department;
\`\`\`

When an \`Employee\` is retrieved, Hibernate must make the \`Department\` data available immediately.

### Comparison

| Lazy | Eager |
| --- | --- |
| Fetches related data when accessed | Fetches related data as part of entity loading |
| Can reduce unnecessary data retrieval | Can retrieve unnecessary related data |
| Useful for collections | Useful when related data is consistently required |
| Can cause lazy initialization issues | Can cause excessive data retrieval |

**Important default fetch types:**

| Relationship | Default |
| --- | --- |
| \`@OneToOne\` | \`EAGER\` |
| \`@OneToMany\` | \`LAZY\` |
| \`@ManyToOne\` | \`EAGER\` |
| \`@ManyToMany\` | \`LAZY\` |

A useful general approach is to explicitly choose the fetch strategy according to your use case. Many applications prefer \`LAZY\` associations and explicitly fetch what they need.`,
  });
})();
