const homeScreen = document.querySelector('.home-screen');
const gameContainer = document.querySelector('.game-container');
const endScreen = document.querySelector('.end-screen');

const target = document.querySelector('.target');

const scoreDisplay = document.querySelector('.score');
const timerDisplay = document.querySelector('.timer');

const finalScoreDisplay = document.getElementById('final-score');

const startBtn = document.querySelector('.start-btn');
const restartBtn = document.querySelector('.restart-btn');

let score = 0;
let timeLeft = 30;

let gameInterval;
let moveInterval;

const moveSpeed = 1000;

/* Start Game */

function startGame() {

    score = 0;
    timeLeft = 30;

    scoreDisplay.textContent = `Score: ${score}`;
    timerDisplay.textContent = `Time: ${timeLeft}s`;

    homeScreen.classList.add('hidden');
    endScreen.classList.add('hidden');

    gameContainer.style.display = 'block';

    moveTarget();

    gameInterval = setInterval(updateTimer, 1000);

    moveInterval = setInterval(moveTarget, moveSpeed);
}

/* End Game */

function endGame() {

    clearInterval(gameInterval);
    clearInterval(moveInterval);

    gameContainer.style.display = 'none';

    finalScoreDisplay.textContent = score;

    endScreen.classList.remove('hidden');
}

/* Move Target */

function moveTarget() {

    const maxX =
        gameContainer.offsetWidth - target.offsetWidth;

    const maxY =
        gameContainer.offsetHeight - target.offsetHeight;

    const randomX = Math.random() * maxX;

    const randomY = Math.random() * maxY;

    target.style.left = `${randomX}px`;

    target.style.top = `${randomY}px`;
}

/* Click Target */

target.addEventListener('click', () => {

    score++;

    scoreDisplay.textContent = `Score: ${score}`;

    moveTarget();
});

/* Mobile Touch Support */

target.addEventListener('touchstart', () => {

    score++;

    scoreDisplay.textContent = `Score: ${score}`;

    moveTarget();
});

/* Timer */

function updateTimer() {

    timeLeft--;

    timerDisplay.textContent = `Time: ${timeLeft}s`;

    if (timeLeft <= 0) {

        endGame();
    }
}

/* Buttons */

startBtn.addEventListener('click', startGame);

restartBtn.addEventListener('click', startGame);