"""FastAPI application entry point for the Simple Kanban Board."""

from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.routers import tasks

BASE_DIR = Path(__file__).resolve().parent.parent

app = FastAPI(title="Simple Kanban Board")

app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))

app.include_router(tasks.router)


@app.get("/", response_class=HTMLResponse)
def board_page(request: Request) -> HTMLResponse:
    """Serve the Kanban board UI."""
    return templates.TemplateResponse(request, "index.html")
