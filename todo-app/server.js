const express = require('express');
const path = require('path');
const app = express();
const PORT = 5000; // Using a new port to trigger the blue link!

// Serve all frontend files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// In-Memory Database
let tasks = [
    { id: 1, title: 'Create folder structure', completed: true },
    { id: 2, title: 'Test the CollabCode environment', completed: false }
];

// API: Get all tasks
app.get('/api/tasks', (req, res) => {
    res.json(tasks);
});

// API: Add a task (Using GET to bypass proxy data limits)
app.get('/api/tasks/add', (req, res) => {
    if (!req.query.title) return res.status(400).json({error: 'Title required'});
    const newTask = { id: Date.now(), title: req.query.title, completed: false };
    tasks.push(newTask);
    res.json(newTask);
});

// API: Toggle completion
app.get('/api/tasks/toggle', (req, res) => {
    const id = parseInt(req.query.id);
    const task = tasks.find(t => t.id === id);
    if (task) task.completed = !task.completed;
    res.json(task);
});

app.listen(PORT, () => {
    console.log('\\n✅ Task Manager Backend running!');
    console.log('Serving 3 files from the todo-app directory.');
    console.log('Server is running on http://localhost:' + PORT + '\\n');
});