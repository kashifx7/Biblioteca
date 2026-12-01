(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t50", {
    title: "Topic 50 – Pagination and Sorting",
    summary:
      "Dividing large query results into pages with Pageable, PageRequest.of(), Page<T> metadata, Sort, Slice<T>, and combining pagination with sorting in Spring Data JPA.",
    classHierarchy: {
      type: "hierarchy",
      title: "Spring Data Pagination & Sorting Types",
      subtitle:
        "Pageable, Slice<T>, and Page<T> are interfaces; PageRequest and Sort are concrete classes.",
      tiers: [
        {
          nodes: [
            {
              name: "Pageable",
              kind: "interface",
              sub: "Page number, size & Sort",
              detail: "Abstract pagination request passed into repository findAll(Pageable) methods.",
            },
            {
              name: "Slice<T>",
              kind: "interface",
              sub: "hasNext() / getContent()",
              detail: "Provides page-like chunks without running an extra total-count SQL query.",
            },
            {
              name: "Sort",
              kind: "class",
              sub: "Sort.by(\"salary\").descending()",
              detail: "Encapsulates ordering criteria applied to repository queries or PageRequest.",
            },
          ],
        },
        {
          relation: "implements / extends",
          nodes: [
            {
              name: "PageRequest",
              kind: "class",
              sub: "implements Pageable",
              detail: "Concrete Pageable created via PageRequest.of(page, size) or PageRequest.of(page, size, sort).",
            },
            {
              name: "Page<T>",
              kind: "interface",
              sub: "extends Slice<T>",
              detail: "Adds getTotalElements() and getTotalPages() on top of Slice<T>.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "pagination-pages": {
        type: "grid",
        title: "Employee Records Divided Into Pages",
        cols: 3,
        items: [
          { kicker: "Page 0", title: "Page 1", sub: "Records 1–10", tone: "accent" },
          { kicker: "Page 1", title: "Page 2", sub: "Records 11–20", tone: "info" },
          { kicker: "Page 2", title: "Page 3", sub: "Records 21–30", tone: "success" },
        ],
      },
    },
    markdown: `Imagine your application has 100,000 employees. Would you retrieve all 100,000 employees whenever someone opens the employee list?

No. That would consume unnecessary memory and database resources. Instead, we use pagination.

## 1. What is Pagination?

Pagination divides a large result set into smaller pages.

For example:
- **Page 0:** Employees 1–10
- **Page 1:** Employees 11–20
- **Page 2:** Employees 21–30

{{diagram:pagination-pages}}

Only the requested page is retrieved.

## 2. Using Pageable

Spring Data JPA provides \`Pageable\` for pagination.

\`\`\`java
Pageable pageable = PageRequest.of(0, 10);

Page<Employee> employees =
        employeeRepository.findAll(pageable);
\`\`\`

Here:
- \`0\` = First page (zero-based indexing).
- \`10\` = 10 records per page.

## 3. Understanding Page

A \`Page\` contains the actual data and pagination information.

\`\`\`java
Page<Employee> page =
        employeeRepository.findAll(
            PageRequest.of(0, 10)
        );

List<Employee> employees = page.getContent();

long totalRecords = page.getTotalElements();

int totalPages = page.getTotalPages();

boolean hasNext = page.hasNext();
\`\`\`

## 4. Sorting

You can sort records using \`Sort\`.

\`\`\`java
Sort sort = Sort.by("salary").descending();

List<Employee> employees =
        employeeRepository.findAll(sort);
\`\`\`

This retrieves employees ordered by salary from highest to lowest.

## 5. Pagination + Sorting

You can combine both:

\`\`\`java
Pageable pageable = PageRequest.of(
    0,
    10,
    Sort.by("salary").descending()
);

Page<Employee> employees =
        employeeRepository.findAll(pageable);
\`\`\`

### Comparison

| Concept | Purpose |
| --- | --- |
| \`Pageable\` | Defines page number, size and sorting |
| \`PageRequest\` | Creates a \`Pageable\` object |
| \`Page\` | Contains results and total-page information |
| \`Sort\` | Defines sorting conditions |
| \`Slice\` | Provides page-like results without requiring total-count information |

**Real-world use:** Product listings, employee directories, order history and transaction history.`,
  });
})();
