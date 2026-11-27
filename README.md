# Biblioteca

A dark-mode, editorial learning library for structured technical courses, interactive diagrams, class/interface hierarchy flowcharts, and self-assessment quizzes.

## Branching Strategy

Each learning track is developed on its own branch (for example `Java-revevison`) with isolated course folders under `courses/<course-slug>/`, keeping future merges into `main` clean and conflict-free.

## Viewing Locally or on GitHub Pages

- **Zero build step required:** Open `index.html` directly in a browser, or run any static server (e.g., `python -m http.server 8080` or `npx serve .`).
- **GitHub Pages:** Enable Pages in repository Settings pointing to the desired branch (`main` or `Java-revevison`, root `/`).
