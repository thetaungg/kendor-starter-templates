from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.views.decorators.http import require_GET, require_http_methods

from .models import Todo


@require_http_methods(["GET", "POST"])
def index(request):
    error = None

    if request.method == "POST":
        title = request.POST.get("title", "").strip()

        if title:
            Todo.objects.create(title=title)
            return redirect("index")

        error = "A todo needs a title"

    return render(request, "todos/index.html", {"todos": Todo.objects.all(), "error": error})


@require_GET
def api_todos(request):
    todos = [{"id": t.id, "title": t.title, "done": t.done} for t in Todo.objects.all()]

    return JsonResponse(todos, safe=False)
