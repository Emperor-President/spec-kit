const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const health1 = document.getElementById('health1');
const health2 = document.getElementById('health2');
const status1 = document.getElementById('status1');
const status2 = document.getElementById('status2');
const gameOver = document.getElementById('gameOver');
const winner = document.getElementById('winner');

const CANVAS_WIDTH = 640;
const CANVAS_HEIGHT = 480;
const GROUND_Y = 380;
const PLAYER_SIZE = 64;
const GRAVITY = 0.8;
const JUMP_FORCE = -15;
const MOVE_SPEED = 5;

class Player {
    constructor(x, y, color, isPlayer1) {
        this.x = x;
        this.y = y;
        this.width = PLAYER_SIZE;
        this.height = PLAYER_SIZE;
        this.color = color;
        this.isPlayer1 = isPlayer1;
        
        this.health = 100;
        this.maxHealth = 100;
        
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
        this.facingRight = !isPlayer1;
        
        this.attacking = false;
        this.attackCooldown = 0;
        this.attackDuration = 15;
        this.attackRange = 40;
        this.attackDamage = 15;
        
        this.defending = false;
        this.defenseDuration = 0;
        
        this.state = 'idle';
        this.animationFrame = 0;
        this.animationTimer = 0;
        
        this.particles = [];
    }
    
    update(keys, otherPlayer) {
        this.animationTimer++;
        
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }
        
        if (this.defending && this.defenseDuration > 0) {
            this.defenseDuration--;
            if (this.defenseDuration <= 0) {
                this.defending = false;
            }
        }
        
        if (!this.attacking && !this.defending) {
            this.vx = 0;
            
            if (this.isPlayer1) {
                if (keys['KeyA']) {
                    this.vx = -MOVE_SPEED;
                    this.facingRight = false;
                }
                if (keys['KeyD']) {
                    this.vx = MOVE_SPEED;
                    this.facingRight = true;
                }
                if (keys['KeyW'] && this.onGround) {
                    this.vy = JUMP_FORCE;
                    this.onGround = false;
                }
                if (keys['KeyJ'] && this.attackCooldown === 0) {
                    this.attack(otherPlayer);
                }
                if (keys['KeyK'] && !this.defending) {
                    this.defend();
                }
            } else {
                if (keys['ArrowLeft']) {
                    this.vx = -MOVE_SPEED;
                    this.facingRight = false;
                }
                if (keys['ArrowRight']) {
                    this.vx = MOVE_SPEED;
                    this.facingRight = true;
                }
                if (keys['ArrowUp'] && this.onGround) {
                    this.vy = JUMP_FORCE;
                    this.onGround = false;
                }
                if (keys['Digit1'] && this.attackCooldown === 0) {
                    this.attack(otherPlayer);
                }
                if (keys['Digit2'] && !this.defending) {
                    this.defend();
                }
            }
        }
        
        if (this.attacking) {
            this.attackDuration--;
            if (this.attackDuration <= 0) {
                this.attacking = false;
                this.attackDuration = 15;
            }
        }
        
        this.vy += GRAVITY;
        
