// Инициализация Telegram Web App
let tg = window.Telegram.WebApp;
tg.expand();
tg.ready();

// Игровое состояние
let gameState = {
    coins: 0,
    clickPower: 1,
    upgrades: {
        upgrade1: { level: 0, cost: 10, power: 1 },
        upgrade2: { level: 0, cost: 50, power: 5 },
        upgrade3: { level: 0, cost: 200, power: 20 }
    }
};

// Загрузка сохраненного прогресса
function loadGame() {
    const saved = localStorage.getItem('clickerGame');
    if (saved) {
        gameState = JSON.parse(saved);
        updateUI();
    }
}

// Сохранение прогресса
function saveGame() {
    localStorage.setItem('clickerGame', JSON.stringify(gameState));
}

// Обновление UI
function updateUI() {
    document.getElementById('coins').textContent = Math.floor(gameState.coins);
    document.getElementById('perClick').textContent = gameState.clickPower;
    
    // Обновление улучшений
    for (let key in gameState.upgrades) {
        const upgrade = gameState.upgrades[key];
        const num = key.replace('upgrade', '');
        
        document.getElementById(`${key}Level`).textContent = upgrade.level;
        document.getElementById(`${key}Cost`).textContent = upgrade.cost;
        
        const btn = document.getElementById(`${key}Btn`);
        btn.disabled = gameState.coins < upgrade.cost;
    }
}

// Клик по монете
document.getElementById('clickBtn').addEventListener('click', function(e) {
    gameState.coins += gameState.clickPower;
    
    // Анимация числа
    const floatingNum = document.createElement('div');
    floatingNum.className = 'floating-number';
    floatingNum.textContent = `+${gameState.clickPower}`;
    floatingNum.style.left = e.clientX + 'px';
    floatingNum.style.top = e.clientY + 'px';
    document.body.appendChild(floatingNum);
    
    setTimeout(() => floatingNum.remove(), 1000);
    
    // Вибрация (если поддерживается)
    if (tg.HapticFeedback) {
        tg.HapticFeedback.impactOccurred('light');
    }
    
    updateUI();
    saveGame();
});

// Покупка улучшений
function buyUpgrade(upgradeKey) {
    const upgrade = gameState.upgrades[upgradeKey];
    
    if (gameState.coins >= upgrade.cost) {
        gameState.coins -= upgrade.cost;
        upgrade.level++;
        gameState.clickPower += upgrade.power;
        upgrade.cost = Math.floor(upgrade.cost * 1.5);
        
        if (tg.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred('success');
        }
        
        updateUI();
        saveGame();
    }
}

// Обработчики кнопок улучшений
document.getElementById('upgrade1Btn').addEventListener('click', () => buyUpgrade('upgrade1'));
document.getElementById('upgrade2Btn').addEventListener('click', () => buyUpgrade('upgrade2'));
document.getElementById('upgrade3Btn').addEventListener('click', () => buyUpgrade('upgrade3'));

// Автосохранение каждые 5 секунд
setInterval(saveGame, 5000);

// Загрузка игры при старте
loadGame();
