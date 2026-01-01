const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = 800;
canvas.height = 400;

// Game state
let gameRunning = false;
let gamePaused = false;

// Paddle properties
const paddleWidth = 10;
const paddleHeight = 80;
const paddleSpeed = 5;

const leftPaddle = {
    x: 20,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    speed: 0,
    score: 0
};

const rightPaddle = {
    x: canvas.width - 20 - paddleWidth,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    speed: 0,
    score: 0
};

// Ball properties
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 8,
    velocityX: 5,
    velocityY: 5,
    speed: 5
};

// Key states
const keys = {
    w: false,
    s: false,
    ArrowUp: false,
    ArrowDown: false
};

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.key === 'w' || e.key === 'W') keys.w = true;
    if (e.key === 's' || e.key === 'S') keys.s = true;
    if (e.key === 'ArrowUp') keys.ArrowUp = true;
    if (e.key === 'ArrowDown') keys.ArrowDown = true;
    if (e.key === ' ') {
        e.preventDefault();
        if (!gameRunning) {
            resetGame();
            gameRunning = true;
            gamePaused = false;
        } else {
            gamePaused = !gamePaused;
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'w' || e.key === 'W') keys.w = false;
    if (e.key === 's' || e.key === 'S') keys.s = false;
    if (e.key === 'ArrowUp') keys.ArrowUp = false;
    if (e.key === 'ArrowDown') keys.ArrowDown = false;
});

function resetGame() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.velocityX = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.velocityY = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    leftPaddle.y = canvas.height / 2 - paddleHeight / 2;
    rightPaddle.y = canvas.height / 2 - paddleHeight / 2;
}

function updatePaddles() {
    // Left paddle (W/S)
    if (keys.w && leftPaddle.y > 0) {
        leftPaddle.speed = -paddleSpeed;
    } else if (keys.s && leftPaddle.y < canvas.height - paddleHeight) {
        leftPaddle.speed = paddleSpeed;
    } else {
        leftPaddle.speed = 0;
    }
    
    // Right paddle (Arrow keys)
    if (keys.ArrowUp && rightPaddle.y > 0) {
        rightPaddle.speed = -paddleSpeed;
    } else if (keys.ArrowDown && rightPaddle.y < canvas.height - paddleHeight) {
        rightPaddle.speed = paddleSpeed;
    } else {
        rightPaddle.speed = 0;
    }
    
    leftPaddle.y += leftPaddle.speed;
    rightPaddle.y += rightPaddle.speed;
}

function updateBall() {
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;
    
    // Top and bottom walls
    if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= canvas.height) {
        ball.velocityY = -ball.velocityY;
    }
    
    // Left paddle collision
    if (ball.x - ball.radius <= leftPaddle.x + leftPaddle.width &&
        ball.x - ball.radius >= leftPaddle.x &&
        ball.y >= leftPaddle.y &&
        ball.y <= leftPaddle.y + leftPaddle.height) {
        ball.velocityX = Math.abs(ball.velocityX);
        // Add slight angle variation based on where ball hits paddle
        const hitPos = (ball.y - leftPaddle.y) / leftPaddle.height;
        ball.velocityY = (hitPos - 0.5) * 8;
    }
    
    // Right paddle collision
    if (ball.x + ball.radius >= rightPaddle.x &&
        ball.x + ball.radius <= rightPaddle.x + rightPaddle.width &&
        ball.y >= rightPaddle.y &&
        ball.y <= rightPaddle.y + rightPaddle.height) {
        ball.velocityX = -Math.abs(ball.velocityX);
        // Add slight angle variation based on where ball hits paddle
        const hitPos = (ball.y - rightPaddle.y) / rightPaddle.height;
        ball.velocityY = (hitPos - 0.5) * 8;
    }
    
    // Left goal
    if (ball.x - ball.radius <= 0) {
        rightPaddle.score++;
        updateScore();
        resetGame();
    }
    
    // Right goal
    if (ball.x + ball.radius >= canvas.width) {
        leftPaddle.score++;
        updateScore();
        resetGame();
    }
}

function updateScore() {
    document.querySelector('.score-left').textContent = leftPaddle.score;
    document.querySelector('.score-right').textContent = rightPaddle.score;
}

function draw() {
    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw center line
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Draw paddles
    ctx.fillStyle = 'white';
    ctx.fillRect(leftPaddle.x, leftPaddle.y, leftPaddle.width, leftPaddle.height);
    ctx.fillRect(rightPaddle.x, rightPaddle.y, rightPaddle.width, rightPaddle.height);
    
    // Draw ball
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw start/pause message
    if (!gameRunning) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = '32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Press SPACE to Start', canvas.width / 2, canvas.height / 2);
    } else if (gamePaused) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = '32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED - Press SPACE to Resume', canvas.width / 2, canvas.height / 2);
    }
}

function gameLoop() {
    if (gameRunning && !gamePaused) {
        updatePaddles();
        updateBall();
    }
    
    draw();
    requestAnimationFrame(gameLoop);
}

// Start game loop
gameLoop();


