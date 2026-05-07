// ===== EMOJIS =====

const emojis = [
    "🍕","🎮","🐱","⚽",
    "🎲","🚀","🌙","🍩",
    "🐼","🌟","🔥","🍫"
];

// Create pairs
let cardsArray = [...emojis, ...emojis];

// ===== VARIABLES =====

let score = 0;
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let matchedPairs = 0;

const container = document.querySelector(".game-container");
const scoreText = document.getElementById("score");
const winMessage = document.getElementById("winMessage");

// ===== SHUFFLE FUNCTION =====

function shuffle(array){

    for(let i = array.length - 1; i > 0; i--){

        let j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];
    }
}

shuffle(cardsArray);

// ===== CREATE CARDS =====

cardsArray.forEach((emoji) => {

    const card = document.createElement("div");

    card.classList.add("card");

    // Store emoji safely
    card.dataset.emoji = emoji;

    card.innerHTML = `
        <div class="card-inner">
            <div class="card-front">${emoji}</div>
            <div class="card-back"></div>
        </div>
    `;

    container.appendChild(card);

    // CLICK EVENT
    card.addEventListener("click", () => flipCard(card));
});

// ===== FLIP FUNCTION =====

function flipCard(card){

    // Stop if board locked
    if(lockBoard) return;

    // Prevent double click
    if(card === firstCard) return;

    // Prevent clicking matched cards
    if(card.classList.contains("matched")) return;

    // Flip card
    card.classList.add("flip");

    // FIRST CARD
    if(!firstCard){

        firstCard = card;
        return;
    }

    // SECOND CARD
    secondCard = card;

    // Lock board temporarily
    lockBoard = true;

    // CHECK MATCH
    checkMatch();
}

// ===== CHECK MATCH =====

function checkMatch(){

    let isMatch =
        firstCard.dataset.emoji === secondCard.dataset.emoji;

    if(isMatch){

        disableCards();

    }else{

        unflipCards();
    }
}

// ===== MATCHED =====

function disableCards(){

    firstCard.classList.add("matched");
    secondCard.classList.add("matched");

    score++;
    matchedPairs++;

    scoreText.textContent = score;

    resetBoard();

    // WIN GAME
    if(matchedPairs === emojis.length){

        setTimeout(() => {

            winMessage.style.display = "block";

        }, 300);
    }
}

// ===== NOT MATCHED =====

function unflipCards(){

    setTimeout(() => {

        firstCard.classList.remove("flip");
        secondCard.classList.remove("flip");

        resetBoard();

    }, 700);
}

// ===== RESET =====

function resetBoard(){

    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

// ===== RESTART BUTTON =====

document
.getElementById("restart")
.addEventListener("click", () => {

    location.reload();

});