/* StudyFlow - Vanilla JavaScript (Phase 3) */

const STORAGE_KEY = "studyflow_tasks";
const INIT_KEY = "studyflow_initialized";

const SAMPLE_TASKS = [
  {
    id: 1,
    title: "Example: Complete SE2011 Wireframes",
    subject: "Web Technologies",
    dueDate: "2026-12-18",
    priority: "High",
    completed: false
  },
  {
    id: 2,
    title: "Example: Read HTML5 Semantic Guide",
    subject: "Web Technologies",
    dueDate: "2026-12-14",
    priority: "Low",
    completed: true
  },
  {
    id: 3,
    title: "Example: Normalize ER Diagram",
    subject: "Database Systems",
    dueDate: "2026-12-20",
    priority: "Medium",
    completed: false
  },
  {
    id: 4,
    title: "Example: Binary Search Lab Sheet",
    subject: "Algorithms",
    dueDate: "2026-12-22",
    priority: "Medium",
    completed: false
  }
];

/* 1. LocalStorage Helpers */
function loadTasks() {
  if (!localStorage.getItem(INIT_KEY)) {
    localStorage.setItem(INIT_KEY, "true");
    saveTasks(SAMPLE_TASKS);
    return SAMPLE_TASKS.slice();
  }

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

/* 2. Mobile Navigation */
function initMobileNav() {
  const toggleBtn = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".main-nav");
  if (!toggleBtn || !mainNav) {
    return;
  }

  toggleBtn.addEventListener("click", function () {
    const isOpen = mainNav.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

/* 3. Home Dashboard (index.html) */
function renderDashboard() {
  const totalEl = document.getElementById("total-tasks");
  const completedEl = document.getElementById("completed-tasks");
  const pendingEl = document.getElementById("pending-tasks");
  const percentEl = document.getElementById("progress-percent");
  const fillEl = document.getElementById("progress-fill");
  const trackEl = document.querySelector(".progress-track");
  const deadlinesList = document.getElementById("upcoming-deadlines");

  if (!totalEl || !deadlinesList) {
    return;
  }

  const tasks = loadTasks();
  const total = tasks.length;
  const completed = tasks.filter(function (t) { return t.completed; }).length;
  const pending = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  totalEl.textContent = String(total);
  completedEl.textContent = String(completed);
  pendingEl.textContent = String(pending);
  percentEl.textContent = percent + "%";
  fillEl.style.width = percent + "%";
  if (trackEl) {
    trackEl.setAttribute("aria-valuenow", String(percent));
  }

  deadlinesList.textContent = "";
  const today = getTodayDateString();
  const upcoming = tasks
    .filter(function (t) { return !t.completed; })
    .sort(function (a, b) { return a.dueDate.localeCompare(b.dueDate); });

  if (upcoming.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "empty-message";
    emptyLi.textContent = "No upcoming pending deadlines.";
    deadlinesList.appendChild(emptyLi);
    return;
  }

  upcoming.forEach(function (task) {
    const li = document.createElement("li");
    li.className = "deadline-item";

    const leftDiv = document.createElement("div");
    const titleStrong = document.createElement("strong");
    titleStrong.textContent = task.title + " ";

    const subjectBadge = document.createElement("span");
    subjectBadge.className = "badge";
    subjectBadge.textContent = task.subject;

    leftDiv.appendChild(titleStrong);
    leftDiv.appendChild(subjectBadge);

    if (task.dueDate < today) {
      const overdueBadge = document.createElement("span");
      overdueBadge.className = "overdue-badge";
      overdueBadge.textContent = "Overdue";
      leftDiv.appendChild(overdueBadge);
    } else {
      const todayMs = new Date(today + "T00:00:00").getTime();
      const dueMs = new Date(task.dueDate + "T00:00:00").getTime();
      const diffDays = Math.round((dueMs - todayMs) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays <= 3) {
        const dueSoonBadge = document.createElement("span");
        dueSoonBadge.className = "due-soon-badge";
        dueSoonBadge.textContent = "Due Soon";
        leftDiv.appendChild(dueSoonBadge);
      }
    }

    const dateSpan = document.createElement("span");
    dateSpan.className = "due-date";
    dateSpan.textContent = "Due: " + task.dueDate;

    li.appendChild(leftDiv);
    li.appendChild(dateSpan);
    deadlinesList.appendChild(li);
  });
}

/* 4. My Tasks Page (tasks.html) */
function initTasksPage() {
  const form = document.getElementById("task-form");
  const taskListEl = document.getElementById("task-list");
  if (!form || !taskListEl) {
    return;
  }

  const titleInput = document.getElementById("task-title");
  const subjectSelect = document.getElementById("task-subject");
  const dateInput = document.getElementById("task-date");
  const prioritySelect = document.getElementById("task-priority");

  const titleError = document.getElementById("title-error");
  const subjectError = document.getElementById("subject-error");
  const dateError = document.getElementById("date-error");
  const formFeedback = document.getElementById("form-feedback");

  const searchInput = document.getElementById("search-tasks");
  const filterSubject = document.getElementById("filter-subject");
  const filterStatus = document.getElementById("filter-status");
  const resetBtn = document.getElementById("reset-filters-btn");

  function renderTaskList() {
    const tasks = loadTasks();
    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedSubject = filterSubject.value;
    const selectedStatus = filterStatus.value;

    const filtered = tasks.filter(function (task) {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm);
      const matchesSubject = selectedSubject === "all" || task.subject === selectedSubject;
      const matchesStatus =
        selectedStatus === "all" ||
        (selectedStatus === "completed" && task.completed) ||
        (selectedStatus === "pending" && !task.completed);
      return matchesSearch && matchesSubject && matchesStatus;
    });

    taskListEl.textContent = "";

    if (tasks.length === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "empty-message";
      emptyLi.textContent = "No study tasks yet. Use the form above to add your first task.";
      taskListEl.appendChild(emptyLi);
      return;
    }

    if (filtered.length === 0) {
      const noMatchLi = document.createElement("li");
      noMatchLi.className = "empty-message";
      noMatchLi.textContent = "No tasks match your current search or filter.";
      taskListEl.appendChild(noMatchLi);
      return;
    }

    filtered.forEach(function (task) {
      const li = document.createElement("li");
      li.className = task.completed ? "task-item task-completed" : "task-item";

      const infoDiv = document.createElement("div");
      infoDiv.className = "task-info";

      const h3 = document.createElement("h3");
      h3.textContent = task.title;

      const metaP = document.createElement("p");
      metaP.className = "task-meta";

      const subjSpan = document.createElement("span");
      subjSpan.className = "badge";
      subjSpan.textContent = task.subject;

      const dateSpan = document.createElement("span");
      dateSpan.textContent = "Due: " + task.dueDate;

      const prioSpan = document.createElement("span");
      prioSpan.className = "priority priority-" + task.priority.toLowerCase();
      prioSpan.textContent = task.priority;

      metaP.appendChild(subjSpan);
      metaP.appendChild(dateSpan);
      metaP.appendChild(prioSpan);
      infoDiv.appendChild(h3);
      infoDiv.appendChild(metaP);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "task-actions";

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = task.completed ? "btn btn-secondary" : "btn btn-success";
      toggleBtn.textContent = task.completed ? "Undo" : "Complete";
      toggleBtn.addEventListener("click", function () {
        const allTasks = loadTasks();
        for (let i = 0; i < allTasks.length; i++) {
          if (allTasks[i].id === task.id) {
            allTasks[i].completed = !allTasks[i].completed;
            break;
          }
        }
        saveTasks(allTasks);
        renderTaskList();
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-danger";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", function () {
        if (!confirm("Delete \"" + task.title + "\"?")) {
          return;
        }
        const remaining = loadTasks().filter(function (t) {
          return t.id !== task.id;
        });
        saveTasks(remaining);
        renderTaskList();
      });

      actionsDiv.appendChild(toggleBtn);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(infoDiv);
      li.appendChild(actionsDiv);
      taskListEl.appendChild(li);
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    titleError.textContent = "";
    subjectError.textContent = "";
    dateError.textContent = "";
    formFeedback.textContent = "";

    const title = titleInput.value.trim();
    const subject = subjectSelect.value;
    const dueDate = dateInput.value;
    const priority = prioritySelect.value;
    let isValid = true;

    if (title.length < 3) {
      titleError.textContent = "Please enter a task title (at least 3 characters).";
      isValid = false;
    }
    if (!subject) {
      subjectError.textContent = "Please select a subject.";
      isValid = false;
    }
    if (!dueDate || isNaN(Date.parse(dueDate))) {
      dateError.textContent = "Please choose a valid due date.";
      isValid = false;
    }
    if (priority !== "Low" && priority !== "Medium" && priority !== "High") {
      isValid = false;
    }

    if (!isValid) {
      return;
    }

    const tasks = loadTasks();
    tasks.push({
      id: Date.now(),
      title: title,
      subject: subject,
      dueDate: dueDate,
      priority: priority,
      completed: false
    });
    saveTasks(tasks);

    form.reset();
    formFeedback.textContent = "Task added successfully!";
    renderTaskList();
  });

  searchInput.addEventListener("input", renderTaskList);
  filterSubject.addEventListener("change", renderTaskList);
  filterStatus.addEventListener("change", renderTaskList);
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      searchInput.value = "";
      filterSubject.value = "all";
      filterStatus.value = "all";
      renderTaskList();
    });
  }

  renderTaskList();
}

/* 5. Subjects Page (subjects.html) */
function initSubjectsPage() {
  const subjectCards = document.querySelectorAll(".subject-card");
  const listEl = document.getElementById("subject-task-list");
  const headingEl = document.getElementById("filtered-heading");
  const showAllBtn = document.getElementById("show-all-subjects");

  if (!listEl || subjectCards.length === 0) {
    return;
  }

  let activeSubject = "all";

  function updateSubjectCounts() {
    const tasks = loadTasks();
    subjectCards.forEach(function (card) {
      const subjectName = card.getAttribute("data-subject");
      const subjectTasks = tasks.filter(function (t) { return t.subject === subjectName; });
      const doneCount = subjectTasks.filter(function (t) { return t.completed; }).length;
      const countEl = card.querySelector(".subject-count");
      if (countEl) {
        const label = subjectTasks.length === 1 ? "Task" : "Tasks";
        countEl.textContent = subjectTasks.length + " " + label + " \u2022 " + doneCount + " Completed";
      }
    });
  }

  function renderSubjectTasks() {
    const tasks = loadTasks();
    const filtered = activeSubject === "all"
      ? tasks
      : tasks.filter(function (t) { return t.subject === activeSubject; });

    if (headingEl) {
      headingEl.textContent = activeSubject === "all"
        ? "All Subject Tasks"
        : "Filtered Tasks: " + activeSubject;
    }

    listEl.textContent = "";

    if (filtered.length === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "empty-message";
      emptyLi.textContent = "No tasks found for this subject.";
      listEl.appendChild(emptyLi);
      return;
    }

    filtered.forEach(function (task) {
      const li = document.createElement("li");
      li.className = task.completed ? "task-item task-completed" : "task-item";

      const infoDiv = document.createElement("div");
      infoDiv.className = "task-info";

      const h3 = document.createElement("h3");
      h3.textContent = task.title;

      const metaP = document.createElement("p");
      metaP.className = "task-meta";

      const subjSpan = document.createElement("span");
      subjSpan.className = "badge";
      subjSpan.textContent = task.subject;

      const dateSpan = document.createElement("span");
      dateSpan.textContent = "Due: " + task.dueDate;

      metaP.appendChild(subjSpan);
      metaP.appendChild(dateSpan);
      infoDiv.appendChild(h3);
      infoDiv.appendChild(metaP);

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = task.completed ? "btn btn-secondary" : "btn btn-success";
      toggleBtn.textContent = task.completed ? "Undo" : "Complete";
      toggleBtn.addEventListener("click", function () {
        const allTasks = loadTasks();
        for (let i = 0; i < allTasks.length; i++) {
          if (allTasks[i].id === task.id) {
            allTasks[i].completed = !allTasks[i].completed;
            break;
          }
        }
        saveTasks(allTasks);
        updateSubjectCounts();
        renderSubjectTasks();
      });

      li.appendChild(infoDiv);
      li.appendChild(toggleBtn);
      listEl.appendChild(li);
    });
  }

  subjectCards.forEach(function (card) {
    card.addEventListener("click", function () {
      activeSubject = card.getAttribute("data-subject") || "all";
      renderSubjectTasks();
    });
  });

  if (showAllBtn) {
    showAllBtn.addEventListener("click", function () {
      activeSubject = "all";
      renderSubjectTasks();
    });
  }

  updateSubjectCounts();
  renderSubjectTasks();
}

/* 6. Study Tips Page (study-tips.html) */
function initStudyTipsPage() {
  const tipCards = document.querySelectorAll(".tip-card");
  if (tipCards.length === 0) {
    return;
  }

  tipCards.forEach(function (card) {
    const details = card.querySelector(".tip-details");
    const btn = card.querySelector(".toggle-tip-btn");
    if (!details || !btn) {
      return;
    }

    details.classList.add("hidden");
    btn.setAttribute("aria-expanded", "false");

    btn.addEventListener("click", function () {
      const isHidden = details.classList.toggle("hidden");
      btn.textContent = isHidden ? "Show Details" : "Hide Details";
      btn.setAttribute("aria-expanded", String(!isHidden));
    });
  });
}

/* Initialize All Features Safely */
document.addEventListener("DOMContentLoaded", function () {
  initMobileNav();
  renderDashboard();
  initTasksPage();
  initSubjectsPage();
  initStudyTipsPage();
});
