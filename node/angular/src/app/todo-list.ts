import { Component, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { addTodo, type Todo } from './todos';

@Component({
  selector: 'app-todo-list',
  imports: [FormsModule],
  template: `
    <ul>
      @for (todo of todos(); track todo.id) {
        <li [class.done]="todo.done">{{ todo.title }}</li>
      }
    </ul>

    <form (ngSubmit)="add()">
      <input name="title" aria-label="New todo" [(ngModel)]="title" required />
      <button type="submit">Add</button>
    </form>

    @if (error()) {
      <p role="alert">{{ error() }}</p>
    }
  `,
})
export class TodoList {
  readonly initial = input<Todo[]>([]);

  protected readonly todos = signal<Todo[]>([]);
  protected readonly error = signal<string | null>(null);
  protected title = '';

  ngOnInit() {
    this.todos.set(this.initial());
  }

  add() {
    try {
      this.todos.set(addTodo(this.todos(), this.title));
      this.title = '';
      this.error.set(null);
    } catch (err) {
      this.error.set((err as Error).message);
    }
  }
}
