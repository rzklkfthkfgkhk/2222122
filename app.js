

### 3. app.js
Основная логика: работа с API AniList, управление пользователем через `localStorage` и переключение страниц.

```javascript
// --- CONFIG & STATE ---
const ANILIST_URL = 'https://graphql.anilist.co';
let currentUser = JSON.parse(localStorage.getItem('animeUser')) || null;
let currentPage = 'home';

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    loadAnime(); // Загрузка популярных при старте

    // Слушатель для аватарки
    document.getElementById('avatarInput').addEventListener('change', handleAvatarChange);
});

// --- NAVIGATION ---
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    document.getElementById(pageId + 'Page').classList.remove('hidden');
    currentPage = pageId;
}

function toggleAuthMode() {
    document.getElementById('loginForm').classList.toggle('hidden');
    document.getElementById('registerForm').classList.toggle('hidden');
}

function toggleTheme() {
    document.body.classList.toggle('light-theme');
    document.body.classList.toggle('dark-theme');
}

// --- AUTHENTICATION (LOCALSTORAGE SIMULATION) ---
function authAction(type) {
    const userField = type === 'login' ? 'loginUser' : 'regUser';
    const passField = type === 'login' ? 'loginPass' : 'regPass';
    const username = document.getElementById(userField).value;
    const password = document.getElementById(passField).value;

    if (!username || !password) return alert("Заполните поля!");

    if (type === 'register') {
        const newUser = {
            username,
            password,
            avatar: 'https://via.placeholder.com/150',
            favorites: [],
            watched: [],
            dropped: []
        };
        localStorage.setItem(`user_${username}`, JSON.stringify(newUser));
        alert("Регистрация успешна! Теперь войдите.");
        toggleAuthMode();
    } else {
        const savedUser = localStorage.getItem(`user_${username}`);
        if (savedUser) {
            const user = JSON.parse(savedUser);
            if (user.password === password) {
                currentUser = user;
                localStorage.setItem('animeUser', JSON.stringify(currentUser));
                updateUI();
                showPage('home');
            } else {
                alert("Неверный пароль!");
            }
        } else {
            alert("Пользователь не найден!");
        }
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('animeUser');
    updateUI();
    showPage('home');
}

function updateUI() {
    const authBtn = document.getElementById('authBtn');
    const profileBtn = document.getElementById('profileBtn');

    if (currentUser) {
        authBtn.classList.add('hidden');
        profileBtn.classList.remove('hidden');
        document.getElementById('userNameDisplay').innerText = currentUser.username;
        document.getElementById('userAvatar').src = currentUser.avatar;
        renderUserLists();
    } else {
        authBtn.classList.remove('hidden');
        profileBtn.classList.add('hidden');
    }
}

// --- ANILIST API ---
async function fetchAniList(query, variables = {}) {
    const response = await fetch(ANILIST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables })
    });
    return await response.json();
}

async function loadAnime(searchQuery = "") {
    const grid = document.getElementById('animeGrid');
    grid.innerHTML = '<p>Загрузка...</p>';

    const query = `
