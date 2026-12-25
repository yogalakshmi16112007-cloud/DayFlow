
/* =====================================
   DAYFLOW - HOGWARTS EDITION
===================================== */

const API_URL = "/api/tasks";

// HTML elements
const calendarDays = document.getElementById("calendarDays");
const monthYear = document.getElementById("monthYear");
const taskList = document.getElementById("taskList");
const calendarTaskList = document.getElementById("calendarTaskList");
const taskForm = document.getElementById("taskForm");
const taskPanel = document.getElementById("addTaskPanel");
const dailyLayout = document.querySelector(".daily-layout");

let currentDate = new Date();
currentDate.setDate(1);

const today = formatDate(new Date());
let selectedDate = today;
let tasks = [];

// Date formatting
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function readableDate(dateString) {
    return new Date(dateString + "T00:00:00").toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        }
    );
}

// Load tasks from MongoDB
async function loadTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load tasks");
        }

        tasks = await response.json();

        renderCalendar();
        renderTasks();
        renderCalendarDetails();
        renderPerformance();

    } catch (error) {
        console.error(error);

        taskList.textContent =
            "Unable to load tasks. Please check your server.";
    }
}

// Page navigation
function showPage(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.remove("active");
    });

    document.getElementById(pageName + "Page").classList.add("active");

    const activeButton = document.querySelector(
        `[data-page="${pageName}"]`
    );

    if (activeButton) {
        activeButton.classList.add("active");
    }

    const heading = document.getElementById("pageHeading");
    const subtitle = document.getElementById("pageSubtitle");

    if (pageName === "today") {
        heading.textContent = "Today's Tasks";
        subtitle.textContent = "A new day, a new adventure.";
        renderTasks();
    }

    if (pageName === "calendar") {
        heading.textContent = "Magical Calendar";
        subtitle.textContent = "Every day is another chapter.";
        renderCalendar();
        renderCalendarDetails();
    }

    if (pageName === "performance") {
        heading.textContent = "My Performance";
        subtitle.textContent = "Look how far you have come.";
        renderPerformance();
    }
}

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

// Add task panel
function openTaskPanel() {
    taskPanel.style.display = "block";
    dailyLayout.style.gridTemplateColumns =
        "minmax(0, 1.5fr) minmax(260px, 0.8fr)";

    document.getElementById("taskTitle").focus();
}

function closeTaskPanel() {
    taskPanel.style.display = "none";
    dailyLayout.style.gridTemplateColumns = "1fr";
}

document.getElementById("openTaskForm").addEventListener(
    "click",
    openTaskPanel
);

document.getElementById("closeTaskForm").addEventListener(
    "click",
    closeTaskPanel
);

// Calendar date selection and daily task view

function selectDate(date) {
    selectedDate = date;

    // Stay inside the Calendar page
    document.getElementById("calendarMonthView").style.display = "none";
    document.getElementById("calendarDayView").style.display = "block";

    renderCalendarDayView();

    // Keep Calendar highlighted in the sidebar
    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.remove("active");
    });

    document.querySelector('[data-page="calendar"]').classList.add("active");
}

function renderCalendarDayView() {
    const dateTasks = tasks.filter(
        task => task.date === selectedDate
    );

    document.getElementById("calendarSelectedDate").textContent =
        readableDate(selectedDate);

    const completed = dateTasks.filter(
        task => task.completed
    ).length;

    document.getElementById("calendarTotal").textContent =
        dateTasks.length;

    document.getElementById("calendarCompleted").textContent =
        completed;

    document.getElementById("calendarPending").textContent =
        dateTasks.length - completed;

    renderTaskItems(calendarTaskList, dateTasks);
}


