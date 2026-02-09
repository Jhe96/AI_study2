// ==================== 게임 설정 ====================
const GAME_CONFIG = {
    canvas: {
        width: 800,
        height: 600
    },
    player: {
        initialHealth: 100,
        initialCoins: 200  // 시작 코인 증가
    },
    monster: {
        spawnInterval: 3000,  // 3초마다 몬스터 생성 (더 느리게)
        baseSpeed: 0.8,  // 속도 감소
        baseHealth: 1,
        healthIncreasePerWave: 0.5,  // 웨이브당 체력 증가량 감소
        damageIncreasePerWave: 1,
        coinReward: 30  // 코인 보상 증가 (10 -> 30)
    },
    soldier: {
        melee: { cost: 40, health: [1, 2, 3], damage: 1, range: 50, attackSpeed: 1000, speed: 1.2, icon: '⚔️', color: '#ff9a9e' },
        archer: { cost: 70, health: [4, 5, 6], damage: 2, range: 150, attackSpeed: 800, speed: 0.8, icon: '🏹', color: '#ffc0cb' },
        cannon: { cost: 120, health: [7, 8, 9, 10], damage: 3, range: 200, attackSpeed: 1500, speed: 0.5, icon: '💣', color: '#ff69b4' }
    }
};

// ==================== 전역 변수 ====================
let canvas, ctx;
let gameState = {
    isPlaying: false,
    isPaused: false,
    gameSpeed: 1,
    player: {
        name: 'Guest',
        avatar: '',
        email: '',
        health: GAME_CONFIG.player.initialHealth,
        coins: GAME_CONFIG.player.initialCoins
    },
    wave: 1,
    killCount: 0,
    monsters: [],
    soldiers: [],
    projectiles: [],
    selectedSoldierType: null,
    lastMonsterSpawn: 0,
    animationId: null,
    inventory: {
        melee: 0,
        archer: 0,
        cannon: 0
    }
};

// ==================== 화면 전환 ====================
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function startGame() {
    initGame();
}

// ==================== 게임 초기화 ====================
function initGame() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');

    // 캔버스 크기 설정
    canvas.width = GAME_CONFIG.canvas.width;
    canvas.height = GAME_CONFIG.canvas.height;

    // 이벤트 리스너 등록
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('speedBtn').addEventListener('click', toggleSpeed);
    document.getElementById('restartBtn').addEventListener('click', restartGame);

    // 드래그 앤 드롭 설정
    setupDragAndDrop();

    // 게임 시작
    gameState.isPlaying = true;
    updateUI();
    updateInventoryUI();
    gameLoop();
}

// ==================== 게임 루프 ====================
function gameLoop() {
    if (!gameState.isPlaying) return;

    if (!gameState.isPaused) {
        const currentTime = Date.now();

        // 몬스터 생성
        if (currentTime - gameState.lastMonsterSpawn > GAME_CONFIG.monster.spawnInterval / gameState.gameSpeed) {
            spawnMonster();
            gameState.lastMonsterSpawn = currentTime;
        }

        // 업데이트
        updateMonsters();
        updateSoldiers();
        updateProjectiles();
        checkCollisions();

        // 렌더링
        render();

        // UI 업데이트
        updateUI();

        // 게임 오버 체크
        if (gameState.player.health <= 0) {
            gameOver();
            return;
        }
    }

    gameState.animationId = requestAnimationFrame(gameLoop);
}

// ==================== 몬스터 관리 ====================
function spawnMonster() {
    const x = Math.random() * (canvas.width - 40) + 20;
    // 체력 범위를 더 작게 (최대 5)
    const healthRange = Math.min(5, Math.floor(gameState.wave * 0.8));
    const health = Math.max(1, Math.floor(Math.random() * healthRange) + 1);

    const monster = {
        x: x,
        y: 0,
        width: 30,
        height: 30,
        health: health,
        maxHealth: health,
        damage: Math.floor(gameState.wave / 4) + 1,  // 공격력도 감소
        speed: GAME_CONFIG.monster.baseSpeed * (1 + gameState.wave * 0.03),  // 속도 증가율 감소
        color: '#8b0000',
        icon: '👾',
        target: null,  // 타겟 병사
        attackRange: 40  // 공격 사거리
    };

    gameState.monsters.push(monster);
}

