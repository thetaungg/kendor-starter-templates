<script setup lang="ts">
import { ref } from 'vue'

import { addTodo, type Todo } from '../lib/todos'

const props = defineProps<{ initial: Todo[] }>()

const todos = ref<Todo[]>(props.initial)
const title = ref('')
const error = ref<string | null>(null)

function add() {
  try {
    todos.value = addTodo(todos.value, title.value)
    title.value = ''
    error.value = null
  } catch (err) {
    error.value = (err as Error).message
  }
}
</script>

<template>
  <section>
    <ul>
      <li v-for="todo in todos" :key="todo.id" :class="{ done: todo.done }">{{ todo.title }}</li>
    </ul>

    <form @submit.prevent="add">
      <input v-model="title" aria-label="New todo" required />
      <button type="submit">Add</button>
    </form>

    <p v-if="error" role="alert">{{ error }}</p>
  </section>
</template>
