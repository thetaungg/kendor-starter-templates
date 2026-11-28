from django.urls import path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("api/todos", views.api_todos, name="api_todos"),
]
