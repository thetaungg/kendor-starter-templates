# Django app on PostgreSQL

A Django app with a page, a form and a JSON endpoint, on the PostgreSQL that runs inside this sandbox.
It starts by itself and reloads when you save.

## Run it

Django is already running in the `app` terminal tab. Edit a file and refresh the preview.
If it gets stuck, restart it: click the `app` tab, press Ctrl+C, then press ↑ and Enter.

## Files

- `todos/views.py` handles the page and `/api/todos`, the place to start.
- `todos/models.py` is the `Todo` model; after changing it, run `python manage.py makemigrations` and
  `python manage.py migrate` in a new terminal.
- `todos/templates/todos/index.html` is the page.
- `config/settings.py` holds the settings, including the database connection.
- `tests/` holds the tests, which run from the Tests tab (`pytest` in a terminal does the same).
- `requirements.txt` lists the packages. To add one, add it there and run
  `pip install --user -r requirements.txt`.
