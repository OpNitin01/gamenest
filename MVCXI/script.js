// ==========================
// PLAYER DATA
// ==========================

const playerData = {

    odi: [],

    test: [],

    t20i: []

};

// ==========================
// GAME STATE
// ==========================

let gameState = {

    currentFormat: "",

    playerSquad: [],

    computerSquad: [],

    userKaudi: 10000000,

    computerKaudi: 10000000,

    currentPlayer: null,

    currentBid: 0,

    auctionActive: false,

    userHasBid: false,

    computerHasBid: false,

    computerTargetBid: 0

};

let playerQueue = [];

// ==========================
// LOAD
// ==========================

document.addEventListener(
    "DOMContentLoaded",
    async function () {

        setupEventListeners();

        await loadPlayers();

    }
);

// ==========================
// LOAD TXT FILES
// ==========================

async function loadPlayers() {

    playerData.odi =
        await fetchPlayers("odi.txt");

    playerData.test =
        await fetchPlayers("test.txt");

    playerData.t20i =
        await fetchPlayers("t20i.txt");

}

async function fetchPlayers(file) {

    try {

        const response =
            await fetch(file);

        const text =
            await response.text();

        return parsePlayers(text);

    }

    catch {

        return [];

    }

}

// ==========================
// PARSE PLAYERS
// ==========================

function parsePlayers(text) {

    const lines =
        text.split("\n");

    const players = [];

    lines.forEach(
        (line, index) => {

            if (!line.includes(":")) {

                return;

            }

            const parts =
                line.split(":");

            const name =
                parts[0].trim();

            const rating =
                parseFloat(parts[1]);

            if (

                !name ||
                isNaN(rating)

            ) {

                return;

            }

            let role = "";

            // FIRST 25
            // BATTERS

            if (index < 25) {

                role = "Batter";

            }

            // NEXT 25
            // FAST BOWLERS

            else if (index < 50) {

                role =
                    "Fast Bowler";

            }

            // NEXT 15
            // ALL ROUNDERS

            else if (index < 65) {

                role =
                    "All Rounder";

            }

            // LAST 15
            // SPINNERS

            else {

                role =
                    "Spinner";

            }

            players.push({

                name,

                rating,

                role

            });

        }
    );

    return players;

}

// ==========================
// EVENTS
// ==========================

function setupEventListeners() {

    document
        .querySelectorAll(
            ".format-card"
        )
        .forEach(card => {

            card.addEventListener(
                "click",
                function () {

                    startGame(
                        this.dataset.format
                    );

                }
            );

        });

}

// ==========================
// START GAME
// ==========================

function startGame(format) {

    gameState.currentFormat =
        format;

    gameState.playerSquad = [];

    gameState.computerSquad = [];

    gameState.userKaudi =
        10000000;

    gameState.computerKaudi =
        10000000;

    document.querySelector(
        ".hero"
    ).style.display = "none";

    document.querySelector(
        ".formats-section"
    ).style.display = "none";

    document.querySelector(
        ".how-to-play"
    ).style.display = "none";

    document.querySelector(
        ".about"
    ).style.display = "none";

    document.querySelector(
        ".game-container"
    ).style.display = "block";

    generateQueue(format);

    nextPlayer();

}

// ==========================
// GENERATE QUEUE
// ==========================

function generateQueue(format) {

    const allPlayers =

        [...playerData[format]];

    shuffleArray(allPlayers);

    // NO REPEATED PLAYERS

    playerQueue =
        allPlayers;

}

// ==========================
// SHUFFLE
// ==========================

function shuffleArray(array) {

    for (

        let i =
        array.length - 1;

        i > 0;

        i--

    ) {

        const j =
            Math.floor(
                Math.random() *
                (i + 1)
            );

        [array[i], array[j]] =

        [array[j], array[i]];

    }

}

// ==========================
// NEXT PLAYER
// ==========================

function nextPlayer() {

    if (

        playerQueue.length === 0 ||

        (
            gameState.playerSquad
            .length >= 15 &&

            gameState.computerSquad
            .length >= 15
        )

    ) {

        endAuction();

        return;

    }

    gameState.currentPlayer =
        playerQueue.shift();

    gameState.currentBid =
        getOpeningBid(
            gameState.currentPlayer
            .rating
        );

    gameState.auctionActive =
        true;

    gameState.userHasBid =
        false;

    gameState.computerHasBid =
        false;

    // FIXED COMPUTER LIMIT

    gameState.computerTargetBid =

        getComputerMaxBid(
            gameState.currentPlayer
            .rating
        );

    updateAuctionUI();

}

// ==========================
// OPENING BID
// ==========================

function getOpeningBid(rating) {

    if (rating >= 8) {

        return 200000;

    }

    if (rating >= 5) {

        return 100000;

    }

    return 50000;

}

