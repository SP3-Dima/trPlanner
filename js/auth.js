window.currentUser = null;
window.isLoginMode = true;

function checkAuth() {
    var user = localStorage.getItem('currentUser');
    if (user) {
        window.currentUser = user;
        document.getElementById('authScreen').style.display = 'none';
        if (typeof loadTrips === 'function') loadTrips();
    } else {
        document.getElementById('authScreen').style.display = 'flex';
    }
}

function toggleAuthMode() {
    window.isLoginMode = !window.isLoginMode;
    document.getElementById('authTitle').innerText = window.isLoginMode ? 'Вход' : 'Регистрация';
    document.getElementById('authBtn').innerText = window.isLoginMode ? 'Войти' : 'Создать аккаунт';
    document.getElementById('authToggleText').innerText = window.isLoginMode ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти';
}

function submitAuth() {
    var user = document.getElementById('authUser').value;
    var pass = document.getElementById('authPass').value;
    if (!user || !pass) return alert('Заполните поля');

    var users = JSON.parse(localStorage.getItem('users') || '{}');
    
    if (window.isLoginMode) {
        if (users[user] && users[user] === pass) {
            localStorage.setItem('currentUser', user);
            document.getElementById('authUser').value = '';
            document.getElementById('authPass').value = '';
            checkAuth();
        } else {
            alert('Неверный логин или пароль');
        }
    } else {
        if (users[user]) return alert('Пользователь уже существует');
        users[user] = pass;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', user);
        document.getElementById('authUser').value = '';
        document.getElementById('authPass').value = '';
        checkAuth();
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.reload();
}

document.addEventListener('DOMContentLoaded', checkAuth);