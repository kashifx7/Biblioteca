(function () {
  window.Biblioteca = window.Biblioteca || {};

  window.Biblioteca.KAFKA_QUESTIONARIES_COURSE = {
    id: "kafka-questionaries",
    title: "Kafka Questionaries",
    shortTitle: "Kafka Questionaries",
    subtitle: "Real-world Kafka troubleshooting, throughput sizing, replication, lag resolution, and consumer recovery Q&As",
    level: "Production Q&A",
    description:
      "Paraphrased practical Kafka questions grouped into 5 focused Sets with exact verbatim ChatGPT explanations, CLI commands, and architecture walkthroughs.",
    unitLabel: "Set",
    unitPlural: "Sets",
    itemLabel: "Q&A",
    itemPlural: "Q&As",
    itemShortPrefix: "Q",
    modules: [
      {
        id: "s01",
        number: 1,
        title: "Kafka Lag Impact Analysis",
        subtitle: "Resetting consumer group offsets, Stable state errors, Control Center mismatch, and shared consumer group names.",
        topics: [
          {
            id: "s01-q01",
            number: 1,
            title: "Impact of Running a Kafka Offset Reset Command",
            file: "courses/kafka-questionaries/topics/s01-q01.js",
          },
          {
            id: "s01-q02",
            number: 2,
            title: "Impact of Resetting Offsets to Latest with --execute",
            file: "courses/kafka-questionaries/topics/s01-q02.js",
          },
          {
            id: "s01-q03",
            number: 3,
            title: "Confirming That Old Messages Are Skipped to Latest",
            file: "courses/kafka-questionaries/topics/s01-q03.js",
          },
          {
            id: "s01-q04",
            number: 4,
            title: "Error Resetting Offsets When Group State Is Stable",
            file: "courses/kafka-questionaries/topics/s01-q04.js",
          },
          {
            id: "s01-q05",
            number: 5,
            title: "Ignoring the Wrong Terminal Error Snippet",
            file: "courses/kafka-questionaries/topics/s01-q05.js",
          },
          {
            id: "s01-q06",
            number: 6,
            title: "Stable Group Error on spend-balance-processor",
            file: "courses/kafka-questionaries/topics/s01-q06.js",
          },
          {
            id: "s01-q07",
            number: 7,
            title: "Stopping Active Consumers Before Resetting Offsets",
            file: "courses/kafka-questionaries/topics/s01-q07.js",
          },
          {
            id: "s01-q08",
            number: 8,
            title: "Control Center Shows Inactive, but CLI Still Says Stable",
            file: "courses/kafka-questionaries/topics/s01-q08.js",
          },
          {
            id: "s01-q09",
            number: 9,
            title: "Diagnostic Output Showing 1 Active Member in Stable State",
            file: "courses/kafka-questionaries/topics/s01-q09.js",
          },
          {
            id: "s01-q10",
            number: 10,
            title: "Same Consumer Group Name Shared Across Multiple Topics",
            file: "courses/kafka-questionaries/topics/s01-q10.js",
          },
        ],
      },
      {
        id: "s02",
        number: 2,
        title: "Kafka Throughput Capacity",
        subtitle: "Estimating max producer throughput and benchmarking a 5-broker, 6-partition, RF=3 cluster.",
        topics: [
          {
            id: "s02-q11",
            number: 11,
            title: "Maximum Producer Throughput for 5 Brokers, 6 Partitions, RF=3",
            file: "courses/kafka-questionaries/topics/s02-q11.js",
          },
          {
            id: "s02-q12",
            number: 12,
            title: "Realistic Throughput Range & Benchmarking for 10 KB Messages",
            file: "courses/kafka-questionaries/topics/s02-q12.js",
          },
        ],
      },
      {
        id: "s03",
        number: 3,
        title: "Kafka Partition Replication Explained",
        subtitle: "How messages are stored across partitions and replicated across a 5-broker Kafka cluster.",
        topics: [
          {
            id: "s03-q13",
            number: 13,
            title: "How Data Is Stored & Replicated Across 5 Brokers",
            file: "courses/kafka-questionaries/topics/s03-q13.js",
          },
        ],
      },
      {
        id: "s04",
        number: 4,
        title: "Kafka Lag Solution",
        subtitle: "Troubleshooting high consumer lag under heavy load and deciding whether to add partitions.",
        topics: [
          {
            id: "s04-q14",
            number: 14,
            title: "Handling Very High Consumer Lag Under Heavy Traffic",
            file: "courses/kafka-questionaries/topics/s04-q14.js",
          },
        ],
      },
      {
        id: "s05",
        number: 5,
        title: "Kafka Consumer Recovery",
        subtitle: "48-hour retention downtime, topic/partition/offset consumption levels, parallel consumers, and replica reads.",
        topics: [
          {
            id: "s05-q15",
            number: 15,
            title: "Preventing Data Loss When a Consumer Group Is Down Near 48h Retention",
            file: "courses/kafka-questionaries/topics/s05-q15.js",
          },
          {
            id: "s05-q16",
            number: 16,
            title: "Consuming at Topic Level vs Partition Level vs Offset Level",
            file: "courses/kafka-questionaries/topics/s05-q16.js",
          },
          {
            id: "s05-q17",
            number: 17,
            title: "Three-Layer View: Offset, Partition, and Topic Consumption",
            file: "courses/kafka-questionaries/topics/s05-q17.js",
          },
          {
            id: "s05-q18",
            number: 18,
            title: "How a Consumer Group Reads Offsets Continuously from a Partition",
            file: "courses/kafka-questionaries/topics/s05-q18.js",
          },
          {
            id: "s05-q19",
            number: 19,
            title: "Where Kafka Stores Offsets vs Partition Order",
            file: "courses/kafka-questionaries/topics/s05-q19.js",
          },
          {
            id: "s05-q20",
            number: 20,
            title: "One Group Consuming Multiple Partitions & 3 Partitions vs 4 Consumers",
            file: "courses/kafka-questionaries/topics/s05-q20.js",
          },
          {
            id: "s05-q21",
            number: 21,
            title: "Distributing Messages ABC, XYZ, PQL Across 5 Brokers, 6 Partitions, RF=3",
            file: "courses/kafka-questionaries/topics/s05-q21.js",
          },
          {
            id: "s05-q22",
            number: 22,
            title: "Checking Replica Count After Broker Failure & Partition-Level Replication",
            file: "courses/kafka-questionaries/topics/s05-q22.js",
          },
          {
            id: "s05-q23",
            number: 23,
            title: "Max Active Consumers: 6 Partitions vs 18 Total Replicas",
            file: "courses/kafka-questionaries/topics/s05-q23.js",
          },
          {
            id: "s05-q24",
            number: 24,
            title: "2 Partitions Shared Across 3 Consumer Groups (2 Consumers Each)",
            file: "courses/kafka-questionaries/topics/s05-q24.js",
          },
        ],
      },
    ],
  };
})();
