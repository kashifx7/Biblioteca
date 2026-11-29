(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m05-t51", {
    title: "Topic 51 – Transaction Management with @Transactional",
    summary:
      "Declarative transactions with @Transactional, how Spring proxies begin/commit/rollback automatically, default rollback rules (unchecked vs checked exceptions, rollbackFor), properties, and self-invocation caveat.",
    classHierarchy: {
      type: "hierarchy",
      title: "Spring Declarative Transaction Architecture",
      subtitle:
        "@Transactional is a Spring annotation interface; PlatformTransactionManager is the transaction strategy interface implemented by JpaTransactionManager.",
      tiers: [
        {
          nodes: [
            {
              name: "@Transactional",
              kind: "interface",
              sub: "Spring proxy boundary annotation",
              detail: "Configures propagation, isolation, readOnly, timeout, and rollbackFor around service methods.",
            },
            {
              name: "PlatformTransactionManager",
              kind: "interface",
              sub: "org.springframework.transaction",
              detail: "Core transaction manager interface with getTransaction(), commit(), and rollback().",
            },
            {
              name: "Propagation / Isolation",
              kind: "class",
              sub: "Enums",
              detail: "Configure transaction boundaries (REQUIRED, REQUIRES_NEW) and isolation levels.",
            },
          ],
        },
        {
          relation: "implements PlatformTransactionManager",
          nodes: [
            {
              name: "JpaTransactionManager",
              kind: "class",
              sub: "Spring Data JPA",
              detail: "Binds the JPA EntityManager persistence context to the active database transaction.",
            },
          ],
        },
      ],
    },
    diagrams: {
      "transaction-flow": {
        type: "flow",
        title: "What Happens Internally During @Transactional",
        steps: [
          { kicker: "Method starts", title: "Spring begins transaction", tone: "info" },
          { kicker: "Step 1", title: "Debit Account A", sub: "Credit Account B", tone: "accent" },
          {
            cols: 2,
            grid: [
              { kicker: "Success", title: "Commit", sub: "All changes persisted atomically", tone: "success" },
              { kicker: "Failure", title: "Rollback", sub: "Uncommitted changes undone", tone: "warn" },
            ],
          },
        ],
      },
    },
    markdown: `We've already learned JDBC transactions. Now let's see how Spring Boot simplifies them.

## 1. What is @Transactional?

\`@Transactional\` is a Spring annotation used to manage database transactions.

Instead of manually writing:

\`\`\`java
connection.setAutoCommit(false);
connection.commit();
connection.rollback();
\`\`\`

Spring manages the transaction around the method.

## 2. Example

Imagine a banking application transferring money.

\`\`\`java
@Service
public class AccountService {

    @Transactional
    public void transferMoney(
            Long fromId,
            Long toId,
            BigDecimal amount) {

        Account from = accountRepository.findById(fromId)
                .orElseThrow();

        Account to = accountRepository.findById(toId)
                .orElseThrow();

        from.setBalance(from.getBalance().subtract(amount));

        to.setBalance(to.getBalance().add(amount));

        accountRepository.save(from);
        accountRepository.save(to);
    }
}
\`\`\`

## 3. What happens internally?

{{diagram:transaction-flow}}

## 4. Important default rollback behaviour

By default, Spring rolls back a transaction when an unchecked exception (\`RuntimeException\` or \`Error\`) escapes the transactional method.

Checked exceptions do not trigger rollback by default.

You can customize this:

\`\`\`java
@Transactional(rollbackFor = Exception.class)
public void transferMoney() throws Exception {
    // Database operations
}
\`\`\`

## 5. Important @Transactional properties

| Property | Purpose |
| --- | --- |
| \`propagation\` | Defines how transactions interact |
| \`isolation\` | Controls transaction isolation |
| \`readOnly\` | Marks a transaction as read-only |
| \`timeout\` | Sets a transaction timeout |
| \`rollbackFor\` | Specifies exceptions that trigger rollback |

> **Important:** Spring's \`@Transactional\` typically works through proxies. Self-invocation (one method calling another transactional method on the same object) does not normally trigger a new proxy-based transaction interception.`,
  });
})();
