(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t44", {
    title: "Topic 44 – Cascade Types and Orphan Removal",
    summary:
      "Propagating entity operations across relationships with CascadeType (PERSIST, MERGE, REMOVE, REFRESH, DETACH, ALL), deleting unlinked children with orphanRemoval = true, and key differences.",
    classHierarchy: {
      type: "hierarchy",
      title: "JPA Cascade & Orphan Removal Metadata",
      subtitle:
        "CascadeType is a jakarta.persistence enum; relationship annotations (@OneToOne, @OneToMany) configure cascade and orphanRemoval.",
      tiers: [
        {
          nodes: [
            {
              name: "CascadeType",
              kind: "class",
              sub: "jakarta.persistence enum",
              detail: "Defines propagation constants: PERSIST, MERGE, REMOVE, REFRESH, DETACH, and ALL.",
            },
            {
              name: "@OneToOne / @OneToMany",
              kind: "interface",
              sub: "cascade & orphanRemoval",
              detail: "Relationship annotations supporting cascade = CascadeType.* and orphanRemoval = true.",
            },
          ],
        },
        {
          relation: "configured on parent entity",
          nodes: [
            {
              name: "Employee",
              kind: "class",
              sub: "Parent entity",
              detail: "Owns @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true) EmployeeProfile.",
            },
            {
              name: "EmployeeProfile",
              kind: "class",
              sub: "Child entity",
              detail: "Automatically persisted, merged, or removed alongside Employee.",
            },
          ],
        },
      ],
    },
    markdown: `## 1. What is Cascade?

Cascade means an operation performed on one entity can automatically propagate to its related entities.

Imagine:

An \`Employee\` has an \`EmployeeProfile\`.

When you save an \`Employee\`, you may also want to save its profile automatically. Without cascading, you might need to save both separately.

### Cascade types

| Cascade | Meaning |
| --- | --- |
| \`PERSIST\` | Propagates persist operation |
| \`MERGE\` | Propagates merge operation |
| \`REMOVE\` | Propagates delete operation |
| \`REFRESH\` | Propagates refresh operation |
| \`DETACH\` | Propagates detach operation |
| \`ALL\` | Includes all cascade operations |

### Example

\`\`\`java
@Entity
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "profile_id")
    private EmployeeProfile profile;
}
\`\`\`

Now:

\`\`\`java
Employee employee = new Employee();
employee.setName("Alex");

EmployeeProfile profile = new EmployeeProfile();
profile.setAddress("Bangalore");

employee.setProfile(profile);

employeeRepository.save(employee);
\`\`\`

With the appropriate new-entity mapping, the persist operation cascades to the profile.

## 2. What is orphanRemoval?

Suppose an employee has an associated profile.

If you remove that profile from the employee relationship, you might also want its database record deleted.

\`\`\`java
@OneToOne(
    cascade = CascadeType.ALL,
    orphanRemoval = true
)
@JoinColumn(name = "profile_id")
private EmployeeProfile profile;
\`\`\`

Now, when you remove the profile association from a managed \`Employee\`, JPA can delete the orphaned profile.

### Difference

| Cascade REMOVE | orphanRemoval |
| --- | --- |
| Deletes related entity when parent is removed | Deletes related entity when it is removed from the relationship |
| Propagates the remove operation | Handles orphaned children |

> Be careful with \`CascadeType.REMOVE\` on shared entities. For example, deleting one student should not delete a course that other students are also enrolled in.`,
  });
})();
