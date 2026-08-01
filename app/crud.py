"""Database operations for Task records."""

from sqlalchemy.orm import Session

from app.models import Task, TaskStatus
from app.schemas import TaskCreate, TaskUpdate


def get_tasks(db: Session) -> list[Task]:
    """Return all tasks ordered by creation time."""
    return db.query(Task).order_by(Task.created_at.asc()).all()


def get_task(db: Session, task_id: int) -> Task | None:
    """Return a single task by primary key, or None if missing."""
    return db.query(Task).filter(Task.id == task_id).first()


def create_task(db: Session, task_in: TaskCreate) -> Task:
    """Insert a new task and return the persisted instance."""
    task = Task(
        title=task_in.title,
        description=task_in.description,
        status=task_in.status,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_task(db: Session, task: Task, task_in: TaskUpdate) -> Task:
    """Apply a full update to an existing task."""
    task.title = task_in.title
    task.description = task_in.description
    task.status = task_in.status
    db.commit()
    db.refresh(task)
    return task


def update_task_status(db: Session, task: Task, status: TaskStatus) -> Task:
    """Update only the status of an existing task."""
    task.status = status
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task: Task) -> None:
    """Delete an existing task."""
    db.delete(task)
    db.commit()
