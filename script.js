// ================================
// Common Alert Function
// ================================

const showAlert = () => {
    alert(
        "Oops! These features aren't available right now.\nWe're working on updates — please check back soon!"
    );
};

// ================================
// Navbar Buttons & Links Alert
// ================================

document.querySelectorAll("a, button").forEach((element) => {

    element.addEventListener("click", (e) => {

        e.preventDefault();
        showAlert();

    });

});

// ================================
// Mobile Menu Toggle
// ================================

const menuToggle = document.querySelector(".menuToggle");
const navLinks = document.querySelector(".info");
const navButtons = document.querySelector(".btn");

menuToggle.addEventListener("click", () => {

    navLinks.classList.toggle("active");
    navButtons.classList.toggle("active");

});

// ================================
// Game Routes
// ================================

const gameRoutes = {

    ttt: "Tic-Tac-Toe/TicTacToe.html",

    typer: "Typing-Speed/TypeRacerPro.html",

    // Replaced Neon Catcher
    voidrunner: "Void-Runner/VoidRunner.html",

    clicking: "Clicking/ClickingTarget.html",

    snakes: "Snakes/snakes.html",

    shoot: "ShootOut/ShootOut.html",

    memory: "Memory/memory.html",

    // New Games
    mvcxi: "MVCXI/MVCXI.html",

    voidstrike: "Void-Strike/VoidStrike.html"

};

// ================================
// Game Card Click Routing
// ================================

Object.entries(gameRoutes).forEach(([className, filePath]) => {

    document.querySelectorAll(`.${className}`).forEach((card) => {

        card.addEventListener("click", () => {

            window.location.href = filePath;

        });

    });

});

// ================================
// Hover Glow Effect
// ================================

const gameCards = document.querySelectorAll(".games");

gameCards.forEach((card) => {

    card.addEventListener("mousemove", (e) => {

        const rect = card.getBoundingClientRect();

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.background = `
            radial-gradient(
                circle at ${x}px ${y}px,
                rgba(0, 255, 255, 0.18),
                rgba(15, 15, 35, 0.95) 55%
            )
        `;

    });

    card.addEventListener("mouseleave", () => {

        card.style.background = "rgba(15, 15, 35, 0.9)";

    });

});