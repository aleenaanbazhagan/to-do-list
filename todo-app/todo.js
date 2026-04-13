function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser') || 'null');
}

function getTasks() {
    const user = getCurrentUser();
    if (!user) return [];
    return JSON.parse(localStorage.getItem(`tasks_${user.email}`) || '[]');
}

function saveTasks(tasks) {
    const user = getCurrentUser();
    if (!user) return;
    localStorage.setItem(`tasks_${user.email}`, JSON.stringify(tasks));
}

function showMessage(message, type = 'success') {
    const existing = document.getElementById('message');
    if (existing) existing.remove();
    
    const msg = document.createElement('div');
    msg.id = 'message';
    msg.className = type;
    msg.textContent = message;
    document.body.appendChild(msg);
    
    setTimeout(() => msg.remove(), 3000);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function renderTasks(filter = 'all') {
    const tasks = getTasks();
    const taskList = document.getElementById('taskList');
    const user = getCurrentUser();
    
    if (!taskList || !user) return;
    
    let filteredTasks = tasks;
    if (filter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (filter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <h3>No tasks found</h3>
                <p>${filter === 'all' ? 'Add your first task to get started!' : `No ${filter} tasks.`}</p>
            </div>
        `;
        return;
    }
    
    taskList.innerHTML = filteredTasks.map((task, index) => `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <input type="checkbox" class="task-checkbox" 
                   ${task.completed ? 'checked' : ''} 
                   onchange="toggleTask(${index})">
            <div class="task-content">
                <div class="task-title">${task.title}</div>
                ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
                <div class="task-meta">
                    <span class="priority-badge priority-${task.priority}">${task.priority.toUpperCase()}</span>
                    ${task.dueDate ? `<span>Due: ${formatDate(task.dueDate)}</span>` : ''}
                </div>
            </div>
            <div class="task-actions">
                <button class="btn-delete" onclick="deleteTask(${index})">Delete</button>
            </div>
        </div>
    `).join('');
}

function updateStats() {
    const tasks = getTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    const totalEl = document.getElementById('totalTasks');
    const pendingEl = document.getElementById('pendingTasks');
    const completedEl = document.getElementById('completedTasks');
    
    if (totalEl) totalEl.textContent = total;
    if (pendingEl) pendingEl.textContent = pending;
    if (completedEl) completedEl.textContent = completed;
}

function toggleTask(index) {
    const tasks = getTasks();
    tasks[index].completed = !tasks[index].completed;
    saveTasks(tasks);
    updateStats();
    
    const filter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    renderTasks(filter);
}

function deleteTask(index) {
    const tasks = getTasks();
    const task = tasks[index];
    
    if (confirm(`Delete "${task.title}"?`)) {
        tasks.splice(index, 1);
        saveTasks(tasks);
        updateStats();
        
        const filter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
        renderTasks(filter);
        
        showMessage('Task deleted successfully');
    }
}

const addTaskForm = document.getElementById('addTaskForm');
if (addTaskForm) {
    addTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const dueDate = document.getElementById('dueDate').value;
        const priority = document.getElementById('priority').value;
        
        const task = {
            title,
            description,
            dueDate,
            priority,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        const tasks = getTasks();
        tasks.unshift(task);
        saveTasks(tasks);
        
        showMessage('Task added successfully!');
        setTimeout(() => {
            window.location.href = 'list.html';
        }, 1000);
    });
}

const userNameEl = document.getElementById('userName');
if (userNameEl) {
    const user = getCurrentUser();
    userNameEl.textContent = `Welcome, ${user.name}`;
}

const filterBtns = document.querySelectorAll('.filter-btn');
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderTasks(btn.dataset.filter);
    });
});

document.addEventListener('DOMContentLoaded', () => {
    updateStats();
    renderTasks();
});
