class Snake {
    constructor(gridSize) {
        this.segments = [
            { x: 3, y: 1 },
            { x: 2, y: 1 },
            { x: 1, y: 1 }
        ];
        this.direction = 'right';
        this.gridSize = gridSize;
        this.nextDirection = 'right';
    }

    move(food) {
        const head = { ...this.segments[0] };
        this.direction = this.nextDirection;
        
        switch (this.direction) {
            case 'up': head.y--; break;
            case 'down': head.y++; break;
            case 'left': head.x--; break;
            case 'right': head.x++; break;
        }

        const ateFood = head.x === food.x && head.y === food.y;
        this.segments.unshift(head);
        if (!ateFood) {
            this.segments.pop();
        }
        return ateFood;
    }

    setDirection(newDirection) {
        const opposites = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };
        
        if (opposites[newDirection] !== this.direction) {
            this.nextDirection = newDirection;
        }
    }

    checkCollision() {
        const head = this.segments[0];
        
        if (head.x < 0 || head.x >= this.gridSize || 
            head.y < 0 || head.y >= this.gridSize) {
            return true;
        }

        return this.segments.slice(1).some(segment => 
            segment.x === head.x && segment.y === head.y
        );
    }
}

class Game {
    constructor() {
        console.log('Game initializing...');
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initialize());
        } else {
            this.initialize();
        }
    }

    initialize() {
        try {
            this.setupElements();
            this.setupGame();
            this.setupControls();
            console.log('Game initialized successfully');
        } catch (error) {
            console.error('Initialization error:', error);
        }
    }

    setupElements() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('scoreValue');
        this.highScoreElement = document.getElementById('highScoreValue');
        this.gameOverModal = document.getElementById('gameOverModal');
        this.finalScore = document.getElementById('finalScore');
        this.startScreen = document.getElementById('startScreen');
        this.gameScreen = document.getElementById('gameScreen');
        
        this.canvas.width = 400;
        this.canvas.height = 400;
        this.gridSize = 20;
        this.tileSize = this.canvas.width / this.gridSize;
    }

    setupGame() {
        this.isRunning = false;
        this.isPaused = false;
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.highScoreElement.textContent = this.highScore;
        
        this.difficultySettings = {
            easy: { speed: 150, scoreMultiplier: 1 },
            medium: { speed: 100, scoreMultiplier: 2 },
            hard: { speed: 70, scoreMultiplier: 3 }
        };
    }

    setupControls() {
        const startBtn = document.getElementById('startGame');
        const pauseBtn = document.getElementById('pauseBtn');
        const playAgainBtn = document.getElementById('playAgainBtn');

        if (startBtn) {
            startBtn.addEventListener('click', () => {
                console.log('Start button clicked');
                this.startGame();
            });
        }

        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => this.togglePause());
        }

        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', () => {
                this.gameOverModal.classList.add('hidden');
                this.startGame();
            });
        }

        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        if (this.isMobile) {
            this.setupTouchControls();
        }
    }

    setupTouchControls() {
        const touchButtons = {
            'upBtn': 'up',
            'downBtn': 'down',
            'leftBtn': 'left',
            'rightBtn': 'right'
        };

        Object.entries(touchButtons).forEach(([btnId, direction]) => {
            const btn = document.getElementById(btnId);
            if (btn) {
                ['touchstart', 'mousedown'].forEach(eventType => {
                    btn.addEventListener(eventType, (e) => {
                        e.preventDefault();
                        if (this.snake && this.isRunning) {
                            console.log(`${direction} button pressed`);
                            this.snake.setDirection(direction);
                        }
                    }, { passive: false });
                });
            }
        });

        document.addEventListener('touchmove', (e) => {
            if (this.isRunning) e.preventDefault();
        }, { passive: false });
    }

    handleKeyPress(e) {
        if (!this.snake || !this.isRunning) return;
        
        switch (e.key) {
            case 'ArrowUp': this.snake.setDirection('up'); break;
            case 'ArrowDown': this.snake.setDirection('down'); break;
            case 'ArrowLeft': this.snake.setDirection('left'); break;
            case 'ArrowRight': this.snake.setDirection('right'); break;
            case 'p': case 'P': this.togglePause(); break;
        }
    }

    startGame() {
        console.log('Starting game...');
        this.startScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
        
        const difficulty = document.getElementById('difficulty').value;
        this.currentSpeed = this.difficultySettings[difficulty].speed;
        this.scoreMultiplier = this.difficultySettings[difficulty].scoreMultiplier;
        
        this.isRunning = true;
        this.isPaused = false;
        this.score = 0;
        this.scoreElement.textContent = '0';
        
        this.snake = new Snake(this.gridSize);
        this.food = this.generateFood();
        this.gameLoop();
    }

    generateFood() {
        while (true) {
            const food = {
                x: Math.floor(Math.random() * this.gridSize),
                y: Math.floor(Math.random() * this.gridSize)
            };

            if (!this.snake.segments.some(segment => 
                segment.x === food.x && segment.y === food.y
            )) {
                return food;
            }
        }
    }

    togglePause() {
        if (!this.isRunning) return;
        this.isPaused = !this.isPaused;
        if (!this.isPaused) {
            this.gameLoop();
        }
    }

    gameOver() {
        this.isRunning = false;
        if (this.isMobile && navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
        }
        this.gameOverModal.classList.remove('hidden');
        this.finalScore.textContent = this.score;
        this.gameScreen.classList.add('hidden');
    }

    gameLoop() {
        if (!this.isRunning || this.isPaused) return;

        const ateFood = this.snake.move(this.food);
        
        if (ateFood) {
            if (this.isMobile && navigator.vibrate) {
                navigator.vibrate(100);
            }
            this.score += 10 * this.scoreMultiplier;
            this.scoreElement.textContent = this.score;
            if (this.score > this.highScore) {
                this.highScore = this.score;
                this.highScoreElement.textContent = this.highScore;
                localStorage.setItem('snakeHighScore', this.highScore);
            }
            this.food = this.generateFood();
        }

        if (this.snake.checkCollision()) {
            this.gameOver();
            return;
        }

        this.draw();
        setTimeout(() => this.gameLoop(), this.currentSpeed);
    }

    draw() {
        this.ctx.fillStyle = '#1a2634';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = '#27ae60';
        this.snake.segments.forEach(segment => {
            this.ctx.fillRect(
                segment.x * this.tileSize,
                segment.y * this.tileSize,
                this.tileSize - 1,
                this.tileSize - 1
            );
        });

        this.ctx.fillStyle = '#e74c3c';
        this.ctx.fillRect(
            this.food.x * this.tileSize,
            this.food.y * this.tileSize,
            this.tileSize - 1,
            this.tileSize - 1
        );
    }
}

// Initialize game with error handling
try {
    console.log('Creating game instance');
    window.game = new Game();
    console.log('Game instance created successfully');
} catch (error) {
    console.error('Error creating game:', error);
}