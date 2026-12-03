(function () {
  window.Biblioteca = window.Biblioteca || {};

  window.Biblioteca.KAFKA_QUESTIONARIES_COURSE = {
    id: "kafka-questionaries",
    title: "Kafka Questionaries",
    shortTitle: "Kafka Questionaries",
    subtitle: "Real-world Kafka troubleshooting, throughput sizing, replication, lag resolution, and consumer recovery chats",
    level: "Production Q&A",
    layout: "chat",
    description:
      "Five real-world Kafka ChatGPT conversations styled as clean chat threads — user questions paraphrased in simple English, with 100% verbatim assistant responses.",
    unitLabel: "Set",
    unitPlural: "Sets",
    itemLabel: "Set",
    itemPlural: "Sets",
    itemShortPrefix: "S",
    modules: [
      {
        id: "s01",
        number: 1,
        title: "Kafka Lag Impact Analysis",
        subtitle: "Resetting consumer group offsets, Stable state errors, Control Center mismatch, and shared consumer groups.",
        topics: [
          {
            id: "set-01",
            number: 1,
            title: "Kafka Lag Impact Analysis",
            turnCount: 10,
            file: "courses/kafka-questionaries/sets/set-01.js",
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
            id: "set-02",
            number: 2,
            title: "Kafka Throughput Capacity",
            turnCount: 2,
            file: "courses/kafka-questionaries/sets/set-02.js",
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
            id: "set-03",
            number: 3,
            title: "Kafka Partition Replication Explained",
            turnCount: 1,
            file: "courses/kafka-questionaries/sets/set-03.js",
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
            id: "set-04",
            number: 4,
            title: "Kafka Lag Solution",
            turnCount: 1,
            file: "courses/kafka-questionaries/sets/set-04.js",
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
            id: "set-05",
            number: 5,
            title: "Kafka Consumer Recovery",
            turnCount: 10,
            file: "courses/kafka-questionaries/sets/set-05.js",
          },
        ],
      },
    ],
  };
})();
