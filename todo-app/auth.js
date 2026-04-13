function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
}

function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser') || 'null');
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

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
            window.location.href = 'list.html';
        } else {
            showMessage('Invalid email or password', 'error');
        }
    });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        const users = getUsers();
        
        if (users.find(u => u.email === email)) {
            showMessage('Email already registered', 'error');
            return;
        }
        
        const newUser = { name, email, password };
        users.push(newUser);
        saveUsers(users);
        
        showMessage('Registration successful! Please login.', 'success');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    });
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    });
}

if (window.location.pathname.includes('list.html') || 
    window.location.pathname.includes('add.html')) {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
    }
}

if (window.location.pathname.includes('login.html') || 
    window.location.pathname.includes('register.html')) {
    const user = getCurrentUser();
    if (user) {
        window.location.href = 'list.html';
    }
}
