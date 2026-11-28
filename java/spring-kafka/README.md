# Spring Boot + Kafka (Java)

A Spring Boot app built with Maven that publishes events to Apache Kafka and consumes them. Kafka runs
inside the sandbox, and the app finds it through `SPRING_KAFKA_BOOTSTRAP_SERVERS`, which Kendor sets.
The app starts by itself and shows in the preview. The first start takes a minute while Maven downloads
dependencies.

## Run it

The app is already running in the `app` terminal tab. It doesn't reload on save, so restart it after
you edit. To restart it, click the `app` terminal tab, press Ctrl+C, then press ↑ and Enter.

Try it from a terminal:

```bash
curl -X POST localhost:8080/api/orders -H 'Content-Type: application/json' -d '{"item":"keyboard","quantity":2}'
curl localhost:8080/api/orders
```

The POST publishes an `OrderPlaced` event to the `orders` topic. `OrderListener` consumes it, and the
GET lists the orders it has processed.

To see the topic itself:

```bash
kafka-console-consumer --bootstrap-server "$KAFKA_BOOTSTRAP_SERVERS" --topic orders --from-beginning
```

## Test it

```bash
mvn -q test
```

Or click **Run tests** in the Tests view. That runs the same tests used for grading. Every grade starts
with an empty broker.

## Files

- `src/main/java/com/example/demo/OrderController.java` holds the routes and publishes events.
- `src/main/java/com/example/demo/OrderListener.java` consumes them.
- `src/main/java/com/example/demo/KafkaTopics.java` creates the `orders` topic.
- `src/main/resources/application.properties` configures the producer and consumer.
- `src/test/java/com/example/demo/OrderFlowTest.java` holds the tests.
