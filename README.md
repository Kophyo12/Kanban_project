# Kanban Board Project

## Project Name
Simple Kanban Board

---

# Getting Started

## Prerequisites

- Python 3.11+
- Docker (for PostgreSQL) **or** a local PostgreSQL instance
- Git

## Setup

1. **Start PostgreSQL** (recommended via Docker):

```bash
docker compose up -d
```

This starts Postgres 16 on port `5432` with user/password/db `kanban`.

2. **Create a virtual environment and install dependencies:**

```bash
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
```

3. **Configure environment:**

```bash
# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Default connection string:

```
DATABASE_URL=postgresql+psycopg2://kanban:kanban@localhost:5432/kanban
```

If you use a different Postgres host, port, or credentials, update `.env` accordingly.

4. **Run database migrations:**

```bash
alembic upgrade head
```

5. **Start the app:**

```bash
uvicorn app.main:app --reload
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000).

API docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

---

# Business Requirements

Build a simple Kanban application for personal task management.

Users should be able to:

- Create tasks
- Edit tasks
- Delete tasks
- Move tasks between columns
- Save data in a database

The application contains three columns:

- To Do
- In Progress
- Done

No authentication is required.

---

# UI / Color Design

Style:

- Modern
- Clean
- Minimal

Primary Color

- #4F46E5

Background

- #F8FAFC

Card

- White (#FFFFFF)

Text

- #1F2937

Accent

- #10B981

Border Radius

- 10px

Shadow

- Soft shadow

Responsive

- Desktop first
- Mobile friendly

---

# Technical Requirements

Backend

- FastAPI

Database

- PostgreSQL

ORM

- SQLAlchemy

Validation

- Pydantic

Frontend

- HTML
- CSS
- JavaScript

API Style

- REST API

Version Control

- Git

---

# Database

Task

- id
- title
- description
- status
- created_at

Status values

- todo
- in_progress
- done

---

# API

GET /tasks

POST /tasks

PUT /tasks/{id}

DELETE /tasks/{id}

PATCH /tasks/{id}/status

---

# Coding Standards

General

- Use meaningful variable names.
- Write small functions.
- Keep files organized.
- Avoid duplicated code.

Python

- Follow PEP 8.
- Use type hints.
- Add docstrings for functions.

Database

- Use SQLAlchemy models.
- Use Alembic for migrations.

Git

- Small commits.
- Clear commit messages.

Example

feat: create task API

fix: update task status

refactor: clean router structure

---

# Folder Structure

```
project/
    app/
        main.py
        config.py
        database.py
        models.py
        schemas.py
        crud.py
        routers/
            tasks.py
    static/
        css/
            style.css
        js/
            board.js
    templates/
        index.html
    alembic/
        versions/
    alembic.ini
    docker-compose.yml
    requirements.txt
    .env.example
    README.md
```

---

# Development Strategy

Step 1 — Create FastAPI project.

Step 2 — Connect PostgreSQL.

Step 3 — Create Task model.

Step 4 — Build CRUD APIs.

Step 5 — Build HTML interface.

Step 6 — Connect frontend to backend.

Step 7 — Improve UI.

Step 8 — Test everything.

---

# Success Criteria

The project is complete when users can:

- Create tasks
- Edit tasks
- Delete tasks
- Move tasks between columns
- Refresh the page without losing data
- Use the application without errors
