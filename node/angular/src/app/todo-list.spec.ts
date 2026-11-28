import { TestBed } from '@angular/core/testing';

import { TodoList } from './todo-list';

describe('TodoList', () => {
  it('shows every todo and marks the finished ones', async () => {
    const fixture = TestBed.createComponent(TodoList);

    fixture.componentRef.setInput('initial', [
      { id: 1, title: 'Done thing', done: true },
      { id: 2, title: 'Open thing', done: false },
    ]);
    await fixture.whenStable();

    const items = (fixture.nativeElement as HTMLElement).querySelectorAll('li');

    expect(items).toHaveLength(2);
    expect(items[0].classList.contains('done')).toBe(true);
    expect(items[1].classList.contains('done')).toBe(false);
  });
});
