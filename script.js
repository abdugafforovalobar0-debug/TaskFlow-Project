
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priority = document.getElementById("priority");
const taskList = document.getElementById("taskList");
const search = document.getElementById("search");
const empty = document.getElementById("empty");

let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];
let currentFilter = "all";

document.getElementById("today").textContent =
  new Date().toLocaleDateString("uz-UZ", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

document.getElementById("openForm").addEventListener("click", () => {
  taskForm.classList.toggle("hidden");
  taskInput.focus();
});

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = taskInput.value.trim();

  if (!title) return;

  tasks.push({
    id: Date.now(),
    title,
    priority: priority.value,
    completed: false,
    important: false,
    createdAt: new Date().toLocaleDateString("uz-UZ")
  });

  saveTasks();
  taskForm.reset();
  taskForm.classList.add("hidden");
});

function saveTasks() {
  localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
  renderTasks();
}

function renderTasks() {
  const query = search.value.toLowerCase();

  const filtered = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(query);

    const matchesFilter =
      currentFilter === "all" ||
      (currentFilter === "active" && !task.completed) ||
      (currentFilter === "completed" && task.completed) ||
      (currentFilter === "important" && task.important);

    return matchesSearch && matchesFilter;
  });

  taskList.innerHTML = "";

  filtered.forEach(task => {
    const item = document.createElement("div");

    item.className = `task-item ${task.completed ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task completed");

    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
    });

    const content = document.createElement("div");
    content.className = "task-content";

    const title = document.createElement("h3");
    title.textContent = task.title;

    const date = document.createElement("small");
    date.textContent = "Created: " + task.createdAt;

    content.append(title, date);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    if (task.priority === "high") {
      const badge = document.createElement("span");
      badge.className = "priority";
      badge.textContent = "HIGH";
      actions.appendChild(badge);
    }

    const importantBtn = document.createElement("button");
    importantBtn.textContent = task.important ? "★" : "☆";
    importantBtn.title = "Important";

    importantBtn.addEventListener("click", () => {
      task.important = !task.important;
      saveTasks();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "✕";
    deleteBtn.title = "Delete task";

    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter(t => t.id !== task.id);
      saveTasks();
    });

    actions.append(importantBtn, deleteBtn);
    item.append(checkbox, content, actions);
    taskList.appendChild(item);
  });

  empty.style.display = filtered.length ? "none" : "block";

  const completed = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const pending = total - completed;
  const percent = total ? Math.round(completed / total * 100) : 0;

  document.getElementById("total").textContent = total;
  document.getElementById("done").textContent = completed;
  document.getElementById("pending").textContent = pending;
  document.getElementById("progress").textContent = percent + "%";
  document.getElementById("progressFill").style.width = percent + "%";
}

document.querySelectorAll(".nav").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".nav.active")?.classList.remove("active");
    button.classList.add("active");

    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

search.addEventListener("input", renderTasks);

renderTasks();
