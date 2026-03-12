// State Management
let tasks = JSON.parse(localStorage.getItem('flowstate_tasks')) || [];
let currentTheme = localStorage.getItem('theme') || 'light';

// DOM Elements
const taskList = document.getElementById('task-list');
const taskForm = document.getElementById('task-form');
const themeToggle = document.getElementById('theme-toggle');
const modal = document.getElementById('task-modal');
const openModalBtn = document.getElementById('open-modal');
const closeModalBtn = document.getElementById('close-modal');

// --- Initialization ---
document.documentElement.setAttribute('data-theme', currentTheme);
themeToggle.checked = currentTheme === 'dark';
renderTasks();

// --- Task Functions ---
function addTask(e) {
    e.preventDefault();
    const newTask = {
        id: Date.now(),
        text: document.getElementById('task-input').value,
        priority: document.getElementById('task-priority').value,
        category: document.getElementById('task-category').value,
        completed: false
    };

    tasks.unshift(newTask);
    saveAndRender();
    taskForm.reset();
    closeModal();
    showToast("Task Added Successfully!");
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveAndRender();
}

function toggleComplete(id) {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveAndRender();
}

function saveAndRender() {
    localStorage.setItem('flowstate_tasks', JSON.stringify(tasks));
    renderTasks();
    updateStats();
}

function renderTasks(filter = 'all', searchQuery = '') {
    taskList.innerHTML = '';

    const filtered = tasks.filter(t => {
        const matchesSearch = t.text.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filter === 'all' || t.priority === filter || t.category === filter;
        return matchesSearch && matchesFilter;
    });

    filtered.forEach(task => {
        const div = document.createElement('div');
        div.className = `task-card ${task.completed ? 'completed' : ''}`;
        div.draggable = true;
        div.innerHTML = `
            <div class="priority-dot priority-${task.priority}"></div>
            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleComplete(${task.id})">
            <span class="task-text">${task.text}</span>
            <span class="tag">${task.category}</span>
            <button class="btn-icon" onclick="deleteTask(${task.id})">✕</button>
        `;
        taskList.appendChild(div);
    });
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percent = total === 0 ? 0 : (completed / total) * 100;

    document.getElementById('stat-total').innerText = total;
    document.getElementById('stat-completed').innerText = completed;
    document.getElementById('progress-fill').style.width = `${percent}%`;
}

// --- Pomodoro Timer ---
let timeLeft = 1500;
let timerId = null;

function updateTimerDisplay() {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    const timeString = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    document.getElementById('big-timer').innerText = timeString;
    document.getElementById('timer-display').innerText = timeString;
}

document.getElementById('timer-start').addEventListener('click', () => {
    if (timerId) {
        clearInterval(timerId);
        timerId = null;
        document.getElementById('timer-start').innerText = 'Play';
    } else {
        timerId = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();
            if (timeLeft === 0) clearInterval(timerId);
        }, 1000);
        document.getElementById('timer-start').innerText = 'Pause';
    }
});

// --- UI Interaction ---
themeToggle.addEventListener('change', () => {
    const theme = themeToggle.checked ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
});

openModalBtn.onclick = () => modal.style.display = 'flex';
closeModalBtn.onclick = closeModal;
function closeModal() { modal.style.display = 'none'; }

document.getElementById('search-tasks').addEventListener('input', (e) => {
    renderTasks('all', e.target.value);
});

document.getElementById('priority-filter').addEventListener('change', (e) => {
    renderTasks(e.target.value);
});

taskForm.onsubmit = addTask;

function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = msg;
    document.getElementById('toast-container').appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}