// ==========================
// UPDATE UI
// ==========================

function updateAuctionUI() {

    const player =
        gameState.currentPlayer;

    document.getElementById(
        "auctionInfo"
    ).innerHTML = `

        <div class="current-player">

            ${player.name}

        </div>

        <div class="player-role">

            ${player.role}

        </div>

        <div class="current-bid">

            ${formatKaudi(
                gameState.currentBid
            )}

        </div>

        <button
            class="bid-btn"
            onclick="userBid()"
        >

            Go For It!

        </button>

        <button
            class="pass-btn"
            onclick="userPass()"
        >

            PASS

        </button>

    `;

    updateSquads();

}

// ==========================
// USER BID
// ==========================

function userBid() {

    if (!gameState.auctionActive) {

        return;

    }

    const increment =
        getIncrement(
            gameState.currentBid
        );

    const nextBid =
        gameState.currentBid +
        increment;

    // CHECK ONLY

    if (

        nextBid >
        gameState.userKaudi

    ) {

        showNotification(
            "Not enough Kaudi!"
        );

        return;

    }

    gameState.currentBid =
        nextBid;

    gameState.userHasBid =
        true;

    updateAuctionUI();

    setTimeout(
        computerDecision,
        1200
    );

}

// ==========================
// USER PASS
// ==========================

function userPass() {

    if (!gameState.auctionActive) {

        return;

    }

    // COMPUTER ALREADY BID
    // MUST TAKE PLAYER

    if (

        gameState.computerHasBid

    ) {

        givePlayerToComputer();

        return;

    }

    // CHANCE OF UNSOLD

    const releaseChance =
        Math.random();

    if (releaseChance < 0.40) {

        showNotification(

            `${gameState.currentPlayer.name}
            UNSOLD`

        );

        setTimeout(
            nextPlayer,
            1200
        );

        return;

    }

    computerBid();

}

// ==========================
// COMPUTER DECISION
// ==========================

function computerDecision() {

    if (!gameState.auctionActive) {

        return;

    }

    const increment =
        getIncrement(
            gameState.currentBid
        );

    const nextBid =
        gameState.currentBid +
        increment;

    // STRICT CRITERIA

    if (

        nextBid >
        gameState.computerTargetBid

    ) {

        givePlayerToUser();

        return;

    }

    // RANDOM PASS
    // ONLY BEFORE FIRST BID

    const randomPass =
        Math.random();

    if (

        randomPass < 0.25 &&

        !gameState.computerHasBid

    ) {

        givePlayerToUser();

        return;

    }

    computerBid();

}

// ==========================
// COMPUTER BID
// ==========================

function computerBid() {

    // COMPUTER SQUAD FULL

    if (

        gameState.computerSquad.length >= 15

    ) {

        document.getElementById(
            "auctionInfo"
        ).innerHTML = `

            <div class="current-player">

                ${gameState.currentPlayer.name}

            </div>

            <div class="player-role">

                ${gameState.currentPlayer.role}

            </div>

            <div class="current-bid">

                Base Price :
                ${formatKaudi(
                    gameState.currentBid
                )}

            </div>

            <h3 style="
                margin-top:20px;
                color:#00ffcc;
            ">

                Computer Squad Completed

            </h3>

            <p style="
                margin-top:10px;
                font-size:14px;
            ">

                You can buy this player
                at base price if you want.

            </p>

            <button
                class="bid-btn"
                onclick="givePlayerToUser()"
            >

                BUY PLAYER

            </button>

            <button
                class="pass-btn"
                onclick="skipUnsold()"
            >

                SKIP

            </button>

        `;

        return;

    }

    // USER SQUAD FULL

    if (

        gameState.playerSquad.length >= 15

    ) {

        givePlayerToComputer();

        return;

    }

    const increment =
        getIncrement(
            gameState.currentBid
        );

    const nextBid =
        gameState.currentBid +
        increment;

    if (

        nextBid >
        gameState.computerTargetBid

    ) {

        if (

            gameState.userHasBid

        ) {

            givePlayerToUser();

        }

        else {

            showNotification(

                `${gameState.currentPlayer.name}
                UNSOLD`

            );

            setTimeout(
                nextPlayer,
                1200
            );

        }

        return;

    }

    if (

        nextBid >
        gameState.computerKaudi

    ) {

        givePlayerToUser();

        return;

    }

    gameState.currentBid =
        nextBid;

    gameState.computerHasBid =
        true;

    updateAuctionUI();

}

// ==========================
// COMPUTER MAX BID
// ==========================

function getComputerMaxBid(rating) {

    // ABOVE 8
    // 12L - 20L

    if (rating >= 8) {

        return randomBetween(
            1200000,
            2000000
        );

    }

    // ABOVE 5
    // 7L - 12L

    if (rating >= 5) {

        return randomBetween(
            700000,
            1200000
        );

    }

    // BELOW 5
    // TILL 5L

    return 500000;

}

