(function () {
  window.Biblioteca.registerTopic("kafka-questionaries", "s01-q07", {
  "title": "Stopping Active Consumers Before Resetting Offsets",
  "question": "Does this error mean the consumer group is still active, so I need to stop the consumers first and then run the reset command again?",
  "summary": "Confirming the exact stop-reset-start sequence needed for offset resets.",
  "markdown": "**Yes, your understanding is absolutely correct.** ✅\n\nThe error indicates that the consumer group `ecom-api-alerts-spend-balance-processor` is currently in the **`Stable`** state, meaning consumers are actively participating in the group.\n\nFollow these steps:\n\n1. **Stop the consumer application** that uses this consumer group. Coordinate with the application owner before doing this in production.\n2. **Verify that the group is inactive** before proceeding.\n3. **Run your offset-reset command** with `--reset-offsets --to-latest --execute`.\n4. **Restart the consumer application** and verify that it consumes new messages normally.\n\n**Remember:** Using `--to-latest` skips the pending backlog for the specified topic and group. It does not delete messages from Kafka, but your application will skip processing those records.\n\nYou don't need to stop the Kafka brokers themselves—only the consumers participating in that group."
});
})();
