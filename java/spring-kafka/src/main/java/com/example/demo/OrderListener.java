package com.example.demo;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class OrderListener {

    private final OrderStore store;

    public OrderListener(OrderStore store) {
        this.store = store;
    }

    @KafkaListener(topics = KafkaTopics.ORDERS)
    public void onOrderPlaced(OrderPlaced order) {
        store.add(order);
    }
}
