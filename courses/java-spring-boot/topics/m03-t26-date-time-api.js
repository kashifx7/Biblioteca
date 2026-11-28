(function () {
  "use strict";

  window.Biblioteca.registerTopic("java-spring-boot", "m03-t26", {
    title: "Topic 26 – Date and Time API in Java",
    summary:
      "Modern immutable Java 8 java.time classes — LocalDate, LocalTime, LocalDateTime, ZonedDateTime, DateTimeFormatter, parsing, Period, Duration, and Spring Boot entity timestamps.",
    classHierarchy: {
      type: "hierarchy",
      title: "java.time Interfaces & Immutable Classes Hierarchy",
      subtitle: "Date/time points implement Temporal; date/time differences implement TemporalAmount. All core classes are immutable and thread-safe.",
      tiers: [
        {
          nodes: [
            { name: "Temporal", kind: "interface", sub: "java.time.temporal", detail: "Core interface for date-time points supporting plus/minus arithmetic." },
            { name: "TemporalAmount", kind: "interface", sub: "java.time.temporal", detail: "Core interface representing an amount of time (Period or Duration)." }
          ]
        },
        {
          relation: "implements Temporal / implements TemporalAmount",
          nodes: [
            { name: "LocalDate / LocalTime / LocalDateTime", kind: "class", sub: "final · without time zone", detail: "Immutable date-only, time-only, and combined date+time classes." },
            { name: "ZonedDateTime / Instant", kind: "class", sub: "final · zone / UTC instant", detail: "Time-zone aware date-time and UTC timeline timestamp." },
            { name: "Period / Duration", kind: "class", sub: "implements TemporalAmount", detail: "Period measures years/months/days; Duration measures hours/minutes/seconds." },
            { name: "DateTimeFormatter", kind: "class", sub: "java.time.format", detail: "Immutable formatter and parser for custom date-time patterns." }
          ]
        }
      ]
    },
    diagrams: {
      "datetime-distinction": {
        type: "grid",
        title: "Remember this simple distinction",
        cols: 3,
        items: [
          { kicker: "LocalDate", title: "When did something happen?", sub: "Joining date: 15 January 2025", tone: "info" },
          { kicker: "LocalTime", title: "At what time?", sub: "Office check-in: 09:30 AM", tone: "accent" },
          { kicker: "LocalDateTime", title: "On which date and time?", sub: "Check-in: 28 Nov 2026, 09:30 AM", tone: "success" }
        ]
      }
    },
    markdown: `Almost every backend application works with dates and timestamps — employee joining dates, attendance and leave management, order creation dates, login timestamps, transaction dates, and database timestamps.

Java introduced a modern Date and Time API in Java 8, inside the \`java.time\` package.

## 1. Why do we need the Date and Time API?

Before Java 8, developers commonly used the \`Date\` and \`Calendar\` classes, which had several problems:
- Date manipulation was complicated.
- Some methods were deprecated.
- They were mutable.
- Handling time zones was difficult.

Java 8 introduced immutable, thread-safe classes: \`LocalDate\`, \`LocalTime\`, \`LocalDateTime\`, \`ZonedDateTime\`, \`DateTimeFormatter\`, \`Period\`, and \`Duration\`.

## 2. LocalDate – Work with Dates

\`LocalDate\` represents a date without time (Year, Month, Day — e.g. \`2026-11-28\`).

\`\`\`java
import java.time.LocalDate;

public class Main {

    public static void main(String[] args) {

        LocalDate today = LocalDate.now();

        System.out.println(today);
    }
}
\`\`\`

Output:

\`\`\`text
2026-11-28
\`\`\`

### Creating a custom date

\`\`\`java
LocalDate joiningDate =
    LocalDate.of(2025, 1, 15);

System.out.println(joiningDate);
System.out.println(joiningDate.getYear());
System.out.println(joiningDate.getMonth());
System.out.println(joiningDate.getDayOfMonth());
\`\`\`

Output:

\`\`\`text
2025-01-15
2025
JANUARY
15
\`\`\`

### Important LocalDate methods

| Method | Purpose |
| --- | --- |
| \`now()\` | Current date |
| \`of()\` | Create custom date |
| \`getYear()\` | Get year |
| \`getMonth()\` | Get month |
| \`getDayOfMonth()\` | Get day |
| \`getDayOfWeek()\` | Get weekday |
| \`plusDays()\` | Add days |
| \`minusDays()\` | Subtract days |
| \`isBefore()\` | Compare dates |
| \`isAfter()\` | Compare dates |

## 3. LocalTime – Work with Time

\`LocalTime\` represents time without a date (Hours, Minutes, Seconds, Nanoseconds — e.g. \`14:30:45\`).

\`\`\`java
import java.time.LocalTime;

public class Main {

    public static void main(String[] args) {

        LocalTime currentTime = LocalTime.now();

        System.out.println(currentTime);
    }
}
\`\`\`

Output:

\`\`\`text
14:30:45.123456
\`\`\`

### Creating custom time & arithmetic

\`\`\`java
LocalTime time = LocalTime.of(10, 30);

System.out.println(time.plusHours(2));
System.out.println(time.minusMinutes(15));
\`\`\`

Output:

\`\`\`text
12:30
10:15
\`\`\`

| Method | Purpose |
| --- | --- |
| \`now()\` | Current time |
| \`of()\` | Create custom time |
| \`getHour()\` | Get hour |
| \`getMinute()\` | Get minute |
| \`getSecond()\` | Get second |
| \`plusHours()\` | Add hours |
| \`minusMinutes()\` | Subtract minutes |

## 4. LocalDateTime – Work with Both Date and Time

\`LocalDateTime\` represents both date and time, without a time zone (e.g. \`2026-11-28T09:30:00\`).

\`\`\`java
import java.time.LocalDateTime;

public class Main {

    public static void main(String[] args) {

        LocalDateTime dateTime =
            LocalDateTime.of(2026, 12, 10, 14, 30);

        System.out.println(dateTime.plusDays(5));
        System.out.println(dateTime.minusHours(2));
    }
}
\`\`\`

Output:

\`\`\`text
2026-12-15T14:30
2026-12-10T12:30
\`\`\`

| Class | Stores | Example |
| --- | --- | --- |
| \`LocalDate\` | Date only | \`2026-11-28\` |
| \`LocalTime\` | Time only | \`14:30:00\` |
| \`LocalDateTime\` | Date + Time | \`2026-11-28T14:30:00\` |

{{diagram:datetime-distinction}}

## 5. ZonedDateTime – Working with Time Zones

A \`LocalDateTime\` does not know which time zone it belongs to. \`ZonedDateTime\` solves this by including a time zone.

\`\`\`java
import java.time.ZonedDateTime;
import java.time.ZoneId;

public class Main {

    public static void main(String[] args) {

        ZonedDateTime indiaTime =
            ZonedDateTime.now(
                ZoneId.of("Asia/Kolkata")
            );

        System.out.println(indiaTime);
    }
}
\`\`\`

Output:

\`\`\`text
2026-11-28T23:30:00+05:30[Asia/Kolkata]
\`\`\`

Getting time in another country:

\`\`\`java
ZonedDateTime usaTime =
    ZonedDateTime.now(
        ZoneId.of("America/New_York")
    );

System.out.println(usaTime);
\`\`\`

| Location | Zone ID |
| --- | --- |
| India | \`Asia/Kolkata\` |
| New York | \`America/New_York\` |
| London | \`Europe/London\` |
| Dubai | \`Asia/Dubai\` |
| Singapore | \`Asia/Singapore\` |
| Tokyo | \`Asia/Tokyo\` |

**Important:** \`LocalDateTime\` does not represent a globally unique instant. Use \`ZonedDateTime\` or \`Instant\` when time-zone or globally consistent timestamp information matters.

## 6. DateTimeFormatter – Formatting Dates

\`\`\`java
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class Main {

    public static void main(String[] args) {

        LocalDate date =
            LocalDate.of(2026, 11, 28);

        DateTimeFormatter formatter =
            DateTimeFormatter.ofPattern("dd-MM-yyyy");

        String result = date.format(formatter);

        System.out.println(result);
    }
}
\`\`\`

Output:

\`\`\`text
28-11-2026
\`\`\`

### Understanding the pattern

| Pattern | Meaning | Example |
| --- | --- | --- |
| \`dd\` | Day | 28 |
| \`MM\` | Month number | 11 |
| \`yyyy\` | Year | 2026 |
| \`MMM\` | Short month name | Nov |
| \`MMMM\` | Full month name | November |
| \`HH\` | 24-hour clock | 14 |
| \`hh\` | 12-hour clock | 02 |
| \`mm\` | Minutes | 30 |
| \`ss\` | Seconds | 45 |
| \`a\` | AM/PM | PM |

**Important:** Uppercase \`MM\` means month, while lowercase \`mm\` means minutes.

### Formatting with month name & 12-hour time

\`\`\`java
LocalDate date = LocalDate.of(2026, 11, 28);
DateTimeFormatter f1 = DateTimeFormatter.ofPattern("dd MMMM yyyy");
System.out.println(date.format(f1));

LocalDateTime dateTime = LocalDateTime.of(2026, 11, 28, 14, 30);
DateTimeFormatter f2 = DateTimeFormatter.ofPattern("dd-MM-yyyy hh:mm a");
System.out.println(dateTime.format(f2));
\`\`\`

Output:

\`\`\`text
28 November 2026
28-11-2026 02:30 PM
\`\`\`

## 7. Parsing – Convert String into Date

\`\`\`java
String dateString = "28-11-2026";

DateTimeFormatter formatter =
    DateTimeFormatter.ofPattern("dd-MM-yyyy");

LocalDate date =
    LocalDate.parse(dateString, formatter);

System.out.println(date);
\`\`\`

Output:

\`\`\`text
2026-11-28
\`\`\`

| Formatting | Parsing |
| --- | --- |
| Date → String | String → Date |
| \`date.format()\` | \`LocalDate.parse()\` |
| Used for displaying dates | Used for accepting dates |

### Real-world Spring Boot relevance

\`\`\`json
{
  "employeeName": "Rahul",
  "joiningDate": "28-11-2026"
}
\`\`\`

In Spring Boot, Jackson can handle date conversion during JSON serialization and deserialization when configured with the appropriate format.

## 8. Period – Calculate Difference Between Dates

\`\`\`java
import java.time.LocalDate;
import java.time.Period;

public class Main {

    public static void main(String[] args) {

        LocalDate start =
            LocalDate.of(2025, 1, 10);

        LocalDate end =
            LocalDate.of(2026, 3, 20);

        Period period =
            Period.between(start, end);

        System.out.println(period.getYears());
        System.out.println(period.getMonths());
        System.out.println(period.getDays());
    }
}
\`\`\`

Output:

\`\`\`text
1
2
10
\`\`\`

Use \`Period\` for employee experience, age calculation, subscription duration, and joining vs resignation dates.

## 9. Duration – Calculate Difference Between Times

\`\`\`java
import java.time.LocalTime;
import java.time.Duration;

public class Main {

    public static void main(String[] args) {

        LocalTime start =
            LocalTime.of(9, 0);

        LocalTime end =
            LocalTime.of(18, 0);

        Duration duration =
            Duration.between(start, end);

        System.out.println(duration.toHours());
    }
}
\`\`\`

Output:

\`\`\`text
9
\`\`\`

| Method | Purpose |
| --- | --- |
| \`toHours()\` | Convert to hours |
| \`toMinutes()\` | Convert to minutes |
| \`toSeconds()\` | Convert to seconds |
| \`toMillis()\` | Convert to milliseconds |
| \`between()\` | Calculate difference |

### Period vs Duration

| Period | Duration |
| --- | --- |
| Date-based | Time-based |
| Years, months, days | Hours, minutes, seconds |
| \`LocalDate\` | \`LocalTime\`, \`Instant\` |
| Employee experience | Working hours |

## 10. Spring Boot Practical Example

\`\`\`java
@Entity
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private LocalDate joiningDate;

    private LocalDateTime createdAt = LocalDateTime.now();
}
\`\`\`

| Field | Java Type | Reason |
| --- | --- | --- |
| \`joiningDate\` | \`LocalDate\` | Only joining date is required |
| \`createdAt\` | \`LocalDateTime\` | Date and time of creation |

For an actual production application, timestamps often need a consistent time-zone strategy, commonly using \`Instant\` and storing timestamps in UTC.

## 11. Interview Questions

**Q1. What is the Java 8 Date and Time API?**
It is a modern API introduced in Java 8 in the \`java.time\` package to handle dates, times, time zones, and date calculations.

**Q2. Difference between \`LocalDate\` and \`LocalDateTime\`?**
\`LocalDate\` stores only the date, whereas \`LocalDateTime\` stores both date and time.

**Q3. Does \`LocalDateTime\` store a time zone?**
No. It stores date and time without any time-zone information.

**Q4. Difference between \`Period\` and \`Duration\`?**
\`Period\` represents date-based differences, while \`Duration\` represents time-based differences.

**Q5. What is \`DateTimeFormatter\`?**
It is a class used to format and parse date/time values.

**Q6. What is the difference between formatting and parsing?**
Formatting converts a date/time object into a \`String\`. Parsing converts a \`String\` into a date/time object.

**Q7. Why is the Java 8 Date and Time API preferred over the old \`Date\` and \`Calendar\` classes?**
It provides immutable, thread-safe date/time objects, clearer APIs, and better time-zone support.

## 12. Practical Exercises

### Exercise 1 – LocalDate
Create a \`LocalDate\` representing \`15 August 2025\`. Print the date, add 10 days, subtract 2 months, and print the day of the week.

### Exercise 2 – DateTimeFormatter
Given \`LocalDate date = LocalDate.of(2026, 11, 28);\`, format it as \`28/Nov/2026\`.

### Exercise 3 – Period
An employee joined on \`2022-05-10\`. Calculate their experience as of \`2026-11-28\` using \`Period\` and print Years, Months, and Days.

## 13. Java Date & Time Cheat Sheet

| Class | Purpose |
| --- | --- |
| \`LocalDate\` | Date only |
| \`LocalTime\` | Time only |
| \`LocalDateTime\` | Date + Time |
| \`ZonedDateTime\` | Date + Time + Zone |
| \`Instant\` | Timestamp on UTC timeline |
| \`DateTimeFormatter\` | Format and parse |
| \`Period\` | Date difference |
| \`Duration\` | Time difference |`
  });
})();
