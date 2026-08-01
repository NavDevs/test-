// This file runs in the browser!
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');

// Fetch tasks from the backend (server.js)
async function fetchTasks() {
    const response = await fetch('api/tasks');
    const tasks = await response.json();
    renderTasks(tasks);
}

// Add a new task
async function addTask() {
    const title = taskInput.value.trim();
    if (!title) return;
    
    // Call the backend API
    await fetch('api/tasks/add?title=' + encodeURIComponent(title));
    taskInput.value = ''; // Clear input
    fetchTasks(); // Refresh list
}

// Toggle task completion
async function toggleTask(id) {
    await fetch('api/tasks/toggle?id=' + id);
    fetchTasks(); // Refresh list
}

// Render the UI
function renderTasks(tasks) {
    taskList.innerHTML = tasks.map(task => `
        <li class="flex items-center gap-4 bg-slate-900 p-4 rounded-lg border border-slate-700 hover:border-slate-500 transition-colors cursor-pointer"
            onclick="toggleTask(${task.id})">
            
            <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center
                ${task.completed ? 'border-green-500 bg-green-500/20' : 'border-slate-500'}">
                ${task.completed ? '✓' : ''}
            </div>
            
            <span class="flex-1 text-lg ${task.completed ? 'line-through text-slate-500' : 'text-white'}">
                ${task.title}
            </span>
        </li>
    `).join('');
}

// Allow pressing "Enter" to add a task
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// Load tasks when the file runs
fetchTasks();