function updateMonsters() {
    for (let i = gameState.monsters.length - 1; i >= 0; i--) {
        const monster = gameState.monsters[i];

        // 타겟 병사 찾기
        if (!monster.target || monster.target.health <= 0) {
            monster.target = findNearestSoldier(monster);
        }

        // 타겟 병사가 있으면 그쪽으로 이동
        if (monster.target) {
            const distance = getDistance(monster, monster.target);

            // 공격 사거리 안이면 정지하고 공격
            if (distance <= monster.attackRange) {
                // 병사 공격
                monster.target.health -= monster.damage * 0.02 * gameState.gameSpeed;
            } else {
                // 병사를 향해 이동
                moveMonsterTowardsTarget(monster, monster.target);
            }
        } else {
            // 타겟 병사가 없으면 아래로 이동 (기지 공격)
            monster.y += monster.speed * gameState.gameSpeed;
        }

        // 화면 하단에 도달하면 플레이어 공격
        if (monster.y >= canvas.height - monster.height) {
            gameState.player.health -= monster.damage;
            gameState.monsters.splice(i, 1);
        }
    }
}

function moveMonsterTowardsTarget(monster, target) {
    const dx = (target.x + target.width / 2) - (monster.x + monster.width / 2);
    const dy = (target.y + target.height / 2) - (monster.y + monster.height / 2);
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
        // 타겟 방향으로 이동
        monster.x += (dx / distance) * monster.speed * gameState.gameSpeed;
        monster.y += (dy / distance) * monster.speed * gameState.gameSpeed;
    }
}

function findNearestSoldier(monster) {
    let nearest = null;
    let minDistance = Infinity;

    for (const soldier of gameState.soldiers) {
        const distance = getDistance(monster, soldier);
        if (distance < minDistance) {
            minDistance = distance;
            nearest = soldier;
        }
    }

    return nearest;
}

// ==================== 드래그 앤 드롭 ====================
let draggedSoldierType = null;

function setupDragAndDrop() {
    const canvas = document.getElementById('gameCanvas');
    const inventoryItems = document.querySelectorAll('.inventory-item.draggable');

    // 인벤토리 아이템 드래그 시작
    inventoryItems.forEach(item => {
        item.addEventListener('dragstart', function(e) {
            const type = this.dataset.type;
            const count = gameState.inventory[type];

            if (count > 0) {
                draggedSoldierType = type;
                this.style.opacity = '0.5';

                // 드래그 이미지 설정
                const soldierConfig = GAME_CONFIG.soldier[type];
                e.dataTransfer.effectAllowed = 'copy';
                e.dataTransfer.setData('text/plain', type);

                document.getElementById('placementMessage').textContent = '캔버스에 드롭하세요! ✨';
            } else {
                e.preventDefault();
                document.getElementById('placementMessage').textContent = '먼저 병사를 구매하세요! 💝';
            }
        });

        item.addEventListener('dragend', function(e) {
            this.style.opacity = '1';
            draggedSoldierType = null;

            setTimeout(() => {
                document.getElementById('placementMessage').textContent = '병사를 구매하고 드래그해서 배치하세요 💕';
            }, 1500);
        });
    });

    // 캔버스 드롭 영역 설정
    canvas.addEventListener('dragover', function(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        this.classList.add('drag-over');
    });

    canvas.addEventListener('dragleave', function(e) {
        this.classList.remove('drag-over');
    });

    canvas.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('drag-over');

        if (draggedSoldierType) {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            placeSoldierByDrag(draggedSoldierType, x - 17, y - 17);
            draggedSoldierType = null;
        }
    });
}

function placeSoldierByDrag(soldierType, x, y) {
    const soldierConfig = GAME_CONFIG.soldier[soldierType];

    if (gameState.inventory[soldierType] > 0) {
        // 체력 랜덤 선택
        const randomHealth = soldierConfig.health[Math.floor(Math.random() * soldierConfig.health.length)];

        const soldier = {
            type: soldierType,
            x: x,
            y: y,
            width: 35,
            height: 35,
            health: randomHealth,
            maxHealth: randomHealth,
            damage: soldierConfig.damage,
            range: soldierConfig.range,
            attackSpeed: soldierConfig.attackSpeed,
            lastAttack: 0,
            target: null,
            icon: soldierConfig.icon,
            color: soldierConfig.color,
            speed: soldierConfig.speed,  // 병사 타입별 이동 속도
            isMoving: false  // 이동 중 여부
        };

        gameState.soldiers.push(soldier);
        gameState.inventory[soldierType]--;

        updateInventoryUI();

        document.getElementById('placementMessage').textContent = '병사를 배치했어요! 💖';
        setTimeout(() => {
            document.getElementById('placementMessage').textContent = '병사를 구매하고 드래그해서 배치하세요 💕';
        }, 1500);
    }
}

