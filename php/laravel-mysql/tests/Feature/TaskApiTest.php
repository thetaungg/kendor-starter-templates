<?php

namespace Tests\Feature;

use App\Models\Task;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

// Each test runs in a transaction that is rolled back, so the rows you work with stay.
class TaskApiTest extends TestCase
{
    use DatabaseTransactions;

    public function test_lists_the_seeded_tasks(): void
    {
        $this->getJson('/api/tasks')
            ->assertOk()
            ->assertJsonFragment(['title' => 'Read the brief', 'done' => true]);
    }

    public function test_creates_a_task(): void
    {
        $this->postJson('/api/tasks', ['title' => 'Ship it'])
            ->assertCreated()
            ->assertJsonFragment(['title' => 'Ship it']);

        $this->assertDatabaseHas('tasks', ['title' => 'Ship it']);
    }

    public function test_rejects_a_task_without_a_title(): void
    {
        $this->postJson('/api/tasks', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('title');
    }

    public function test_marks_a_task_done(): void
    {
        $task = Task::create(['title' => 'Review the PR']);

        $this->patchJson("/api/tasks/{$task->id}", ['done' => true])
            ->assertOk()
            ->assertJsonFragment(['done' => true]);
    }

    public function test_deletes_a_task(): void
    {
        $task = Task::create(['title' => 'Delete me']);

        $this->deleteJson("/api/tasks/{$task->id}")->assertNoContent();
        $this->assertDatabaseMissing('tasks', ['id' => $task->id]);
    }

    public function test_runs_on_mysql(): void
    {
        $this->assertSame('mysql', Task::query()->getConnection()->getDriverName());
    }
}
