
let favorites = JSON.parse(localStorage.getItem('amico_favorites')) || [];
const API_URL = 'http://localhost:8080/api';


const burgerBtn = document.getElementById('burger-btn');
const navMenu = document.getElementById('nav-menu');
if (burgerBtn && navMenu) {
    burgerBtn.addEventListener('click', () => {
        burgerBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
}


const heroLikeButtons = document.querySelectorAll('.pet-card .like-btn');
heroLikeButtons.forEach(button => {
    button.addEventListener('click', function(e) {
        e.preventDefault();
        const heart = document.createElement('img');
        heart.src = 'images/heart.svg';
        heart.classList.add('flying-heart');
        const rect = this.getBoundingClientRect();
        heart.style.left = rect.left + 'px';
        heart.style.top = rect.top + 'px';
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 1000);
    });
});


const petsContainer = document.getElementById('pets-container');
const paginationContainer = document.getElementById('pagination');
const sortSelect = document.getElementById('sort-select');

let currentPage = 0;
let currentSort = 'name';
let currentDir = 'asc';
let currentFilter = 'all';

function petCardHtml(pet) {
    const liked = favorites.includes(String(pet.id)) ? 'active' : '';
    const img = pet.imageUrl || 'images/dog.jpg';
    return `
        <div class="pet-image-wrapper">
            <button class="like-btn ${liked}" data-id="${pet.id}">
                <img src="images/heart.svg" alt="Лайк">
            </button>
            <img src="${img}" alt="${pet.name}">
        </div>
        <div class="pet-info">
            <h3>${pet.name}</h3>
            <p>${pet.description || ''}</p>
            <button class="adopt-btn">Забрать домой</button>
        </div>
    `;
}

function bindLikeButtons(container) {
    container.querySelectorAll('.like-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const id = this.getAttribute('data-id');
            if (favorites.includes(id)) {
                favorites = favorites.filter(x => x !== id);
                this.classList.remove('active');
            } else {
                favorites.push(id);
                this.classList.add('active');
            }
            localStorage.setItem('amico_favorites', JSON.stringify(favorites));
        });
    });
}

async function loadPets() {
    const params = new URLSearchParams({
        page: currentPage,
        size: 6,
        sortBy: currentSort,
        direction: currentDir
    });

    if (currentFilter !== 'all') {
        params.append('type', currentFilter.toUpperCase());
    }

    try {
        const res = await fetch(`${API_URL}/pets?${params}`);
        const data = await res.json();

        petsContainer.innerHTML = '';
        data.content.forEach(pet => {
            const card = document.createElement('div');
            card.className = 'pet-page-card';
            card.innerHTML = petCardHtml(pet);
            card.addEventListener('click', (e) => {
                if (e.target.closest('.like-btn')) return;
                window.location.href = `pet.html?id=${pet.id}`;
            });
            petsContainer.appendChild(card);
        });
        bindLikeButtons(petsContainer);
        renderPagination(data.totalPages, data.number);
    } catch (err) {
        console.error(err);
        petsContainer.innerHTML = '<p>Не удалось загрузить животных. Сервер запущен?</p>';
    }
}

function renderPagination(totalPages, current) {
    if (!paginationContainer) return;
    paginationContainer.innerHTML = '';
    for (let i = 0; i < totalPages; i++) {
        const btn = document.createElement('button');
        btn.className = 'page-btn' + (i === current ? ' active' : '');
        btn.textContent = i + 1;
        btn.onclick = () => {
            currentPage = i;
            loadPets();
        };
        paginationContainer.appendChild(btn);
    }
}

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-filter');
        currentPage = 0;
        loadPets();
    });
});

if (sortSelect) {
    sortSelect.addEventListener('change', () => {
        const [field, dir] = sortSelect.value.split(':');
        currentSort = field;
        currentDir = dir;
        currentPage = 0;
        loadPets();
    });
}

if (petsContainer) loadPets();


const favoritesContainer = document.getElementById('favorites-container');
const emptyMessage = document.getElementById('empty-message');