// ==================== 병사 관리 ====================
function buySoldier(event, type) {
    event.stopPropagation();
    const soldierConfig = GAME_CONFIG.soldier[type];

    if (gameState.player.coins >= soldierConfig.cost) {
        gameState.player.coins -= soldierConfig.cost;
        gameState.inventory[type]++;
        updateInventoryUI();
        updateUI();

        document.getElementById('placementMessage').textContent = `${soldierConfig.icon} 병사를 구매했습니다! 💕`;
        setTimeout(() => {
            document.getElementById('placementMessage').textContent = '병사를 구매하고 배치하세요 💕';
        }, 1500);
    } else {
        document.getElementById('placementMessage').textContent = '코인이 부족해요 😢';
        setTimeout(() => {
            document.getElementById('placementMessage').textContent = '병사를 구매하고 배치하세요 💕';
        }, 2000);
    }
}


function updateSoldiers() {
    const currentTime = Date.now();

    for (let i = gameState.soldiers.length - 1; i >= 0; i--) {
        const soldier = gameState.soldiers[i];

        // 체력이 0 이하면 제거
        if (soldier.health <= 0) {
            gameState.soldiers.splice(i, 1);
            continue;
        }

        // 타겟 찾기
        if (!soldier.target || soldier.target.health <= 0) {
            soldier.target = findNearestMonster(soldier);
        }

        // 타겟이 있으면 이동 또는 공격
        if (soldier.target) {
            const distance = getDistance(soldier, soldier.target);

            // 사거리 밖이면 타겟을 향해 이동
            if (distance > soldier.range) {
                moveSoldierTowardsTarget(soldier, soldier.target);
                soldier.isMoving = true;
            } else {
                // 사거리 안이면 정지하고 공격
                soldier.isMoving = false;
                if (currentTime - soldier.lastAttack > soldier.attackSpeed / gameState.gameSpeed) {
                    createProjectile(soldier, soldier.target);
                    soldier.lastAttack = currentTime;
                }
            }
        } else {
            // 타겟이 없으면 위쪽으로 이동 (몬스터를 찾아서)
            if (soldier.y > 50) {  // 상단 여백 유지
                soldier.y -= soldier.speed * gameState.gameSpeed;
                soldier.isMoving = true;
            } else {
                soldier.isMoving = false;
            }
        }
    }
}

function moveSoldierTowardsTarget(soldier, target) {
    const dx = (target.x + target.width / 2) - (soldier.x + soldier.width / 2);
    const dy = (target.y + target.height / 2) - (soldier.y + soldier.height / 2);
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
        // 타겟 방향으로 이동
        soldier.x += (dx / distance) * soldier.speed * gameState.gameSpeed;
        soldier.y += (dy / distance) * soldier.speed * gameState.gameSpeed;
    }
}

function findNearestMonster(soldier) {
    let nearest = null;
    let minDistance = Infinity;

    for (const monster of gameState.monsters) {
        const distance = getDistance(soldier, monster);
        if (distance < minDistance && distance <= soldier.range) {
            minDistance = distance;
            nearest = monster;
        }
    }

    return nearest;
}

// ==================== 투사체 관리 ====================
function createProjectile(soldier, target) {
    const projectile = {
        x: soldier.x + soldier.width / 2,
        y: soldier.y + soldier.height / 2,
        targetX: target.x + target.width / 2,
        targetY: target.y + target.height / 2,
        damage: soldier.damage,
        speed: 5,
        target: target,
        color: soldier.color
    };

    gameState.projectiles.push(projectile);
}

function updateProjectiles() {
    for (let i = gameState.projectiles.length - 1; i >= 0; i--) {
        const proj = gameState.projectiles[i];

        // 타겟 방향으로 이동
        const dx = proj.targetX - proj.x;
        const dy = proj.targetY - proj.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < proj.speed * gameState.gameSpeed) {
            // 타겟에 도달
            if (proj.target && proj.target.health > 0) {
                proj.target.health -= proj.damage;

                // 몬스터 사망 시 코인 지급
                if (proj.target.health <= 0) {
                    gameState.player.coins += GAME_CONFIG.monster.coinReward;
                    gameState.killCount++;

                    // 10마리당 웨이브 증가
                    if (gameState.killCount % 10 === 0) {
                        gameState.wave++;
                    }
                }
            }
            gameState.projectiles.splice(i, 1);
        } else {
            proj.x += (dx / distance) * proj.speed * gameState.gameSpeed;
            proj.y += (dy / distance) * proj.speed * gameState.gameSpeed;
        }
    }
}

