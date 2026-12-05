
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

if (!token || !user) {
  window.location.href = "login.html";
}

if (user) {
  document.getElementById("userName").textContent = user.name;
}

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskList = document.getElementById("taskList");
const taskMessage = document.getElementById("taskMessage");
const taskFilter = document.getElementById("taskFilter");
const taskSearch = document.getElementById("taskSearch");
const taskStatusFilter = document.getElementById("taskStatusFilter");
const taskProject = document.getElementById("taskProject");

const projectForm = document.getElementById("projectForm");
const projectList = document.getElementById("projectList");
const projectMessage = document.getElementById("projectMessage");
const projectCount = document.getElementById("projectCount");
const aiProjectSelect = document.getElementById("aiProjectSelect");

const aiForm = document.getElementById("aiForm");
const aiMessage = document.getElementById("aiMessage");
const aiTaskList = document.getElementById("aiTaskList");
const generateTasksBtn = document.getElementById("generateTasksBtn");

let allTasks = [];
let allProjects = [];
let generatedTasks = [];

let taskStatusChart = null;
let projectTaskChart = null;

taskSearch.addEventListener("input", () => {
  renderTasks(allTasks);
});

taskStatusFilter.addEventListener("change", () => {
  renderTasks(allTasks);
});


function updateDashboardStats() {
  const completedCount = allTasks.filter(
    (task) => task.status === "completed"
  ).length;

  const todoCount = allTasks.filter(
    (task) => task.status === "todo"
  ).length;

  const inProgressCount = allTasks.filter(
    (task) => task.status === "in-progress"
  ).length;

  const totalCount = allTasks.length;
  const percentage = totalCount
    ? Math.round((completedCount / totalCount) * 100)
    : 0;

  document.getElementById("totalProjects").textContent = allProjects.length;
  document.getElementById("totalTasks").textContent = totalCount;
  document.getElementById("completedTasks").textContent = completedCount;
  document.getElementById("pendingTasks").textContent =
    totalCount - completedCount;

  document.getElementById("completionPercentage").textContent =
    `${percentage}% completed`;

  document.getElementById("completionCount").textContent =
    `${completedCount} of ${totalCount} tasks`;

  document.getElementById("completionBar").style.width = `${percentage}%`;

  if (typeof Chart === "undefined") {
    return;
  }

  const statusCanvas = document.getElementById("taskStatusChart");
  const projectCanvas = document.getElementById("projectTaskChart");

  if (!statusCanvas || !projectCanvas) return;

  const statusData = [todoCount, inProgressCount, completedCount];

  if (taskStatusChart) {
    taskStatusChart.data.datasets[0].data = statusData;
    taskStatusChart.update();
  } else {
    taskStatusChart = new Chart(statusCanvas, {
      type: "doughnut",
      data: {
        labels: ["To Do", "In Progress", "Completed"],
        datasets: [{
          data: statusData,
          backgroundColor: ["#D6A66B", "#7895B2", "#829875"],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom"
          }
        }
      }
    });
  }

  const projectLabels = allProjects.map((project) => project.name);

  const projectCounts = allProjects.map((project) =>
    allTasks.filter(
      (task) => task.project && task.project._id === project._id
    ).length
  );

  const unassignedCount = allTasks.filter(
    (task) => !task.project
  ).length;

  if (unassignedCount > 0) {
    projectLabels.push("Unassigned");
    projectCounts.push(unassignedCount);
  }

  if (projectTaskChart) {
    projectTaskChart.data.labels = projectLabels;
    projectTaskChart.data.datasets[0].data = projectCounts;
    projectTaskChart.update();
  } else {
    projectTaskChart = new Chart(projectCanvas, {
      type: "bar",
      data: {
        labels: projectLabels,
        datasets: [{
          label: "Tasks",
          data: projectCounts,
          backgroundColor: "#829875",
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0
            }
          }
        },
        plugins: {
          legend: {
            display: false
          }
        }
      }
    });
  }
}


async function loadTasks() {
  try {
    allTasks = await apiRequest("/tasks");
    updateDashboardStats();
    renderTasks(allTasks);
  } catch (error) {
    taskMessage.textContent = error.message;
  }
}

