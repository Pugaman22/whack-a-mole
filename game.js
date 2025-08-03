document.addEventListener('DOMContentLoaded', function () {
// ============== ИГРОВЫЕ ПЕРЕМЕННЫЕ ==============
let score = 0;
let levelScore = 0;
let currentLevel = 1;
let timer = 30;
let isGameActive = false;
let gameInterval;
let krotDelay = 2000;
const lunkas = Array.from(document.querySelectorAll(".lunka"));
const requiredScores = [];

// ============== ЭКРАНЫ ==============
const welcomeScreen = document.getElementById('welcome-screen');
const gameContainer = document.getElementById('game-container');
const tasksScreen = document.getElementById('tasks-screen');
const friendsScreen = document.getElementById('friends-screen');
const inventoryScreen = document.getElementById('inventory-screen');
const shopScreen = document.getElementById('shop-screen');
const walletScreen = document.getElementById('wallet-screen');
const gameChooseScreen = document.getElementById('game-choose-screen');
const levelCompleteScreen = document.getElementById('level-complete-screen');

// ============== КНОПКИ ==============
const playButton = document.getElementById('play-button');
const tasksButton = document.getElementById('tasks-button');
const friendsButton = document.getElementById('friends-button');
const inventoryButton = document.getElementById('inventory-button');
const shopButton = document.getElementById('shop-button');
const walletButton = document.getElementById('wallet-button');
const playSoloButton = document.getElementById('play-solo-button');
const playPvpButton = document.getElementById('play-pvp-button');
const playTournamentButton = document.getElementById('play-tournament-button');
const backToMenuButtons = document.querySelectorAll('[id^="back-to-menu"]');

// ============== ИНИЦИАЛИЗАЦИЯ УРОВНЕЙ ==============
function initLevelSystem() {
    for (let level = 1; level <= 30; level++) {
        requiredScores[level] = Math.floor(10 + level * 4);
    }
}

// ============== ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ==============
function updateGameUI() {
    document.getElementById("score").textContent = `Очки: ${score}`;
    document.getElementById("timer").textContent = `Время: ${timer} сек.`;
    document.getElementById("current-level").textContent = currentLevel;
    document.getElementById("level-progress").textContent = `${levelScore}/${requiredScores[currentLevel]}`;
    const progressPercent = Math.min((levelScore / requiredScores[currentLevel]) * 100, 100);
    document.getElementById("progress-bar").style.width = `${progressPercent}%`;
}

// ============== ЛОГИКА КРОТОВ И БОМБЫ ==============
function createKrot() {
    const krotImg = document.createElement('img');
    krotImg.src = 'images/krot.png';
    krotImg.className = 'krot-appeared';
    return krotImg;
}

function createBomb() {
    const bombImg = document.createElement('img');
    bombImg.src = 'images/bomb.png';
    bombImg.className = 'krot-appeared bomb';
    return bombImg;
}

function showKrot() {
    if (!isGameActive || timer <= 0) return;
    const randomIndex = Math.floor(Math.random() * lunkas.length);
    const lunka = lunkas[randomIndex];

    // Очищаем лунку перед добавлением нового элемента
    lunka.innerHTML = '';

    let character;
    let isBomb = false;

    if (currentLevel >= 5 && Math.random() < 0.15) {
        character = createBomb();
        isBomb = true;
    } else {
        character = createKrot();
    }

    lunka.appendChild(character);
    setTimeout(() => character.classList.add('show'), 10);

    const delay = isBomb ? krotDelay * 2 : krotDelay;
    const characterId = Date.now(); // Уникальный идентификатор для каждого крота/бомбы
    character.dataset.id = characterId;

    setTimeout(() => {
        // Проверяем, что это тот же самый элемент (не был удален или заменен)
        if (lunka.contains(character) && character.dataset.id === characterId.toString()) {
            character.classList.remove('show');
            
            setTimeout(() => {
                if (lunka.contains(character) && character.dataset.id === characterId.toString()) {
                    lunka.removeChild(character);
                    if (isBomb) explode();
                }
            }, 200);
        }
        if (isGameActive) showKrot();
    }, delay);
}

function explode() {
    const boomOverlay = document.createElement('div');
    boomOverlay.style.position = 'absolute';
    boomOverlay.style.top = 0;
    boomOverlay.style.left = 0;
    boomOverlay.style.width = '100%';
    boomOverlay.style.height = '100%';
    boomOverlay.style.background = "url('images/Boom.png') center/cover no-repeat";
    boomOverlay.style.zIndex = 10;
    gameContainer.appendChild(boomOverlay);
    score = Math.max(0, score - 15);
    levelScore = Math.max(0, levelScore - 15);
    updateGameUI();
    setTimeout(() => {
        if (gameContainer.contains(boomOverlay)) {
            gameContainer.removeChild(boomOverlay);
        }
    }, 1000);
}



// ============== УПРАВЛЕНИЕ ИГРОЙ ==============
function startGame() {
    score = 0;
    levelScore = 0;
    currentLevel = 1;
    isGameActive = true;
    setupLevelDifficulty();
    updateGameUI();
    lunkas.forEach(lunka => lunka.innerHTML = '');
    switchScreen(gameChooseScreen, gameContainer);
    startTimer();
    showKrot();
}

function startLevel() {
    isGameActive = true;
    levelScore = 0;
    timer = calculateLevelTime();
    setupLevelDifficulty();
    updateGameUI();
    lunkas.forEach(lunka => lunka.innerHTML = '');
    startTimer();
    showKrot();
}

function endGame() {
    isGameActive = false;
    clearInterval(gameInterval);
    alert(`Игра окончена! Уровень: ${currentLevel}\nОбщий счёт: ${score}`);
    switchScreen(gameContainer, welcomeScreen);
}

function levelComplete() {
    isGameActive = false;
    clearInterval(gameInterval);
    const message = `Уровень ${currentLevel} пройден!`;
    const shouldContinue = confirm(message + "\nПерейти к следующему уровню?");
    if (shouldContinue) {
        currentLevel++;
        if (currentLevel <= 30) {
            startLevel();
        } else {
            gameComplete();
        }
    } else {
        switchScreen(gameContainer, welcomeScreen);
    }
}

function gameComplete() {
    alert(`Поздравляем! Вы прошли все 30 уровней!\nФинальный счёт: ${score}`);
    switchScreen(levelCompleteScreen, welcomeScreen);
}

// ============== СЛУЖЕБНЫЕ ФУНКЦИИ ==============
function setupLevelDifficulty() {
    krotDelay = Math.max(1500 - (currentLevel - 1) * 40, 400);
}

function calculateLevelTime() {
    return 30;
}

function startTimer() {
    clearInterval(gameInterval);
    gameInterval = setInterval(() => {
        timer--;
        updateGameUI();
        if (timer <= 0) {
            if (levelScore >= requiredScores[currentLevel]) {
                levelComplete();
            } else {
                endGame();
            }
        }
    }, 1000);
}

function switchScreen(fromScreen, toScreen) {
    fromScreen.classList.remove('active');
    fromScreen.classList.add('hidden');
    toScreen.classList.remove('hidden');
    toScreen.classList.add('active');
}

// ============== СОБЫТИЯ ==============
playButton.addEventListener('click', () => switchScreen(welcomeScreen, gameChooseScreen));
playSoloButton.addEventListener('click', startGame);
tasksButton.addEventListener('click', () => switchScreen(welcomeScreen, tasksScreen));
friendsButton.addEventListener('click', () => switchScreen(welcomeScreen, friendsScreen));
inventoryButton.addEventListener('click', () => switchScreen(welcomeScreen, inventoryScreen));
shopButton.addEventListener('click', () => switchScreen(welcomeScreen, shopScreen));
walletButton.addEventListener('click', () => switchScreen(welcomeScreen, walletScreen));
backToMenuButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const screenId = btn.id.replace('back-to-menu-', '');
        const fromScreen = document.getElementById(`${screenId}-screen`) || gameChooseScreen;
        switchScreen(fromScreen, welcomeScreen);
    });
});

gameContainer.addEventListener('click', (event) => {
    if (!isGameActive) return;
    const lunka = event.target.closest('.lunka');
    if (lunka) {
        const krot = lunka.querySelector('.krot-appeared.show:not(.bomb)');
        const bomb = lunka.querySelector('.krot-appeared.bomb.show');
        
        if (krot) {
            krot.src = 'images/krot-hit.png';
            krot.classList.add('hit-face');
            setTimeout(() => {
                if (lunka.contains(krot)) {  
                    lunka.removeChild(krot);
                }
            }, 300);
            score++;
            levelScore++;
            updateGameUI();
            if (levelScore >= requiredScores[currentLevel]) {
                levelComplete();
            }
        } else if (bomb) {
            bomb.classList.remove('show');
            setTimeout(() => {
                if (lunka.contains(bomb)) {  
                    lunka.removeChild(bomb);
                }
            }, 200);
            score += 15;
            levelScore += 15;
            updateGameUI();
        }
    }
});  

// Инициализация
initLevelSystem();
updateGameUI();
});
