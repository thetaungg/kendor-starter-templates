<?php

use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/tasks', function () {
    return Task::orderBy('id')->get();
});

Route::post('/tasks', function (Request $request) {
    $validated = $request->validate([
        'title' => 'required|string|max:255',
    ]);

    return response()->json(Task::create($validated), 201);
});

Route::patch('/tasks/{task}', function (Request $request, Task $task) {
    $validated = $request->validate([
        'title' => 'sometimes|string|max:255',
        'done' => 'sometimes|boolean',
    ]);

    $task->update($validated);

    return $task;
});

Route::delete('/tasks/{task}', function (Task $task) {
    $task->delete();

    return response()->noContent();
});