async function showTaskComments(task, item) {
  const panel = document.createElement("div");
  panel.className = "task-comments";

  const heading = document.createElement("h4");
  heading.textContent = "Comments";

  const commentList = document.createElement("div");
  const form = document.createElement("form");
  const input = document.createElement("input");
  const submit = document.createElement("button");
  const message = document.createElement("p");

  input.type = "text";
  input.placeholder = "Write a comment...";
  input.maxLength = 500;
  input.required = true;

  submit.type = "submit";
  submit.textContent = "Add Comment";

  form.append(input, submit);
  panel.append(heading, commentList, form, message);
  item.appendChild(panel);

  const loadComments = async () => {
    try {
      const comments = await apiRequest(`/tasks/${task._id}/comments`);
      commentList.replaceChildren();

      if (!comments.length) {
        commentList.textContent = "No comments yet.";
        return;
      }

      comments.forEach((comment) => {
        const entry = document.createElement("p");
        const author = comment.author?.name || "User";

        entry.textContent = `${author}: ${comment.message}`;
        commentList.appendChild(entry);
      });
    } catch (error) {
      message.textContent = error.message;
    }
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      await apiRequest(`/tasks/${task._id}/comments`, {
        method: "POST",
        body: JSON.stringify({ message: input.value.trim() })
      });

      input.value = "";
      message.textContent = "Comment added.";
      await loadComments();
    } catch (error) {
      message.textContent = error.message;
    }
  });

  await loadComments();
}

async function showTaskActivity(task, item) {
  const panel = document.createElement("div");
  panel.className = "task-comments";

  const heading = document.createElement("h4");
  heading.textContent = "Activity History";

  const activityList = document.createElement("div");
  const message = document.createElement("p");

  panel.append(heading, activityList, message);
  item.appendChild(panel);

  try {
    const activities = await apiRequest(`/tasks/${task._id}/activity`);

    if (!activities.length) {
      activityList.textContent = "No activity recorded yet.";
      return;
    }

    activities.slice().reverse().forEach((activity) => {
      const entry = document.createElement("p");
      const author = activity.user?.name || "User";
      const date = new Date(activity.createdAt).toLocaleString();

      entry.textContent = `${author} · ${activity.details} · ${date}`;
      activityList.appendChild(entry);
    });
  } catch (error) {
    message.textContent = error.message;
  }
}