        this.x += this.vx;
        this.y += this.vy;
        
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > CANVAS_WIDTH) this.x = CANVAS_WIDTH - this.width;
        
        if (this.y >= GROUND_Y - this.height) {
            this.y = GROUND_Y - this.height;
            this.vy = 0;
            this.onGround = true;
        }
        
        if (this.vx !== 0) {
            this.state = 'walk';
        } else if (this.attacking) {
            this.state = 'attack';
        } else if (this.defending) {
            this.state = 'defend';
        } else {
            this.state = 'idle';
        }
        
        this.updateParticles();
    }
    
    attack(otherPlayer) {
        this.attacking = true;
        this.attackCooldown = 40;
        
        const attackX = this.facingRight ? this.x + this.width : this.x - this.attackRange;
        const attackBox = {
            x: attackX,
            y: this.y + 10,
            width: this.attackRange,
            height: this.height - 20
        };
        
        const otherBox = {
            x: otherPlayer.x,
            y: otherPlayer.y,
            width: otherPlayer.width,
            height: otherPlayer.height
        };
        
        if (this.isColliding(attackBox, otherBox)) {
            let damage = this.attackDamage;
            if (otherPlayer.defending) {
                damage = Math.floor(damage * 0.5);
            }
            otherPlayer.takeDamage(damage);
            this.createHitParticles(otherPlayer.x + otherPlayer.width / 2, otherPlayer.y + otherPlayer.height / 2);
        }
    }
    
    defend() {
        this.defending = true;
        this.defenseDuration = 60;
    }
    
    takeDamage(damage) {
        this.health -= damage;
        if (this.health < 0) this.health = 0;
        this.createDamageParticles(this.x + this.width / 2, this.y);
    }
    
    isColliding(box1, box2) {
        return box1.x < box2.x + box2.width &&
               box1.x + box1.width > box2.x &&
               box1.y < box2.y + box2.height &&
               box1.y + box1.height > box2.y;
    }
    
    createHitParticles(x, y) {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 20,
                color: '#ff6b6b'
            });
        }
    }
    
    createDamageParticles(x, y) {
        for (let i = 0; i < 12; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 6,
                vy: -Math.random() * 8 - 2,
                life: 30,
                color: this.color
            });
        }
    }
    
    updateParticles() {
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.5;
            p.life--;
            return p.life > 0;
        });
    }
    
    draw(ctx) {
        ctx.save();
        
        if (!this.facingRight) {
            ctx.translate(this.x + this.width, 0);
            ctx.scale(-1, 1);
            ctx.translate(-this.x, 0);
        }
        
        const px = this.x;
        const py = this.y;
        
        ctx.fillStyle = '#333';
        ctx.fillRect(px + 8, py + 8, this.width - 16, this.height - 8);
        
        ctx.fillStyle = this.color;
        ctx.fillRect(px + 12, py + 12, this.width - 24, 16);
        
        ctx.fillStyle = '#666';
        ctx.fillRect(px + 16, py + 8, 8, 8);
        ctx.fillRect(px + this.width - 24, py + 8, 8, 8);
        
        ctx.fillStyle = '#444';
        ctx.fillRect(px + 4, py + this.height - 16, 16, 16);
        ctx.fillRect(px + this.width - 20, py + this.height - 16, 16, 16);
        
        if (this.defending) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(px, py, this.width, this.height);
            
            ctx.strokeStyle = '#888';
            ctx.lineWidth = 3;
            ctx.strokeRect(px - 4, py - 4, this.width + 8, this.height + 8);
        }
        
        if (this.attacking) {
            ctx.fillStyle = '#ffaa00';
            const armX = this.facingRight ? px + this.width : px - 20;
            ctx.fillRect(armX, py + 20, 20, 8);
        }
        
        ctx.fillStyle = '#fff';
        ctx.fillRect(px + 20, py + 20, 6, 6);
        ctx.fillRect(px + this.width - 26, py + 20, 6, 6);
        
        ctx.restore();
        
        this.particles.forEach(p => {
            ctx.globalAlpha = p.life / 30;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, 4, 4);
        });
        ctx.globalAlpha = 1;
    }
}

let player1, player2;
let keys = {};
let gameRunning = true;

function initGame() {
    player1 = new Player(100, GROUND_Y - PLAYER_SIZE, '#ff4444', true);
    player2 = new Player(CANVAS_WIDTH - 100 - PLAYER_SIZE, GROUND_Y - PLAYER_SIZE, '#4444ff', false);
    gameRunning = true;
    gameOver.style.display = 'none';
    updateUI();
}

function updateUI() {
    health1.style.width = `${player1.health}%`;
    health2.style.width = `${player2.health}%`;
    
    status1.textContent = player1.defending ? '防御中' : (player1.attacking ? '攻击中' : '');
    status2.textContent = player2.defending ? '防御中' : (player2.attacking ? '攻击中' : '');
    
    if (player1.health <= 0) {
        gameRunning = false;
        winner.textContent = '玩家2获胜！';
        gameOver.style.display = 'block';
    } else if (player2.health <= 0) {
        gameRunning = false;
        winner.textContent = '玩家1获胜！';
        gameOver.style.display = 'block';
    }
}

function drawBackground() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    for (let i = 0; i < CANVAS_WIDTH; i += 40) {
        for (let j = 0; j < GROUND_Y; j += 40) {
            ctx.fillStyle = '#1e1e3e';
            ctx.fillRect(i, j, 40, 40);
            ctx.fillStyle = '#25254a';
            ctx.fillRect(i + 2, j + 2, 36, 36);
        }
    }
    
    ctx.fillStyle = '#333';
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
    
    ctx.fillStyle = '#444';
    for (let i = 0; i < CANVAS_WIDTH; i += 32) {
        ctx.fillRect(i, GROUND_Y, 32, 4);
    }
    
    ctx.fillStyle = '#555';
    ctx.fillRect(0, GROUND_Y - 4, CANVAS_WIDTH, 4);
    
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(20, 20, 8, 8);
    ctx.fillRect(32, 20, 4, 4);
    ctx.fillRect(20, 32, 4, 4);
    
    ctx.fillStyle = '#4444ff';
    ctx.fillRect(CANVAS_WIDTH - 32, 20, 8, 8);
    ctx.fillRect(CANVAS_WIDTH - 44, 20, 4, 4);
    ctx.fillRect(CANVAS_WIDTH - 32, 32, 4, 4);
}

function gameLoop() {
    drawBackground();
    
    if (gameRunning) {
        player1.update(keys, player2);
        player2.update(keys, player1);
        updateUI();
    }
    
    player1.draw(ctx);
    player2.draw(ctx);
    
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    initGame();
}

document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

initGame();
gameLoop();