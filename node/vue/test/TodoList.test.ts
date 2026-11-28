import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import TodoList from '../src/components/TodoList.vue'

describe('TodoList', () => {
  it('shows every todo and adds a new one', async () => {
    const wrapper = mount(TodoList, {
      props: { initial: [{ id: 1, title: 'Done thing', done: true }] },
    })

    expect(wrapper.get('li').classes()).toContain('done')

    await wrapper.get('input').setValue('Next thing')
    await wrapper.get('form').trigger('submit')

    expect(wrapper.findAll('li').map((li) => li.text())).toEqual(['Done thing', 'Next thing'])
  })
})