async function loadFavorites() {
    if (!favoritesContainer) return;

    if (favorites.length === 0) {
        if (emptyMessage) emptyMessage.style.display = 'block';
        favoritesContainer.innerHTML = '';
        return;
    }

    if (emptyMessage) emptyMessage.style.display = 'none';

    try {
        const res = await fetch(`${API_URL}/pets?size=1000`);
        const data = await res.json();
        const favPets = data.content.filter(pet => favorites.includes(String(pet.id)));

        favoritesContainer.innerHTML = '';
        favPets.forEach(pet => {
            const card = document.createElement('div');
            card.className = 'pet-page-card';
            card.innerHTML = petCardHtml(pet);
            card.addEventListener('click', (e) => {
                if (e.target.closest('.like-btn')) return;
                window.location.href = `pet.html?id=${pet.id}`;
            });
            favoritesContainer.appendChild(card);
        });

        bindLikeButtons(favoritesContainer);

        favoritesContainer.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                const id = this.getAttribute('data-id');
                favorites = favorites.filter(x => x !== id);
                localStorage.setItem('amico_favorites', JSON.stringify(favorites));
                loadFavorites();
            });
        });
    } catch (err) {
        console.error(err);
    }
}

if (favoritesContainer) loadFavorites();


const actionBtns = document.querySelectorAll('.action-btn');
actionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const contentId = btn.id.replace('btn-', 'content-');
        const targetContent = document.getElementById(contentId);
        if (!targetContent) return;

        if (targetContent.classList.contains('active')) {
            targetContent.classList.remove('active');
            btn.classList.remove('active');
            return;
        }
        document.querySelectorAll('.action-content').forEach(c => c.classList.remove('active'));
        actionBtns.forEach(b => b.classList.remove('active'));
        targetContent.classList.add('active');
        btn.classList.add('active');
    });
});

const amountBtns = document.querySelectorAll('.amount-btn');
const donateAmountInput = document.getElementById('donate-amount');

amountBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        amountBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const val = btn.getAttribute('data-amount');
        if (val === 'custom') {
            if (donateAmountInput) {
                donateAmountInput.value = '';
                donateAmountInput.focus();
            }
        } else {
            if (donateAmountInput) donateAmountInput.value = val;
        }
    });
});

const donateCardInput = document.getElementById('donate-card');
if (donateCardInput) {
    donateCardInput.addEventListener('input', () => {
        let digits = donateCardInput.value.replace(/\D/g, '').slice(0, 16);
        donateCardInput.value = digits.replace(/(.{4})/g, '$1 ').trim();
    });
}

const donateExpiryInput = document.getElementById('donate-expiry');
if (donateExpiryInput) {
    donateExpiryInput.addEventListener('input', () => {
        let digits = donateExpiryInput.value.replace(/\D/g, '').slice(0, 4);
        if (digits.length >= 3) {
            donateExpiryInput.value = digits.slice(0, 2) + '/' + digits.slice(2);
        } else {
            donateExpiryInput.value = digits;
        }
    });
}

const donateCvcInput = document.getElementById('donate-cvc');
if (donateCvcInput) {
    donateCvcInput.addEventListener('input', () => {
        donateCvcInput.value = donateCvcInput.value.replace(/\D/g, '').slice(0, 3);
    });
}

const donateForm = document.getElementById('donate-form');
if (donateForm) {
    donateForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const amount = donateAmountInput ? donateAmountInput.value.trim() : '';
        const cardDigits = donateCardInput ? donateCardInput.value.replace(/\D/g, '') : '';
        const expiry = donateExpiryInput ? donateExpiryInput.value.trim() : '';
        const cvc = donateCvcInput ? donateCvcInput.value.trim() : '';

        if (!amount || Number(amount) <= 0) {
            alert('Введите сумму пожертвования.');
            return;
        }
        if (cardDigits.length !== 16) {
            alert('Номер карты должен содержать 16 цифр.');
            return;
        }
        if (!/^\d{2}\/\d{2}$/.test(expiry)) {
            alert('Срок действия должен быть в формате ММ/ГГ.');
            return;
        }
        const month = Number(expiry.slice(0, 2));
        if (month < 1 || month > 12) {
            alert('Месяц должен быть от 01 до 12.');
            return;
        }
        if (cvc.length !== 3) {
            alert('CVC должен содержать 3 цифры.');
            return;
        }

        alert('Спасибо! Средства переведены. Ваш вклад помогает животным!');
        donateForm.reset();
        amountBtns.forEach(b => b.classList.remove('active'));
        const defaultBtn = document.querySelector('.amount-btn[data-amount="1000"]');
        if (defaultBtn) defaultBtn.classList.add('active');
        if (donateAmountInput) donateAmountInput.value = '1000';
    });
}

