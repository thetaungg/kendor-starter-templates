import pytest

from todos.models import Todo


@pytest.mark.django_db
def test_lists_todos_as_json(client):
    Todo.objects.create(title="Write tests", done=True)

    response = client.get("/api/todos")

    assert response.status_code == 200
    assert response.json()[-1]["title"] == "Write tests"


@pytest.mark.django_db
def test_adds_a_todo_from_the_form(client):
    response = client.post("/", {"title": "  Ship it  "})

    assert response.status_code == 302
    assert Todo.objects.filter(title="Ship it").exists()


@pytest.mark.django_db
def test_refuses_an_empty_title(client):
    before = Todo.objects.count()

    response = client.post("/", {"title": "   "})

    assert response.status_code == 200
    assert b"A todo needs a title" in response.content
    assert Todo.objects.count() == before
