# Laravel + MySQL (PHP)

A Laravel 11 app on a real MySQL 8.4 database, plus Vite for the frontend assets. MySQL runs inside the
sandbox. The app and Vite start by themselves, and the preview shows the Laravel app.

## Run it

Two terminal tabs are running:

- `app` runs `php artisan serve`, the Laravel app in the preview.
- `vite` builds CSS and JavaScript from `resources/`.

MySQL runs in the `Database` tab. Try `/api/tasks` in the preview.

Useful commands, in a new terminal (**+**):

```bash
php artisan route:list          # list the routes
php artisan make:migration X    # create a migration
php artisan migrate             # apply database migrations
mysql                           # open the database; you're logged in already
```

## The database

- Kendor sets `DB_CONNECTION`, `DB_HOST`, `DB_DATABASE` and the rest, and they win over `.env`.
- The install runs the migrations and `database/seeders/DatabaseSeeder.php` once.
- Your rows stay while you work: the tests roll back what they write. Every grade starts with an empty
  database and runs the install again.

## Test it

```bash
php artisan test
```

Or click **Run tests** in the Tests view. That runs the same tests used for grading.

## Files

- `routes/api.php` holds the tasks API, the place to start.
- `app/Models/Task.php` is the model.
- `database/migrations/` defines the tables.
- `tests/Feature/TaskApiTest.php` holds the API tests.
