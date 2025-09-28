const inputBox = document.getElementById("input-box");
const listContainer = document.getElementById("list-container");
const counter = document.getElementById("task-counter");

let currentFilter = "all";


function loadTasks() {
  const saved = JSON.parse(localStorage.getItem("tasks")) || [];
  listContainer.innerHTML = "";
  saved.forEach(task => createTaskElement(task.text, task.checked));
  updateTaskCounter();
  applyFilter();
}

function saveTasks() {
  const tasks = [];
  listContainer.querySelectorAll("li").forEach(li => {
    tasks.push({
      text: li.querySelector(".task-text").textContent,
      checked: li.classList.contains("checked"),
    });
  });
  localStorage.setItem("tasks", JSON.stringify(tasks));
  updateTaskCounter();
  applyFilter();
}


function createTaskElement(taskText, checked = false) {
  const li = document.createElement("li");
  li.style.position = "relative"; 
  if (checked) li.classList.add("checked");

  const span = document.createElement("span");
  span.classList.add("task-text");
  span.textContent = taskText;
  li.appendChild(span);

  const delBtn = document.createElement("button");
  delBtn.textContent = "×";
  delBtn.classList.add("delete-btn");
  li.appendChild(delBtn);

  span.addEventListener("click", () => {
    li.classList.toggle("checked");
    saveTasks();
    logHistory(li.classList.contains("checked") ? "Completed" : "Uncompleted", taskText);
  });

  delBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    li.remove();
    saveTasks();
    logHistory("Deleted", taskText);
  });

  listContainer.appendChild(li);
}


function addTask() {
  const task = inputBox.value.trim();
  if (!task) {
    alert("You must write something!");
    return;
  }

  createTaskElement(task);
  saveTasks();
  logHistory("Added", task);
  inputBox.value = "";
}



function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
  document.querySelector(`.filter-btn[onclick="setFilter('${filter}')"]`).classList.add("active");
  applyFilter();
}
function applyFilter() {
  const items = listContainer.querySelectorAll("li");
  items.forEach(li => {
    const isDone = li.classList.contains("checked");
    if (currentFilter === "all") {
      li.style.display = "flex";
    } else if (currentFilter === "active") {
      li.style.display = isDone ? "none" : "flex";
    } else if (currentFilter === "completed") {
      li.style.display = isDone ? "flex" : "none";
    }
  });
}


function clearCompleted() {
  const completedTasks = listContainer.querySelectorAll("li.checked");
  completedTasks.forEach(task => {
    const text = task.querySelector(".task-text").textContent;
    task.remove();
    logHistory("Cleared Completed", text);
  });
  saveTasks();
}


function updateTaskCounter() {
  const total = listContainer.querySelectorAll("li").length;
  const completed = listContainer.querySelectorAll("li.checked").length;
  if (counter) {
    counter.textContent = `${completed} / ${total} tasks done`;
  }
}

function logHistory(action, task) {
  const timestamp = new Date().toLocaleString();
  const entry = `${action}: "${task}" at ${timestamp}`;

  let history = JSON.parse(localStorage.getItem("taskHistory")) || [];
  history.unshift(entry); 
  localStorage.setItem("taskHistory", JSON.stringify(history));
  updateHistoryUI();
}

function updateHistoryUI() {
  const historyList = document.getElementById("history-list");
  if (!historyList) return;

  const history = JSON.parse(localStorage.getItem("taskHistory")) || [];
  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.innerHTML = "<li>No history available.</li>";
    return;
  }

  history.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    historyList.appendChild(li);
  });
}

function clearHistoryLog() {
  if (confirm("Clear all history entries?")) {
    localStorage.removeItem("taskHistory");
    updateHistoryUI();
  }
}

function toggleHistory() {
  const panel = document.getElementById("history-panel");
  if (!panel) return;

  if (panel.style.display === "none") {
    panel.style.display = "block";
    updateHistoryUI();
  } else {
    panel.style.display = "none";
  }
}

window.onload = () => {
  loadTasks();
  updateHistoryUI();
};
