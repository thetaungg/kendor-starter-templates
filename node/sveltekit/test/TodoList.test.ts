import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import TodoList from '../src/lib/TodoList.svelte';

describe('TodoList', () => {
	it('shows every todo and adds a new one', async () => {
		render(TodoList, { initial: [{ id: 1, title: 'Done thing', done: true }] });

		expect(screen.getByText('Done thing').classList.contains('done')).toBe(true);

		await fireEvent.input(screen.getByLabelText('New todo'), { target: { value: 'Next thing' } });
		await fireEvent.submit(screen.getByRole('button').closest('form')!);

		expect(screen.getByText('Next thing')).toBeTruthy();
	});
});
