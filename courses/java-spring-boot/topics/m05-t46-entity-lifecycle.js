(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t46", {
    title: "Topic 46 – Entity Lifecycle and Persistence Context",
    summary:
      "The four JPA entity lifecycle states (Transient, Managed, Detached, Removed), EntityManager state transitions (persist, detach, clear, merge, remove), Persistence Context, and automatic Dirty Checking.",
    diagrams: {
      "entity-lifecycle-flow": {
        type: "flow",
        title: "Four JPA Entity Lifecycle States",
        steps: [
          {
            kicker: "1. Transient",
            title: "New Java object, not managed by JPA",
            tone: "info",
          },
          {
            edgeLabel: "persist()",
            kicker: "2. Managed",
            title: "JPA tracks changes to this entity (Dirty Checking)",
            tone: "accent",
          },
          {
            edgeLabel: "detach() / clear()",
            kicker: "3. Detached",
            title: "No longer managed (merge() returns a managed copy)",
          },
          {
            edgeLabel: "remove()",
            kicker: "4. Removed",
            title: "Scheduled for deletion",
            tone: "warn",
          },
        ],
      },
    },
    markdown: `This is one of the most important Hibernate concepts.

## 1. What is an Entity Lifecycle?

When you create an object in Java and interact with Hibernate, that object can move through different states.

JPA defines four important entity states:
1. Transient
2. Managed (Persistent)
3. Detached
4. Removed

{{diagram:entity-lifecycle-flow}}

## 2. Transient State

A normal Java object that is not currently managed by JPA.

\`\`\`java
Employee employee = new Employee();

employee.setName("Alex");
employee.setSalary(new BigDecimal("50000"));
\`\`\`

At this point, Hibernate doesn't track this object.

## 3. Managed State

When you persist the object:

\`\`\`java
entityManager.persist(employee);
\`\`\`

It becomes managed. Hibernate tracks its changes.

For example:

\`\`\`java
employee.setSalary(new BigDecimal("60000"));
\`\`\`

You don't necessarily need to call an update method. Hibernate can detect the change and generate an \`UPDATE\` when the persistence context is flushed.

This mechanism is called **Dirty Checking**.

## 4. Detached State

When an entity is detached, Hibernate stops tracking its changes.

\`\`\`java
entityManager.detach(employee);
\`\`\`

Changing the object now:

\`\`\`java
employee.setSalary(new BigDecimal("70000"));
\`\`\`

doesn't automatically update the database.

You can reattach its state through a merge operation:

\`\`\`java
Employee managedEmployee = entityManager.merge(employee);
\`\`\`

> **Remember:** \`merge()\` returns a managed instance. The original detached object itself does not become managed.

## 5. Removed State

When you execute:

\`\`\`java
entityManager.remove(employee);
\`\`\`

The entity becomes removed. The corresponding database deletion is performed when the persistence context is flushed, subject to the transaction.

## 6. What is Persistence Context?

A persistence context is an environment in which JPA manages entity objects. Think of it as a tracking area.

Hibernate remembers:
- Which entities are loaded.
- Which entities are new.
- Which entities have changed.
- Which entities are scheduled for deletion.

This allows Hibernate to manage database operations efficiently.

### Important concept: Dirty Checking

\`\`\`java
Employee employee =
    entityManager.find(Employee.class, 1L);

employee.setSalary(new BigDecimal("80000"));
\`\`\`

If the employee is managed and the transaction commits, Hibernate detects the change and generates an \`UPDATE\`.

You don't need to write:

\`\`\`sql
UPDATE employees SET salary = 80000 WHERE id = 1;
\`\`\`

That's one of the biggest advantages of Hibernate.`,
  });
})();