// ==================== 충돌 체크 ====================
function checkCollisions() {
    // 죽은 몬스터 제거 (코인 지급 및 킬카운트)
    for (let i = gameState.monsters.length - 1; i >= 0; i--) {
        const monster = gameState.monsters[i];
        if (monster.health <= 0) {
            gameState.player.coins += GAME_CONFIG.monster.coinReward;
            gameState.killCount++;

            if (gameState.killCount % 10 === 0) {
                gameState.wave++;
            }

            gameState.monsters.splice(i, 1);
        }
    }
}

// ==================== 렌더링 ====================
function render() {
    // 배경 (핑크 그라데이션)
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#ffd4e5');
    gradient.addColorStop(0.5, '#ffe4f0');
    gradient.addColorStop(1, '#fff0f8');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 그리드 라인 (핑크)
    ctx.strokeStyle = 'rgba(255, 105, 180, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.height; i += 50) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }

    // 몬스터 렌더링
    gameState.monsters.forEach(monster => {
        // 타겟 병사를 향한 이동 화살표 (타겟이 있을 때)
        if (monster.target) {
            const distance = getDistance(monster, monster.target);
            if (distance > monster.attackRange) {
                ctx.strokeStyle = '#dc3545';
                ctx.lineWidth = 2;
                ctx.beginPath();
                const arrowStartX = monster.x + monster.width / 2;
                const arrowStartY = monster.y + monster.height / 2;
                const targetX = monster.target.x + monster.target.width / 2;
                const targetY = monster.target.y + monster.target.height / 2;
                const angle = Math.atan2(targetY - arrowStartY, targetX - arrowStartX);
                const arrowLength = 15;
                const arrowEndX = arrowStartX + Math.cos(angle) * arrowLength;
                const arrowEndY = arrowStartY + Math.sin(angle) * arrowLength;

                ctx.moveTo(arrowStartX, arrowStartY);
                ctx.lineTo(arrowEndX, arrowEndY);
                ctx.stroke();
            }
        }

        // 아이콘
        ctx.font = '24px Arial';
        ctx.fillText(monster.icon, monster.x, monster.y + 25);

        // 체력바
        drawHealthBar(monster.x, monster.y - 10, monster.width, 5, monster.health, monster.maxHealth);
    });

    // 병사 렌더링
    gameState.soldiers.forEach(soldier => {
        // 사거리 표시 (타겟이 있고 사거리 안에 있을 때)
        if (soldier.target && !soldier.isMoving) {
            ctx.strokeStyle = 'rgba(255, 105, 180, 0.3)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(soldier.x + soldier.width / 2, soldier.y + soldier.height / 2, soldier.range, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 이동 중일 때 잔상 효과
        if (soldier.isMoving) {
            ctx.save();
            ctx.globalAlpha = 0.5;
            ctx.font = '28px Arial';
            ctx.fillText(soldier.icon, soldier.x, soldier.y + 28);
            ctx.restore();
        }

        // 아이콘 (항상 렌더링)
        ctx.font = '28px Arial';
        ctx.fillStyle = '#000';  // 검은색으로 명시적 설정
        ctx.fillText(soldier.icon, soldier.x, soldier.y + 28);

        // 체력바
        drawHealthBar(soldier.x, soldier.y - 10, soldier.width, 5, soldier.health, soldier.maxHealth);

        // 이동 방향 화살표 (이동 중일 때)
        if (soldier.isMoving && soldier.target) {
            ctx.strokeStyle = '#ff69b4';
            ctx.lineWidth = 2;
            ctx.beginPath();
            const arrowStartX = soldier.x + soldier.width / 2;
            const arrowStartY = soldier.y + soldier.height / 2;
            const targetX = soldier.target.x + soldier.target.width / 2;
            const targetY = soldier.target.y + soldier.target.height / 2;
            const angle = Math.atan2(targetY - arrowStartY, targetX - arrowStartX);
            const arrowLength = 20;
            const arrowEndX = arrowStartX + Math.cos(angle) * arrowLength;
            const arrowEndY = arrowStartY + Math.sin(angle) * arrowLength;

            ctx.moveTo(arrowStartX, arrowStartY);
            ctx.lineTo(arrowEndX, arrowEndY);
            ctx.stroke();
        }
    });

    // 투사체 렌더링
    gameState.projectiles.forEach(proj => {
        ctx.fillStyle = proj.color;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 5, 0, Math.PI * 2);
        ctx.fill();
    });

    // 일시정지 표시
    if (gameState.isPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('⏸️ PAUSED', canvas.width / 2, canvas.height / 2);
        ctx.textAlign = 'left';
    }
}

