package com.example.demo

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

data class Greeting(val message: String)

@RestController
class HelloController {
    @GetMapping("/")
    fun home() = "Spring Boot (Kotlin) is running. Try /api/hello?name=Ada"

    @GetMapping("/api/hello")
    fun hello(@RequestParam(defaultValue = "world") name: String) = Greeting("Hello, $name!")
}
