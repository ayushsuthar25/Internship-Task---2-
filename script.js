"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  navLinks.classList.toggle("is-open", !isOpen);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navLinks.classList.remove("is-open");
  }
});

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const formFields = [
  {
    input: document.querySelector("#full-name"),
    error: document.querySelector("#name-error"),
    validate: (value) => value.length > 0 ? "" : "Please enter your full name."
  },
  {
    input: document.querySelector("#email"),
    error: document.querySelector("#email-error"),
    validate: (value) => {
      if (!value) return "Please enter your email address.";
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
        ? ""
        : "Enter a valid email address, such as you@example.com.";
    }
  },
  {
    input: document.querySelector("#phone"),
    error: document.querySelector("#phone-error"),
    validate: (value) => {
      if (!value) return "Please enter your phone number.";
      const digits = value.replace(/\D/g, "");
      return /^[+]?[0-9\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15
        ? ""
        : "Enter a valid phone number with 7 to 15 digits.";
    }
  },
  {
    input: document.querySelector("#subject"),
    error: document.querySelector("#subject-error"),
    validate: (value) => value.length > 0 ? "" : "Please enter a subject."
  },
  {
    input: document.querySelector("#message"),
    error: document.querySelector("#message-error"),
    validate: (value) => value.length > 0 ? "" : "Please write a message."
  }
];

function validateField(field) {
  const message = field.validate(field.input.value.trim());
  field.error.textContent = message;
  field.input.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

formFields.forEach((field) => {
  field.input.addEventListener("input", () => {
    if (field.error.textContent) validateField(field);
    formStatus.textContent = "";
    formStatus.className = "form-status";
  });

  field.input.addEventListener("blur", () => {
    if (field.input.value.trim()) validateField(field);
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  let firstInvalidField = null;
  formFields.forEach((field) => {
    if (!validateField(field) && !firstInvalidField) firstInvalidField = field;
  });

  if (firstInvalidField) {
    formStatus.textContent = "Please check the highlighted fields and try again.";
    formStatus.className = "form-status is-error";
    firstInvalidField.input.focus();
    return;
  }

  contactForm.reset();
  formFields.forEach((field) => {
    field.error.textContent = "";
    field.input.removeAttribute("aria-invalid");
  });
  formStatus.textContent = "Thanks for reaching out! Your message passed validation. This demo doesn’t send it to a server.";
  formStatus.className = "form-status is-success";
});

contactForm.addEventListener("reset", () => {
  formFields.forEach((field) => {
    field.error.textContent = "";
    field.input.removeAttribute("aria-invalid");
  });
  formStatus.textContent = "";
  formStatus.className = "form-status";
});

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector("#task-count");
const completedCount = document.querySelector("#completed-count");
const emptyState = document.querySelector("#empty-state");
const taskFeedback = document.querySelector("#task-feedback");
const storageKey = "daylight-tasks";
let tasks = [];
let storageAvailable = true;

// Load only well-formed task records so stale or edited browser data cannot break rendering.
function loadTasks() {
  let savedTasks;
  try {
    savedTasks = window.localStorage.getItem(storageKey);
  } catch (error) {
    storageAvailable = false;
    showStorageError("Your browser couldn’t access saved tasks. They will be available until this tab is closed.");
    return [];
  }

  if (!savedTasks) return [];

  try {
    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks)) throw new TypeError("Saved task data must be a list.");

    return parsedTasks.filter((task) =>
      task &&
      typeof task.id === "string" &&
      typeof task.text === "string" &&
      task.text.trim().length > 0 &&
      typeof task.completed === "boolean"
    );
  } catch (error) {
    taskFeedback.textContent = "Saved task data couldn’t be read, so your list has been started fresh.";
    taskFeedback.className = "task-feedback is-error";
    return [];
  }
}

function showStorageError(message) {
  taskFeedback.textContent = message;
  taskFeedback.className = "task-feedback is-error";
}

function saveTasks() {
  if (!storageAvailable) return;

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch (error) {
    storageAvailable = false;
    showStorageError("Your browser couldn’t save changes. Keep this tab open to retain your list.");
  }
}

function renderTasks() {
  taskList.replaceChildren();

  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " is-completed" : ""}`;
    item.dataset.taskId = task.id;

    const checkbox = document.createElement("input");
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as completed`);

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-task";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", `Delete "${task.text}"`);
    deleteButton.textContent = "×";

    item.append(checkbox, text, deleteButton);
    taskList.append(item);
  });

  const completed = tasks.filter((task) => task.completed).length;
  taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;
  completedCount.textContent = `${completed} completed`;
  emptyState.hidden = tasks.length > 0;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (!text) {
    taskFeedback.textContent = "Add a task description before submitting.";
    taskFeedback.className = "task-feedback is-error";
    taskInput.focus();
    return;
  }

  tasks.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    text,
    completed: false
  });
  taskInput.value = "";
  taskFeedback.textContent = "";
  taskFeedback.className = "task-feedback";
  saveTasks();
  renderTasks();
  taskInput.focus();
});

taskList.addEventListener("change", (event) => {
  if (!event.target.matches(".task-checkbox")) return;

  const item = event.target.closest(".task-item");
  const task = tasks.find((entry) => entry.id === item.dataset.taskId);
  if (!task) return;

  task.completed = event.target.checked;
  saveTasks();
  renderTasks();
});

taskList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-task");
  if (!deleteButton) return;

  const item = deleteButton.closest(".task-item");
  tasks = tasks.filter((task) => task.id !== item.dataset.taskId);
  saveTasks();
  renderTasks();
});

taskInput.addEventListener("input", () => {
  if (taskInput.value.trim()) {
    taskFeedback.textContent = "";
    taskFeedback.className = "task-feedback";
  }
});

tasks = loadTasks();
renderTasks();
