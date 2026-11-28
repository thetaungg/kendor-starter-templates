<script setup lang="ts">
import TodoList from './components/TodoList.vue'

const initial = [
  { id: 1, title: 'Read the README', done: true },
  { id: 2, title: 'Add a feature', done: false },
]
</script>

<template>
  <main>
    <h1>Todos</h1>
    <TodoList :initial="initial" />
  </main>
</template>