function renderTasks(tasks) {
  const selectedProject = taskFilter.value;

  if (selectedProject === "unassigned") {
    tasks = tasks.filter((task) => !task.project);
  } else if (selectedProject !== "all") {
    tasks = tasks.filter(
      (task) => task.project && task.project._id === selectedProject
    );
  }
  const searchValue = taskSearch.value.trim().toLowerCase();
const selectedStatus = taskStatusFilter.value;

if (searchValue) {
  tasks = tasks.filter((task) =>
    `${task.title} ${task.description || ""}`
      .toLowerCase()
      .includes(searchValue)
  );
}

if (selectedStatus !== "all") {
  tasks = tasks.filter((task) => task.status === selectedStatus);
}

  taskList.replaceChildren();

  const statuses = [
    { value: "todo", label: "To Do" },
    { value: "in-progress", label: "In Progress" },
    { value: "completed", label: "Completed" }
  ];

  const board = document.createElement("div");
  board.className = "kanban-board";

  statuses.forEach((statusGroup) => {
    const column = document.createElement("div");
    column.className = "kanban-column";
    column.dataset.status = statusGroup.value;

    const heading = document.createElement("h3");
    heading.textContent = `${statusGroup.label} (${tasks.filter(
      (task) => task.status === statusGroup.value
    ).length})`;

    const cards = document.createElement("div");
    cards.className = "kanban-cards";

    column.append(heading, cards);

    column.addEventListener("dragover", (event) => {
      event.preventDefault();
      column.classList.add("drag-over");
    });

    column.addEventListener("dragleave", () => {
      column.classList.remove("drag-over");
    });

    column.addEventListener("drop", async (event) => {
      event.preventDefault();
      column.classList.remove("drag-over");

      const taskId = event.dataTransfer.getData("text/plain");
      const draggedTask = tasks.find((task) => task._id === taskId);

      if (!draggedTask || draggedTask.status === statusGroup.value) return;

      try {
        await apiRequest(`/tasks/${taskId}`, {
          method: "PATCH",
          body: JSON.stringify({ status: statusGroup.value })
        });

        taskMessage.textContent = "Task moved successfully.";
        await loadTasks();
      } catch (error) {
        taskMessage.textContent = error.message;
      }
    });

    tasks
      .filter((task) => task.status === statusGroup.value)
      .forEach((task) => {
        const item = document.createElement("div");
        item.className = "task-item";
        item.draggable = true;

        item.addEventListener("dragstart", (event) => {
          event.dataTransfer.setData("text/plain", task._id);
          event.dataTransfer.effectAllowed = "move";
          item.classList.add("dragging");
        });

        item.addEventListener("dragend", () => {
          item.classList.remove("dragging");
        });

        const details = document.createElement("div");
        const title = document.createElement("h3");
        const description = document.createElement("p");
        const projectName = document.createElement("p");

        title.textContent = task.title;
        description.textContent = task.description || "No description";

        projectName.textContent = task.project
          ? `Project: ${task.project.name}`
          : "No project assigned";

        details.append(title, description, projectName);

        const status = document.createElement("select");

        statuses.forEach((optionData) => {
          const option = document.createElement("option");
          option.value = optionData.value;
          option.textContent = optionData.label;
          status.appendChild(option);
        });

        status.value = task.status;

        status.addEventListener("change", async () => {
          try {
            await apiRequest(`/tasks/${task._id}`, {
              method: "PATCH",
              body: JSON.stringify({ status: status.value })
            });

            taskMessage.textContent = "Task status updated.";
            await loadTasks();
          } catch (error) {
            taskMessage.textContent = error.message;
            status.value = task.status;
          }
        });

        const commentsButton = document.createElement("button");
        commentsButton.textContent = "Comments";

        commentsButton.addEventListener("click", async () => {
          const existingPanel = item.querySelector(".task-comments");

          if (existingPanel) {
            existingPanel.remove();
            return;
          }

          commentsButton.disabled = true;

          try {
            await showTaskComments(task, item);
          } finally {
            commentsButton.disabled = false;
          }
        });

        const activityButton = document.createElement("button");
        activityButton.textContent = "Activity";

        activityButton.addEventListener("click", async () => {
          const existingPanel = item.querySelector(".task-comments");

          if (existingPanel) {
            existingPanel.remove();
            return;
          }

          activityButton.disabled = true;

          try {
            await showTaskActivity(task, item);
          } finally {
            activityButton.disabled = false;
          }
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async () => {
          try {
            await apiRequest(`/tasks/${task._id}`, {
              method: "DELETE"
            });

            taskMessage.textContent = "Task deleted successfully.";
            await loadTasks();
          } catch (error) {
            taskMessage.textContent = error.message;
          }
        });

        item.append(
          details,
          status,
          commentsButton,
          activityButton,
          deleteButton
        );

        cards.appendChild(item);
      });

    board.appendChild(column);
  });

  taskList.appendChild(board);
}


async function loadProjects() {
  try {
    allProjects = await apiRequest("/projects");

    renderProjects(allProjects);
    updateTaskFilterOptions(allProjects);
    updateProjectOptions(allProjects);
    renderDocuments();
    updateDashboardStats();
  } catch (error) {
    projectMessage.textContent = error.message;
  }
}

function updateProjectOptions(projects) {
  taskProject.replaceChildren();
  aiProjectSelect.replaceChildren();

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select a project (optional)";
  taskProject.appendChild(defaultOption);

  const aiDefaultOption = document.createElement("option");
  aiDefaultOption.value = "";
  aiDefaultOption.textContent = "Select an existing project";
  aiDefaultOption.disabled = true;
  aiDefaultOption.selected = true;
  aiProjectSelect.appendChild(aiDefaultOption);

  projects.forEach((project) => {
    const taskOption = document.createElement("option");
    taskOption.value = project._id;
    taskOption.textContent = project.name;
    taskProject.appendChild(taskOption);

    const aiOption = document.createElement("option");
    aiOption.value = project._id;
    aiOption.textContent = project.name;
    aiProjectSelect.appendChild(aiOption);
  });
}

function updateTaskFilterOptions(projects) {
  const selectedValue = taskFilter.value;

  taskFilter.replaceChildren();

  const options = [
    { value: "all", label: "All Tasks" },
    { value: "unassigned", label: "Unassigned Tasks" }
  ];

  projects.forEach((project) => {
    options.push({
      value: project._id,
      label: project.name
    });
  });

  options.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.value;
    option.textContent = item.label;
    taskFilter.appendChild(option);
  });

  taskFilter.value = options.some(
    (item) => item.value === selectedValue
  ) ? selectedValue : "all";
}

