"""Run by the install: creates the articles index and adds five articles."""

from search import INDEX, add_articles, create_index

create_index()
add_articles()
print(f"Seeded the {INDEX} index")