// Calendar rendering
function renderCalendar() {
    calendarDays.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYear.textContent = currentDate.toLocaleDateString(
        "en-US",
        {
            month: "long",
            year: "numeric"
        }
    );

    const firstDay = new Date(year, month, 1).getDay();
    const numberOfDays = new Date(year, month + 1, 0).getDate();

    // Empty spaces before the first date
    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement("div");
        emptyCell.className = "calendar-day empty";
        calendarDays.appendChild(emptyCell);
    }

    // Create calendar dates
    for (let day = 1; day <= numberOfDays; day++) {
        const date = formatDate(new Date(year, month, day));

        const cell = document.createElement("div");
        cell.className = "calendar-day";
        cell.textContent = day;

        const dayTasks = tasks.filter(task => task.date === date);

        if (date === today) {
            cell.classList.add("today");
        }

        if (date === selectedDate) {
            cell.classList.add("selected");
        }

        // Green when every task is completed
        if (dayTasks.length > 0) {
            const allCompleted = dayTasks.every(
                task => task.completed === true
            );

            if (allCompleted) {
                cell.classList.add("all-completed");
            } else {
                cell.classList.add("has-pending");
            }
        }

        cell.addEventListener("click", () => {
            selectDate(date);
        });

        calendarDays.appendChild(cell);
    }
}

// Previous month
document.getElementById("prevMonth").addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
});

// Next month
document.getElementById("nextMonth").addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
});

// Display task list
function renderTaskItems(container, dateTasks) {
    container.innerHTML = "";

    if (dateTasks.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent =
            "No quests for this day. Your adventure awaits! ✨";

        container.appendChild(message);
        return;
    }

    dateTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", async () => {
            const success = await updateTask(task._id, {
                completed: checkbox.checked
            });

            if (success && checkbox.checked) {
                celebrate();
            }
        });

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("h4");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description || "";

        const priority = document.createElement("span");
        priority.className = `priority ${task.priority}`;
        priority.textContent = task.priority;

        details.append(title, description, priority);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "✏️";
        editButton.title = "Edit task";

        editButton.addEventListener("click", () => {
            editTask(task);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "🗑️";
        deleteButton.title = "Delete task";

        deleteButton.addEventListener("click", () => {
            deleteTask(task._id);
        });

        actions.append(editButton, deleteButton);

        item.append(checkbox, details, actions);
        container.appendChild(item);
    });
}

// Today's or selected day's tasks
function renderTasks() {
    document.getElementById("selectedDate").textContent =
        readableDate(selectedDate);

    const dateTasks = tasks.filter(
        task => task.date === selectedDate
    );

    const completedCount = dateTasks.filter(
        task => task.completed
    ).length;

    document.getElementById("totalTasks").textContent =
        dateTasks.length;

    document.getElementById("completedTasks").textContent =
        completedCount;

    document.getElementById("pendingTasks").textContent =
        dateTasks.length - completedCount;

    renderTaskItems(taskList, dateTasks);
}

// Calendar selected-day preview
function renderCalendarDetails() {
    if (
        document.getElementById("calendarDayView").style.display === "block"
    ) {
        renderCalendarDayView();
    }
}

document.getElementById("backToCalendar").addEventListener("click", () => {
    document.getElementById("calendarDayView").style.display = "none";
    document.getElementById("calendarMonthView").style.display = "grid";

    document.getElementById("calendarTaskForm").style.display = "none";

    renderCalendar();
});


// Calendar add button

document.getElementById("calendarAddTask").addEventListener("click", () => {
    const form = document.getElementById("calendarTaskForm");

    form.style.display =
        form.style.display === "flex" ? "none" : "flex";
});

document.getElementById("calendarTaskForm").addEventListener(
    "submit",
    async event => {
        event.preventDefault();

        const title = document.getElementById("calendarTaskTitle").value.trim();
        const description = document.getElementById("calendarTaskDescription").value.trim();
        const priority = document.getElementById("calendarTaskPriority").value;

        if (!title) return;

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title,
                    description,
                    priority,
                    date: selectedDate
                })
            });

            if (!response.ok) {
                throw new Error("Unable to save task");
            }

            event.target.reset();
            event.target.style.display = "none";

            await loadTasks();
            renderCalendarDayView();

        } catch (error) {
            console.error(error);
            alert("Could not save task.");
        }
    }
);


