// ==========================
// Game Variables
// ==========================

let turn = "X";
let isGameOver = false;

// ==========================
// Sounds
// ==========================

const audioTurn = new Audio("ting.mp3");
const gameover = new Audio("gameover.mp3");

// ==========================
// Start Game
// ==========================

function startGame() {

    document
        .getElementById("homeScreen")
        .style.display = "none";

    document
        .getElementById("gameScreen")
        .style.display = "block";

}

// ==========================
// Go Home
// ==========================

function goHome() {

    document
        .getElementById("gameScreen")
        .style.display = "none";

    document
        .getElementById("homeScreen")
        .style.display = "flex";

    resetGame();

}

// Make functions global
window.startGame = startGame;
window.goHome = goHome;

// ==========================
// Change Turn
// ==========================

function changeTurn() {

    return turn === "X"
        ? "0"
        : "X";

}

// ==========================
// Check Winner
// ==========================

function checkWin() {

    const boxtexts =
        document.getElementsByClassName("boxtext");

    const wins = [

        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],

        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],

        [0, 4, 8],
        [2, 4, 6]

    ];

    wins.forEach((e) => {

        if (

            boxtexts[e[0]].innerText !== ""

            &&

            boxtexts[e[0]].innerText ===
            boxtexts[e[1]].innerText

            &&

            boxtexts[e[1]].innerText ===
            boxtexts[e[2]].innerText

        ) {

            document.querySelector(".info")
                .innerText =
                boxtexts[e[0]].innerText + " Won 🎉";

            isGameOver = true;

            document
                .querySelector(".imgbox img")
                .style.width = "220px";

            gameover.play();

        }

    });

}

// ==========================
// Box Click Logic
// ==========================

const boxes =
    document.getElementsByClassName("box");

Array.from(boxes).forEach((box) => {

    const boxtext =
        box.querySelector(".boxtext");

    box.addEventListener("click", () => {

        if (

            boxtext.innerText === ""

            &&

            !isGameOver

        ) {

            boxtext.innerText = turn;

            audioTurn.play();

            checkWin();

            if (!isGameOver) {

                turn = changeTurn();

                document.querySelector(".info")
                    .innerText =
                    "Turn for " + turn;

            }

        }

    });

});

// ==========================
// Reset Game
// ==========================

function resetGame() {

    const boxtexts =
        document.querySelectorAll(".boxtext");

    boxtexts.forEach((element) => {

        element.innerText = "";

    });

    turn = "X";

    isGameOver = false;

    document.querySelector(".info")
        .innerText =
        "Turn for X";

    document
        .querySelector(".imgbox img")
        .style.width = "0";

}

// ==========================
// Reset Button
// ==========================

document
    .getElementById("reset")
    .addEventListener("click", resetGame);