const walkForm = document.getElementById('walk-form');
if (walkForm) {
    walkForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const storedName = localStorage.getItem('amico_user_name');
        if (!storedName) {
            alert('Пожалуйста, войдите в аккаунт, чтобы записаться на выгул.');
            window.location.href = 'login.html';
            return;
        }

        const name = document.getElementById('walk-name').value.trim();
        const phone = document.getElementById('walk-phone').value.trim();

        if (!name) {
            alert('Введите ваше имя.');
            return;
        }
        if (!phone || phone.length < 10) {
            alert('Введите корректный телефон.');
            return;
        }

        try {
            const res = await fetch(`${API_URL}/adoptions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    petId: 0,
                    userName: name,
                    phone,
                    comment: 'Запись на выгул',
                    type: 'WALK'
                })
            });

            if (res.ok) {
                alert('Спасибо! Вы записаны на выгул. Мы свяжемся с вами.');
                walkForm.reset();
                document.querySelectorAll('.action-content').forEach(c => c.classList.remove('active'));
                document.querySelectorAll('.action-btn').forEach(b => b.classList.remove('active'));
            } else {
                alert('Не удалось записаться. Попробуйте позже.');
            }
        } catch (err) {
            console.error(err);
            alert('Ошибка соединения.');
        }
    });
}


const gamePet = document.getElementById('game-pet');
const scoreDisplay = document.getElementById('score');
const gameText = document.getElementById('game-text');
const trophyArea = document.getElementById('trophy-area');

if (gamePet && scoreDisplay) {
    let score = 0;
    let animalIndex = 0;
    const animalImages = ['images/kittyCat.svg', 'images/dogClick.svg', 'images/rabbitClick.svg'];
    const messages = [
        "Кликай на котика, чтобы собрать сердечки.",
        "Ура, теперь собачка! Продолжай!",
        "Кролик тоже ждет сердечка!"
    ];

    gamePet.addEventListener('click', () => {
        score++;
        scoreDisplay.textContent = score;

        const heart = document.createElement('img');
        heart.src = 'images/heart.svg';
        heart.classList.add('game-heart');
        const rect = gamePet.getBoundingClientRect();
        heart.style.left = (rect.left + rect.width / 2) + 'px';
        heart.style.top = (rect.top + 20) + 'px';
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 1000);

        if (score % 5 === 0) {
            gamePet.classList.add('change');
            setTimeout(() => {
                animalIndex = (animalIndex + 1) % animalImages.length;
                const img = gamePet.querySelector('img');
                if (img) img.src = animalImages[animalIndex];
                if (gameText) gameText.textContent = messages[animalIndex];
                gamePet.classList.remove('change');
            }, 200);
        }

        if (score === 100) {
            trophyArea.style.display = 'block';
            setTimeout(() => {
                trophyArea.style.display = 'none';
            }, 5000);
        }
    });
}


const petDetailName = document.getElementById('pet-detail-name');
if (petDetailName) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (id) {
        fetch(`${API_URL}/pets/${id}`)
            .then(res => res.json())
            .then(pet => {
                document.getElementById('pet-detail-img').src = pet.imageUrl || 'images/dog.jpg';
                petDetailName.textContent = pet.name;
                document.getElementById('pet-detail-desc').textContent = pet.description || '';
                document.getElementById('pet-detail-tags').innerHTML = `
                    <span>Возраст: ${pet.age ?? '—'}</span>
                    <span>Пол: ${pet.gender === 'MALE' ? 'Мальчик' : 'Девочка'}</span>
                    <span>Вакцинация: ${pet.vaccinated ? 'Да' : 'Нет'}</span>
                    <span>Стерилизация: ${pet.sterilized ? 'Да' : 'Нет'}</span>
                `;
            })
            .catch(err => console.error(err));
    }
}

const adoptBtn = document.getElementById('adopt-btn');
if (adoptBtn) {
    adoptBtn.addEventListener('click', () => {
        const userName = localStorage.getItem('amico_user_name');
        if (!userName) {
            alert('Пожалуйста, войдите в аккаунт, чтобы оставить заявку.');
            window.location.href = 'login.html';
            return;
        }
        const petName = document.getElementById('pet-detail-name').textContent;
        document.getElementById('adopt-pet-name').textContent = `Питомец: ${petName}`;
        document.getElementById('adopt-modal').classList.add('active');

        const adoptNameInput = document.getElementById('adopt-name');
        if (adoptNameInput && !adoptNameInput.value) {
            adoptNameInput.value = userName;
        }
    });
}

const closeAdoptModal = document.getElementById('close-adopt-modal');
if (closeAdoptModal) {
    closeAdoptModal.addEventListener('click', () => {
        document.getElementById('adopt-modal').classList.remove('active');
    });
}

const adoptForm = document.getElementById('adopt-form');
if (adoptForm) {
    adoptForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userName = localStorage.getItem('amico_user_name');
        if (!userName) {
            alert('Пожалуйста, войдите в аккаунт.');
            window.location.href = 'login.html';
            return;
        }

        const petId = new URLSearchParams(window.location.search).get('id');
        const phone = document.getElementById('adopt-phone').value;
        const comment = document.getElementById('adopt-comment').value;

        try {
            const res = await fetch(`${API_URL}/adoptions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    petId: Number(petId),
                    userName,
                    phone,
                    comment,
                    type: 'ADOPT'
                })
            });

            if (res.ok) {
                alert('Спасибо! Ваша заявка отправлена.');
                document.getElementById('adopt-modal').classList.remove('active');
                adoptForm.reset();
            } else {
                alert('Не удалось отправить заявку.');
            }
        } catch (err) {
            console.error(err);
            alert('Ошибка соединения.');
        }
    });
}


