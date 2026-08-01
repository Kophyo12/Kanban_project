/**
 * Kanban board client: load, create, edit, delete, and drag-and-drop move.
 */

const API = "/tasks";

const statusLabels = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

const modal = document.getElementById("task-modal");
const form = document.getElementById("task-form");
const modalTitle = document.getElementById("modal-title");
const taskIdInput = document.getElementById("task-id");
const titleInput = document.getElementById("task-title");
const descriptionInput = document.getElementById("task-description");
const statusSelect = document.getElementById("task-status");
const formError = document.getElementById("form-error");
const addTaskBtn = document.getElementById("add-task-btn");
const cancelBtn = document.getElementById("cancel-btn");

let tasks = [];
let draggedTaskId = null;

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const text = await response.text();
  if (text) {
    data = JSON.parse(text);
  }

  if (!response.ok) {
    const detail = data?.detail;
    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : "Request failed";
    throw new Error(message);
  }

  return data;
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = !message;
}

function openCreateModal() {
  form.reset();
  taskIdInput.value = "";
  statusSelect.value = "todo";
  modalTitle.textContent = "Add task";
  showError("");
  modal.showModal();
  titleInput.focus();
}

function openEditModal(task) {
  taskIdInput.value = String(task.id);
  titleInput.value = task.title;
  descriptionInput.value = task.description || "";
  statusSelect.value = task.status;
  modalTitle.textContent = "Edit task";
  showError("");
  modal.showModal();
  titleInput.focus();
}

function closeModal() {
  modal.close();
}

function updateCounts() {
  for (const status of Object.keys(statusLabels)) {
    const count = tasks.filter((task) => task.status === status).length;
    const el = document.querySelector(`[data-count-for="${status}"]`);
    if (el) {
      el.textContent = String(count);
    }
  }
}

function createCardElement(task) {
  const card = document.createElement("article");
  card.className = "card";
  card.draggable = true;
  card.dataset.taskId = String(task.id);

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = task.title;

  const description = document.createElement("p");
  description.className = "card-description";
  description.textContent = task.description || "";

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "btn btn-sm btn-edit";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    openEditModal(task);
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn btn-sm btn-delete";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", async (event) => {
    event.stopPropagation();
    if (!confirm(`Delete "${task.title}"?`)) {
      return;
    }
    try {
      await api(`${API}/${task.id}`, { method: "DELETE" });
      tasks = tasks.filter((item) => item.id !== task.id);
      renderBoard();
    } catch (error) {
      alert(error.message);
    }
  });

  actions.append(editBtn, deleteBtn);
  card.append(title, description, actions);

  card.addEventListener("dragstart", (event) => {
    draggedTaskId = task.id;
    card.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(task.id));
  });

  card.addEventListener("dragend", () => {
    draggedTaskId = null;
    card.classList.remove("dragging");
    document
      .querySelectorAll(".column-body.drag-over")
      .forEach((zone) => zone.classList.remove("drag-over"));
  });

  return card;
}

function renderBoard() {
  for (const status of Object.keys(statusLabels)) {
    const zone = document.querySelector(`[data-drop-zone="${status}"]`);
    if (!zone) {
      continue;
    }
    zone.replaceChildren();

    const columnTasks = tasks.filter((task) => task.status === status);
    if (columnTasks.length === 0) {
      const hint = document.createElement("p");
      hint.className = "empty-hint";
      hint.textContent = "Drop tasks here";
      zone.append(hint);
    } else {
      for (const task of columnTasks) {
        zone.append(createCardElement(task));
      }
    }
  }
  updateCounts();
}

async function loadTasks() {
  tasks = await api(API);
  renderBoard();
}

async function saveTask(event) {
  event.preventDefault();
  showError("");

  const payload = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    status: statusSelect.value,
  };

  if (!payload.title) {
    showError("Title is required.");
    return;
  }

  try {
    const id = taskIdInput.value;
    if (id) {
      const updated = await api(`${API}/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      tasks = tasks.map((task) => (task.id === updated.id ? updated : task));
    } else {
      const created = await api(API, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      tasks = [...tasks, created];
    }
    closeModal();
    renderBoard();
  } catch (error) {
    showError(error.message);
  }
}

async function moveTask(taskId, newStatus) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task || task.status === newStatus) {
    return;
  }

  const previousStatus = task.status;
  task.status = newStatus;
  renderBoard();

  try {
    const updated = await api(`${API}/${taskId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: newStatus }),
    });
    tasks = tasks.map((item) => (item.id === updated.id ? updated : item));
    renderBoard();
  } catch (error) {
    task.status = previousStatus;
    renderBoard();
    alert(error.message);
  }
}

function setupDragAndDrop() {
  document.querySelectorAll("[data-drop-zone]").forEach((zone) => {
    zone.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      zone.classList.add("drag-over");
    });

    zone.addEventListener("dragleave", () => {
      zone.classList.remove("drag-over");
    });

    zone.addEventListener("drop", async (event) => {
      event.preventDefault();
      zone.classList.remove("drag-over");
      const rawId = event.dataTransfer.getData("text/plain") || draggedTaskId;
      const taskId = Number(rawId);
      const newStatus = zone.dataset.dropZone;
      if (!Number.isFinite(taskId) || !newStatus) {
        return;
      }
      await moveTask(taskId, newStatus);
    });
  });
}

addTaskBtn.addEventListener("click", openCreateModal);
cancelBtn.addEventListener("click", closeModal);
form.addEventListener("submit", saveTask);

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

setupDragAndDrop();
loadTasks().catch((error) => {
  alert(`Failed to load tasks: ${error.message}`);
});
