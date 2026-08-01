"""Pydantic schemas for task request and response payloads."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models import TaskStatus


class TaskCreate(BaseModel):
    """Payload for creating a new task."""

    title: str = Field(..., min_length=1, max_length=255)
    description: str = ""
    status: TaskStatus = TaskStatus.TODO


class TaskUpdate(BaseModel):
    """Payload for fully updating an existing task."""

    title: str = Field(..., min_length=1, max_length=255)
    description: str = ""
    status: TaskStatus


class TaskStatusUpdate(BaseModel):
    """Payload for moving a task between columns."""

    status: TaskStatus


class TaskOut(BaseModel):
    """Task representation returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    status: TaskStatus
    created_at: datetime
