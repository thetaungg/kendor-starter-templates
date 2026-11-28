package com.example.demo;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

/** The orders the listener has processed, in memory. */
@Component
public class OrderStore {

    private final List<OrderPlaced> processed = new ArrayList<>();

    public synchronized void add(OrderPlaced order) {
        processed.add(order);
    }

    public synchronized List<OrderPlaced> all() {
        return List.copyOf(processed);
    }
}
