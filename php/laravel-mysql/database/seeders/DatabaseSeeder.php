<?php

namespace Database\Seeders;

use App\Models\Task;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        Task::firstOrCreate(['title' => 'Read the brief'], ['done' => true]);
        Task::firstOrCreate(['title' => 'Write the first endpoint']);
    }
}
