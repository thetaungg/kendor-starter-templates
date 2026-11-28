from django.db import migrations


def add_starter_todos(apps, schema_editor):
    Todo = apps.get_model("todos", "Todo")

    Todo.objects.create(title="Read the README", done=True)
    Todo.objects.create(title="Add a feature", done=False)


class Migration(migrations.Migration):
    dependencies = [("todos", "0001_initial")]

    operations = [migrations.RunPython(add_starter_todos, migrations.RunPython.noop)]