const authModal = document.getElementById('auth-modal');
const closeAuth = document.getElementById('close-auth');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const switchToRegister = document.getElementById('switch-to-register');
const switchToLogin = document.getElementById('switch-to-login');
const loginBtn = document.querySelector('.login-btn');
const headerActions = document.querySelector('.header-actions');

if (loginBtn) {
    loginBtn.addEventListener('click', (e) => {
        if (authModal) {
            e.preventDefault();
            authModal.classList.add('active');
        }
    });
}

if (closeAuth && authModal) {
    closeAuth.addEventListener('click', () => authModal.classList.remove('active'));
}

if (switchToRegister) {
    switchToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.remove('active');
        registerForm.classList.add('active');
        document.getElementById('auth-title').textContent = "Регистрация";
        document.getElementById('auth-subtitle').textContent = "Создайте аккаунт, чтобы помогать животным";
    });
}
if (switchToLogin) {
    switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        registerForm.classList.remove('active');
        loginForm.classList.add('active');
        document.getElementById('auth-title').textContent = "Вход в Amico";
        document.getElementById('auth-subtitle').textContent = "Рады видеть вас снова!";
    });
}

const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
if (tabLogin && tabRegister) {
    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    });
    tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
    });
}

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('amico_user_name', data.name);
                localStorage.setItem('amico_user_role', data.role || 'USER');
                if (authModal) authModal.classList.remove('active');
                updateHeaderUI(data.name);
                if (window.location.pathname.includes('login.html')) {
                    window.location.href = 'index.html';
                } else {
                    alert(`Добро пожаловать, ${data.name}!`);
                }
            } else {
                const error = await response.text();
                alert(error);
            }
        } catch (err) {
            console.error(err);
            alert('Ошибка соединения. Убедись, что Spring Boot запущен!');
        }
    });
}

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('amico_user_name', data.name);
                localStorage.setItem('amico_user_role', data.role || 'USER');
                if (authModal) authModal.classList.remove('active');
                updateHeaderUI(data.name);
                if (window.location.pathname.includes('login.html')) {
                    window.location.href = 'index.html';
                }
            } else {
                const error = await response.text();
                alert(error);
            }
        } catch (err) {
            console.error(err);
            alert('Ошибка соединения. Убедись, что Spring Boot запущен!');
        }
    });
}

