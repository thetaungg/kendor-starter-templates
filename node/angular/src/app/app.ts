import { Component } from '@angular/core';

import { TodoList } from './todo-list';

@Component({
  selector: 'app-root',
  imports: [TodoList],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly initial = [
    { id: 1, title: 'Read the README', done: true },
    { id: 2, title: 'Add a feature', done: false },
  ];
}