function renderProjects(projects) {
  projectList.replaceChildren();
  projectCount.textContent = `${projects.length} Projects`;

  if (!projects.length) {
    projectList.textContent = "No projects yet. Create your first project!";
    return;
  }

  projects.forEach((project) => {
    const item = document.createElement("div");
    item.className = "task-item";

    const details = document.createElement("div");
    const name = document.createElement("h3");
    const description = document.createElement("p");

    name.textContent = project.name;
    description.textContent = project.description || "No description";

    details.append(name, description);

    const status = document.createElement("select");

    ["planning", "active", "completed"].forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      status.appendChild(option);
    });

    status.value = project.status;

    status.addEventListener("change", async () => {
      const previousStatus = project.status;

      try {
        await apiRequest(`/projects/${project._id}`, {
          method: "PATCH",
          body: JSON.stringify({ status: status.value })
        });

        project.status = status.value;
        projectMessage.textContent = "Project status updated.";
      } catch (error) {
        projectMessage.textContent = error.message;
        status.value = previousStatus;
      }
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", async () => {
      try {
        await apiRequest(`/projects/${project._id}`, {
          method: "DELETE"
        });

        projectMessage.textContent = "Project deleted successfully.";
        await loadProjects();
        await loadTasks();
      } catch (error) {
        projectMessage.textContent = error.message;
      }
    });

    item.append(details, status, deleteButton);
    projectList.appendChild(item);
  });
}

taskFilter.addEventListener("change", () => {
  renderTasks(allTasks);
});

taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    await apiRequest("/tasks", {
      method: "POST",
      body: JSON.stringify({
        title: taskTitle.value.trim(),
        description: taskDescription.value.trim(),
        projectId: taskProject.value || null
      })
    });

    taskForm.reset();
    taskMessage.textContent = "Task created successfully!";
    await loadTasks();
  } catch (error) {
    taskMessage.textContent = error.message;
  }
});

projectForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    await apiRequest("/projects", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("projectName").value.trim(),
        description: document.getElementById("projectDescription").value.trim()
      })
    });

    projectForm.reset();
    projectMessage.textContent = "Project created successfully!";
    await loadProjects();
  } catch (error) {
    projectMessage.textContent = error.message;
  }
});

aiForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!aiProjectSelect.value) {
    aiMessage.textContent = "Please select a project first.";
    return;
  }

  generateTasksBtn.disabled = true;
  generateTasksBtn.textContent = "Generating...";
  aiMessage.textContent = "Gemini is analysing your project...";
  aiTaskList.replaceChildren();
  generatedTasks = [];

  try {
    const data = await apiRequest("/ai/breakdown", {
      method: "POST",
      body: JSON.stringify({
        projectId: aiProjectSelect.value
      })
    });

    if (!Array.isArray(data.tasks) || !data.tasks.length) {
      throw new Error("No tasks were generated.");
    }

    generatedTasks = data.tasks;

    generatedTasks.forEach((task, index) => {
      const item = document.createElement("div");
      item.className = "task-item";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = true;
      checkbox.dataset.index = index;

      const details = document.createElement("div");
      const title = document.createElement("h3");
      const description = document.createElement("p");

      title.textContent = task.title;
      description.textContent = task.description;

      details.append(title, description);
      item.append(checkbox, details);
      aiTaskList.appendChild(item);
    });

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.textContent = "Add Selected Tasks";

    addButton.addEventListener("click", async () => {
      const selectedTasks = [
        ...aiTaskList.querySelectorAll('input[type="checkbox"]:checked')
      ];

      if (!selectedTasks.length) {
        aiMessage.textContent = "Select at least one task.";
        return;
      }

      addButton.disabled = true;
      addButton.textContent = "Saving...";

      try {
        for (const checkbox of selectedTasks) {
          const task = generatedTasks[Number(checkbox.dataset.index)];

          await apiRequest("/tasks", {
            method: "POST",
            body: JSON.stringify({
              title: task.title,
              description: task.description,
              projectId: aiProjectSelect.value
            })
          });
        }

        aiMessage.textContent = `${selectedTasks.length} tasks added successfully!`;
        aiTaskList.replaceChildren();
        generatedTasks = [];
        await loadTasks();
      } catch (error) {
        aiMessage.textContent = error.message;
        addButton.disabled = false;
        addButton.textContent = "Add Selected Tasks";
      }
    });

    aiTaskList.appendChild(addButton);
    aiMessage.textContent = `${generatedTasks.length} tasks generated. Review and select the tasks you want to add.`;

  } catch (error) {
    aiMessage.textContent = error.message;
  } finally {
    generateTasksBtn.disabled = false;
    generateTasksBtn.textContent = "Generate Tasks";
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "login.html";
});

loadTasks();
loadProjects();


const documentForm = document.getElementById("documentForm");
const documentTitle = document.getElementById("documentTitle");
const documentProject = document.getElementById("documentProject");
const documentContent = document.getElementById("documentContent");
const documentMessage = document.getElementById("documentMessage");
const documentList = document.getElementById("documentList");

const documentStorageKey = `teamOSDocuments_${user._id || user.id || user.email}`;
let documents = JSON.parse(localStorage.getItem(documentStorageKey) || "[]");
let editingDocumentId = null;

function saveDocuments() {
  localStorage.setItem(documentStorageKey, JSON.stringify(documents));
}

function renderDocuments() {
  documentProject.innerHTML = '<option value="">General document</option>';

  allProjects.forEach((project) => {
    const option = document.createElement("option");
    option.value = project._id;
    option.textContent = project.name;
    documentProject.appendChild(option);
  });

  documentList.innerHTML = "";

  if (documents.length === 0) {
    documentList.innerHTML = "<p>No documents yet. Create your first document above.</p>";
    return;
  }

  documents.forEach((doc) => {
    const card = document.createElement("div");
    card.className = "task-item";

    const details = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = doc.title;

    const project = document.createElement("p");
    const linkedProject = allProjects.find(
      (item) => item._id === doc.projectId
    );
    project.textContent = linkedProject
      ? linkedProject.name
      : "General document";

    const content = document.createElement("p");
    content.textContent = doc.content;
    content.style.whiteSpace = "pre-wrap";

    details.append(title, project, content);

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";

    editButton.addEventListener("click", () => {
      documentTitle.value = doc.title;
      documentProject.value = doc.projectId || "";
      documentContent.value = doc.content;
      editingDocumentId = doc.id;
      document.getElementById("saveDocumentBtn").textContent = "Update Document";
      documentForm.scrollIntoView({ behavior: "smooth" });
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      documents = documents.filter((item) => item.id !== doc.id);
      saveDocuments();
      renderDocuments();
      documentMessage.textContent = "Document deleted.";
    });

    card.append(details, editButton, deleteButton);
    documentList.appendChild(card);
  });
}

documentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = documentTitle.value.trim();
  const content = documentContent.value.trim();
  const projectId = documentProject.value;

  if (!title || !content) return;

  if (editingDocumentId) {
    documents = documents.map((doc) =>
      doc.id === editingDocumentId
        ? { ...doc, title, content, projectId }
        : doc
    );

    documentMessage.textContent = "Document updated.";
  } else {
    documents.push({
      id: Date.now().toString(),
      title,
      content,
      projectId,
      createdAt: new Date().toISOString()
    });

    documentMessage.textContent = "Document saved.";
  }

  saveDocuments();
  documentForm.reset();
  editingDocumentId = null;
  document.getElementById("saveDocumentBtn").textContent = "Save Document";
  renderDocuments();
});

renderDocuments();

