package com.example.demo;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class OrderController {

    public record NewOrder(String item, int quantity) {
    }

    private final KafkaTemplate<String, OrderPlaced> kafka;
    private final OrderStore store;

    public OrderController(KafkaTemplate<String, OrderPlaced> kafka, OrderStore store) {
        this.kafka = kafka;
        this.store = store;
    }

    @GetMapping("/")
    public String home() {
        return "<h1>Spring Boot + Kafka</h1><p>POST /api/orders publishes an order; GET /api/orders lists the processed ones.</p>";
    }

    @PostMapping("/api/orders")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public OrderPlaced place(@RequestBody NewOrder request) {
        OrderPlaced order = new OrderPlaced(UUID.randomUUID().toString(), request.item(), request.quantity());

        kafka.send(KafkaTopics.ORDERS, order.id(), order);

        return order;
    }

    @GetMapping("/api/orders")
    public List<OrderPlaced> processed() {
        return store.all();
    }
}
