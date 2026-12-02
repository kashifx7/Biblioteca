(function () {
  window.Biblioteca.registerTopic("kafka-questionaries", "s01-q01", {
  "title": "Impact of Running a Kafka Offset Reset Command",
  "question": "I have a Kafka command to reduce consumer lag. What will be the impact if I run this command?",
  "summary": "Explaining what an offset reset command does before inspecting the exact flags.",
  "markdown": "Sure! Share the Kafka command you're planning to execute, and I'll explain its impact on consumer lag.\n\nI'll break it down from a Kafka administrator's perspective:\n\n1. **What the command does** — explained in simple terms.\n2. **Impact on consumer lag** — whether it reduces lag directly or indirectly.\n3. **Impact on messages** — whether messages could be skipped, reprocessed, or lost from the consumer's perspective.\n4. **Impact on production** — whether it can affect producers, consumers, brokers, or other consumer groups.\n5. **Risks and precautions** — what to verify before executing it in production.\n6. **Recommended approach** — whether the command is appropriate for your situation.\n\nI'll also explain the impact using your Kafka architecture of **5 brokers and a replication factor of 3**, where relevant.\n\n**Paste the exact command**, including its parameters, and I'll analyze it step by step."
});
})();
