import { describe, expect, it } from 'vitest'

import { addTodo } from '../src/lib/todos'

describe('addTodo', () => {
  it('adds a todo with the next id', () => {
    const todos = addTodo([{ id: 4, title: 'Old', done: true }], '  New  ')

    expect(todos[1]).toEqual({ id: 5, title: 'New', done: false })
  })

  it('refuses an empty title', () => {
    expect(() => addTodo([], '   ')).toThrow('A todo needs a title')
  })
})