function drawHealthBar(x, y, width, height, current, max) {
    const percentage = current / max;

    // 배경
    ctx.fillStyle = 'rgba(255, 182, 217, 0.5)';
    ctx.fillRect(x, y, width, height);

    // 체력
    if (percentage > 0.6) {
        ctx.fillStyle = '#ff69b4';
    } else if (percentage > 0.3) {
        ctx.fillStyle = '#ffb6d9';
    } else {
        ctx.fillStyle = '#ff1493';
    }
    ctx.fillRect(x, y, width * percentage, height);
}

// ==================== UI 업데이트 ====================
function updateUI() {
    document.getElementById('playerHealth').textContent = Math.max(0, Math.floor(gameState.player.health));
    document.getElementById('playerCoins').textContent = gameState.player.coins;
    document.getElementById('waveNumber').textContent = gameState.wave;
    document.getElementById('killCount').textContent = gameState.killCount;

    // 구매 버튼 활성화/비활성화
    document.querySelectorAll('.buy-btn').forEach(btn => {
        const soldierType = btn.getAttribute('onclick').match(/'(\w+)'/)[1];
        const cost = GAME_CONFIG.soldier[soldierType].cost;
        btn.disabled = gameState.player.coins < cost;
    });
}

function updateInventoryUI() {
    document.getElementById('invMelee').textContent = gameState.inventory.melee;
    document.getElementById('invArcher').textContent = gameState.inventory.archer;
    document.getElementById('invCannon').textContent = gameState.inventory.cannon;

    // 드래그 가능 여부 업데이트
    document.querySelectorAll('.inventory-item.draggable').forEach(item => {
        const type = item.dataset.type;
        const count = gameState.inventory[type];

        if (count > 0) {
            item.classList.remove('disabled');
            item.setAttribute('draggable', 'true');
        } else {
            item.classList.add('disabled');
            item.setAttribute('draggable', 'false');
        }
    });
}

// ==================== 게임 컨트롤 ====================
function togglePause() {
    gameState.isPaused = !gameState.isPaused;
    const btn = document.getElementById('pauseBtn');
    btn.textContent = gameState.isPaused ? '▶️ 계속하기' : '⏸️ 일시정지';
}

function toggleSpeed() {
    const speeds = [1, 1.5, 2];
    const currentIndex = speeds.indexOf(gameState.gameSpeed);
    gameState.gameSpeed = speeds[(currentIndex + 1) % speeds.length];
    document.getElementById('speedBtn').textContent = `⏩ 배속 (x${gameState.gameSpeed})`;
}

function gameOver() {
    gameState.isPlaying = false;

    document.getElementById('finalWave').textContent = gameState.wave;
    document.getElementById('finalKills').textContent = gameState.killCount;
    document.getElementById('gameOverOverlay').classList.add('active');
}

function restartGame() {
    document.getElementById('gameOverOverlay').classList.remove('active');
    resetGame();
    initGame();
}

function resetGame() {
    if (gameState.animationId) {
        cancelAnimationFrame(gameState.animationId);
    }

    gameState.isPlaying = false;
    gameState.isPaused = false;
    gameState.gameSpeed = 1;
    gameState.player.health = GAME_CONFIG.player.initialHealth;
    gameState.player.coins = GAME_CONFIG.player.initialCoins;
    gameState.wave = 1;
    gameState.killCount = 0;
    gameState.monsters = [];
    gameState.soldiers = [];
    gameState.projectiles = [];
    gameState.selectedSoldierType = null;
    gameState.lastMonsterSpawn = 0;
    gameState.inventory = {
        melee: 0,
        archer: 0,
        cannon: 0
    };

    updateInventoryUI();
    document.getElementById('speedBtn').textContent = '⏩ 배속 (x1)';
    document.getElementById('pauseBtn').textContent = '⏸️ 일시정지';
}

function stopGame() {
    if (gameState.animationId) {
        cancelAnimationFrame(gameState.animationId);
    }
    gameState.isPlaying = false;
}

// ==================== 유틸리티 함수 ====================
function getDistance(obj1, obj2) {
    const dx = (obj1.x + obj1.width / 2) - (obj2.x + obj2.width / 2);
    const dy = (obj1.y + obj1.height / 2) - (obj2.y + obj2.height / 2);
    return Math.sqrt(dx * dx + dy * dy);
}

function isColliding(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

// ==================== 초기화 ====================
window.addEventListener('load', function() {
    // 게임 바로 시작
    startGame();
});