// Add task to MongoDB
taskForm.addEventListener("submit", async event => {
    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();
    const description = document.getElementById(
        "taskDescription"
    ).value.trim();

    const priority = document.getElementById("taskPriority").value;

    if (!title) {
        alert("Please enter a task name.");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                description,
                priority,
                date: selectedDate
            })
        });

        if (!response.ok) {
            throw new Error("Unable to save task");
        }

        taskForm.reset();

        closeTaskPanel();

        await loadTasks();

    } catch (error) {
        console.error(error);
        alert("Unable to save your task. Please try again.");
    }
});

// Update task
async function updateTask(id, changes) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(changes)
        });

        if (!response.ok) {
            throw new Error("Unable to update task");
        }

        await loadTasks();
        return true;

    } catch (error) {
        console.error(error);
        alert("Unable to update task.");
        return false;
    }
}

// Edit task
async function editTask(task) {
    const title = prompt("Edit task name:", task.title);

    if (title === null) return;

    if (!title.trim()) {
        alert("Task name cannot be empty.");
        return;
    }

    const description = prompt(
        "Edit description:",
        task.description || ""
    );

    if (description === null) return;

    const priority = prompt(
        "Priority: Low, Medium or High",
        task.priority
    );

    if (priority === null) return;

    const cleanPriority = priority.trim();

    if (!["Low", "Medium", "High"].includes(cleanPriority)) {
        alert("Please enter Low, Medium or High.");
        return;
    }

    await updateTask(task._id, {
        title: title.trim(),
        description: description.trim(),
        priority: cleanPriority
    });
}

// Delete task
async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete task");
        }

        await loadTasks();

    } catch (error) {
        console.error(error);
        alert("Unable to delete task.");
    }
}

// Magical celebration
function celebrate() {
    const layer = document.getElementById("celebrationLayer");

    const colours = [
        "#c6a15b",
        "#e5c985",
        "#641e32",
        "#416b4b",
        "#d6a6a6"
    ];

    for (let i = 0; i < 45; i++) {
        const ribbon = document.createElement("div");

        ribbon.className = "ribbon";

        ribbon.style.backgroundColor =
            colours[Math.floor(Math.random() * colours.length)];

        ribbon.style.setProperty(
            "--x",
            `${Math.random() * 650 - 325}px`
        );

        ribbon.style.setProperty(
            "--y",
            `${Math.random() * 550 - 275}px`
        );

        ribbon.style.setProperty(
            "--rotation",
            `${Math.random() * 900}deg`
        );

        layer.appendChild(ribbon);

        setTimeout(() => ribbon.remove(), 1600);
    }
}

// Performance dashboard
function renderPerformance() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const rate = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("performanceTotal").textContent = total;
    document.getElementById("performanceCompleted").textContent =
        completed;
    document.getElementById("performancePending").textContent = pending;
    document.getElementById("performanceRate").textContent =
        `${rate}%`;

    const chart = document.getElementById("performanceChart");
    chart.innerHTML = "";

    // Show the last seven days
    const sevenDays = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        sevenDays.push(formatDate(date));
    }

    sevenDays.forEach(date => {
        const dayTasks = tasks.filter(
            task => task.date === date
        );

        const completedTasks = dayTasks.filter(
            task => task.completed
        ).length;

        const percentage = dayTasks.length === 0
            ? 0
            : Math.round(
                (completedTasks / dayTasks.length) * 100
            );

        const row = document.createElement("div");
        row.className = "performance-bar-row";

        const label = document.createElement("span");
        label.textContent = new Date(
            date + "T00:00:00"
        ).toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric"
        });

        const bar = document.createElement("div");
        bar.className = "performance-bar";

        const fill = document.createElement("div");
        fill.className = "performance-bar-fill";
        fill.style.width = `${percentage}%`;

        bar.appendChild(fill);

        const value = document.createElement("span");
        value.textContent = `${percentage}%`;

        row.append(label, bar, value);
        chart.appendChild(row);
    });
}

// Today's date in header
document.getElementById("todayLabel").textContent =
    readableDate(today);

// Initial state
closeTaskPanel();
showPage("today");
loadTasks();