function updateHeaderUI(name) {
    if (!headerActions) return;
    const currentLoginBtn = headerActions.querySelector('.login-btn');
    if (!currentLoginBtn) return;

    if (name) {
        const profileBtn = document.createElement('button');
        profileBtn.className = 'user-profile-btn';
        profileBtn.innerHTML = `👤 ${name} (Выйти)`;
        currentLoginBtn.replaceWith(profileBtn);

        const role = localStorage.getItem('amico_user_role') || 'USER';
        if (role === 'ADMIN' && !headerActions.querySelector('.admin-link')) {
            const adminLink = document.createElement('a');
            adminLink.href = 'admin.html';
            adminLink.className = 'admin-link';
            adminLink.textContent = 'Заявки';
            headerActions.insertBefore(adminLink, profileBtn);
        }

        profileBtn.addEventListener('click', () => {
            localStorage.removeItem('amico_user_name');
            localStorage.removeItem('amico_user_role');
            window.location.reload();
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const savedName = localStorage.getItem('amico_user_name');
    if (savedName) updateHeaderUI(savedName);
});


const adoptionsContainer = document.getElementById('adoptions-container');
const adminPetsContainer = document.getElementById('admin-pets-container');
const addPetForm = document.getElementById('add-pet-form');

if (adoptionsContainer || adminPetsContainer) {
    const role = localStorage.getItem('amico_user_role') || 'USER';

    if (role !== 'ADMIN') {
        if (adoptionsContainer) adoptionsContainer.innerHTML = '<p style="color:#7a6b61;">Доступ только для администратора.</p>';
        if (adminPetsContainer) adminPetsContainer.innerHTML = '';
        if (addPetForm) addPetForm.style.display = 'none';
    } else {

        if (adoptionsContainer) {
            fetch(`${API_URL}/adoptions`, {
                headers: { 'X-User-Role': 'ADMIN' }
            })
            .then(res => res.json())
            .then(list => {
                adoptionsContainer.innerHTML = '';
                if (list.length === 0) {
                    adoptionsContainer.innerHTML = '<p style="color:#7a6b61;">Заявок пока нет.</p>';
                    return;
                }
                list.forEach(a => {
                    const div = document.createElement('div');
                    div.className = 'pet-page-card';
                    div.style.padding = '20px';
                    div.innerHTML = `
                        <h3>Заявка #${a.id}</h3>
                        <p>Тип: ${a.type === 'WALK' ? 'Запись на выгул' : 'Усыновление'}</p>
                        <p>Питомец: ${a.petId ? 'ID ' + a.petId : '—'}</p>
                        <p>Пользователь: ${a.userName}</p>
                        <p>Телефон: ${a.phone}</p>
                        <p>Комментарий: ${a.comment || '—'}</p>
                        <p>Статус: ${a.status}</p>
                        <button class="adopt-btn" onclick="deleteAdoption(${a.id})">Удалить</button>
                    `;
                    adoptionsContainer.appendChild(div);
                });
            })
            .catch(err => console.error(err));
        }


        if (adminPetsContainer) {
            fetch(`${API_URL}/pets?size=1000`)
                .then(res => res.json())
                .then(data => {
                    adminPetsContainer.innerHTML = '';
                    data.content.forEach(pet => {
                        const card = document.createElement('div');
                        card.className = 'pet-page-card';
                        card.innerHTML = `
                            <div class="pet-image-wrapper">
                                <img src="${pet.imageUrl || 'images/dog.jpg'}" alt="${pet.name}">
                            </div>
                            <div class="pet-info">
                                <h3>${pet.name}</h3>
                                <p>${pet.description || ''}</p>
                                <button class="adopt-btn" onclick="deletePet(${pet.id})">Удалить</button>
                            </div>
                        `;
                        adminPetsContainer.appendChild(card);
                    });
                })
                .catch(err => console.error(err));
        }


        if (addPetForm) {
            addPetForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const pet = {
                    name: document.getElementById('pet-name').value.trim(),
                    type: document.getElementById('pet-type').value,
                    description: document.getElementById('pet-desc').value.trim(),
                    imageUrl: document.getElementById('pet-img').value.trim(),
                    age: Number(document.getElementById('pet-age').value),
                    gender: document.getElementById('pet-gender').value,
                    vaccinated: document.getElementById('pet-vaccinated').value === 'true',
                    sterilized: document.getElementById('pet-sterilized').value === 'true'
                };

                try {
                    const res = await fetch(`${API_URL}/pets`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-User-Role': 'ADMIN'
                        },
                        body: JSON.stringify(pet)
                    });

                    if (res.ok) {
                        alert('Животное добавлено!');
                        addPetForm.reset();
                        window.location.reload();
                    } else {
                        alert('Не удалось добавить животное.');
                    }
                } catch (err) {
                    console.error(err);
                    alert('Ошибка соединения.');
                }
            });
        }
    }
}

async function deleteAdoption(id) {
    await fetch(`${API_URL}/adoptions/${id}`, {
        method: 'DELETE',
        headers: { 'X-User-Role': 'ADMIN' }
    });
    window.location.reload();
}

async function deletePet(id) {
    if (!confirm('Удалить животное?')) return;
    const res = await fetch(`${API_URL}/pets/${id}`, {
        method: 'DELETE',
        headers: { 'X-User-Role': 'ADMIN' }
    });
    if (res.ok) {
        window.location.reload();
    } else {
        alert('Не удалось удалить');
    }
}