// ==========================
// RANDOM
// ==========================

function randomBetween(min, max) {

    return Math.floor(

        Math.random() *
        (max - min + 1)

    ) + min;

}

// ==========================
// BID INCREMENT
// ==========================

function getIncrement(bid) {

    // BELOW 4L
    // +20K

    if (bid < 400000) {

        return 20000;

    }

    // 4L AND ABOVE
    // +25K

    return 25000;

}

// ==========================
// GIVE PLAYER
// ==========================

function givePlayerToUser() {

    if (

        gameState.playerSquad
        .length >= 15

    ) {

        showNotification(
            "Your squad is full!"
        );

        setTimeout(
            nextPlayer,
            1000
        );

        return;

    }

    // MONEY DEDUCTED HERE

    gameState.userKaudi -=
        gameState.currentBid;

    gameState.playerSquad.push({

        ...gameState.currentPlayer,

        boughtFor:
            gameState.currentBid

    });

    showNotification(

        `${gameState.currentPlayer.name}
        joined YOUR squad`

    );

    setTimeout(
        nextPlayer,
        1400
    );

}

function givePlayerToComputer() {

    if (

        gameState.computerSquad
        .length >= 15

    ) {

        showNotification(
            "Computer squad is full!"
        );

        setTimeout(
            nextPlayer,
            1000
        );

        return;

    }

    // MONEY DEDUCTED HERE

    gameState.computerKaudi -=
        gameState.currentBid;

    gameState.computerSquad.push({

        ...gameState.currentPlayer,

        boughtFor:
            gameState.currentBid

    });

    showNotification(

        `${gameState.currentPlayer.name}
        joined COMPUTER squad`

    );

    setTimeout(
        nextPlayer,
        1400
    );

}
function skipUnsold() {

    showNotification(

        `${gameState.currentPlayer.name}
        UNSOLD`

    );

    setTimeout(
        nextPlayer,
        1200
    );

}

// ==========================
// UPDATE SQUADS
// ==========================

function updateSquads() {

    document.getElementById(
        "userKaudi"
    ).textContent =

    formatKaudi(
        gameState.userKaudi
    );

    document.getElementById(
        "computerKaudi"
    ).textContent =

    formatKaudi(
        gameState.computerKaudi
    );

    // USER

    document.getElementById(
        "userSquadList"
    ).innerHTML =

    gameState.playerSquad.map(
        player => `

        <div class="player-card">

            <strong>

                ${player.name}

            </strong>

            <br>

            ${player.role}

            <br>

            ${formatKaudi(
                player.boughtFor
            )}

        </div>

    `
    ).join("");

    // COMPUTER

    document.getElementById(
        "computerSquadList"
    ).innerHTML =

    gameState.computerSquad.map(
        player => `

        <div class="player-card">

            <strong>

                ${player.name}

            </strong>

            <br>

            ${player.role}

            <br>

            ${formatKaudi(
                player.boughtFor
            )}

        </div>

    `
    ).join("");

}

// ==========================
// FORMAT
// ==========================

function formatKaudi(amount) {

    return (
        amount / 100000
    ).toFixed(1) + "L";

}

// ==========================
// NOTIFICATION
// ==========================

function showNotification(text) {

    const box =
        document.getElementById(
            "notification"
        );

    box.textContent = text;

    box.style.display = "block";

    setTimeout(
        function () {

            box.style.display =
                "none";

        },
        2000
    );

}

// ==========================
// END AUCTION
// ==========================

function endAuction() {

    const userAvg =
        calculateAverage(
            gameState.playerSquad
        );

    const compAvg =
        calculateAverage(
            gameState.computerSquad
        );

    let result = "";

    if (userAvg > compAvg) {

        result =
            "YOU WIN 🎉";

    }

    else if (
        compAvg > userAvg
    ) {

        result =
            "COMPUTER WINS 💻";

    }

    else {

        result =
            "MATCH DRAW 🤝";

    }

    document.getElementById(
        "auctionInfo"
    ).innerHTML = `

        <h2>

            Auction Complete

        </h2>

        <br>

        <h1>

            ${result}

        </h1>

        <br>

        <p>

            Your Avg :
            ${userAvg.toFixed(2)}

        </p>

        <p>

            Computer Avg :
            ${compAvg.toFixed(2)}

        </p>

        <br>

        <button
            class="bid-btn"
            onclick="location.reload()"
        >

            PLAY AGAIN

        </button>

    `;

}

// ==========================
// AVERAGE
// ==========================

function calculateAverage(team) {

    if (team.length === 0) {

        return 0;

    }

    let total = 0;

    team.forEach(player => {

        total += player.rating;

    });

    return total / team.length;

}