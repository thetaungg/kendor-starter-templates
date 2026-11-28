package com.example.demo;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Duration;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

// Its own consumer group, so the app running in the dev terminal doesn't take the test's messages.
@SpringBootTest(properties = "spring.kafka.consumer.group-id=orders-test-${random.uuid}")
@AutoConfigureMockMvc
class OrderFlowTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private OrderStore store;

    @Autowired
    private ObjectMapper json;

    @Test
    void acceptsAnOrderAndReturnsItsId() throws Exception {
        mvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"item\":\"keyboard\",\"quantity\":2}"))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.item").value("keyboard"));
    }

    @Test
    void processesThePublishedOrder() throws Exception {
        String body = mvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"item\":\"monitor\",\"quantity\":1}"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        JsonNode placed = json.readTree(body);
        String id = placed.get("id").asText();

        await().atMost(Duration.ofSeconds(20)).untilAsserted(() ->
                assertThat(store.all()).anyMatch(order -> order.id().equals(id)));

        mvc.perform(get("/api/orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == '" + id + "')].item").value("monitor"));
    }
}
