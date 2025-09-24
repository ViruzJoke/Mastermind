const colors = ["red", "green", "blue", "yellow", "purple", "orange"];
const codeLength = 4;
const maxGuesses = 10;

let secretCode = [];
let currentGuess = [];
let guessHistory = [];
let currentGuessRow;

const solutionDiv = document.getElementById("solution");
const guessesDiv = document.getElementById("guesses");
const colorSelectionDiv = document.getElementById("color-selection");
const checkButton = document.getElementById("check-button");
const restartButton = document.getElementById("restart-button");
const messageEl = document.getElementById("message");

function initGame() {
    secretCode = generateSecretCode();
    currentGuess = [];
    guessHistory = [];
    guessesDiv.innerHTML = '';
    messageEl.textContent = '';
    checkButton.disabled = false;

    // Hide solution
    solutionDiv.innerHTML = '';
    for (let i = 0; i < codeLength; i++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        cell.textContent = "?";
        solutionDiv.appendChild(cell);
    }

    createNewGuessRow();
}

function generateSecretCode() {
    const code = [];
    for (let i = 0; i < codeLength; i++) {
        const randomIndex = Math.floor(Math.random() * colors.length);
        code.push(colors[randomIndex]);
    }
    return code;
}

function createNewGuessRow() {
    if (guessHistory.length >= maxGuesses) {
        endGame(false);
        return;
    }
    currentGuess = [];
    const guessRow = document.createElement("div");
    guessRow.classList.add("row", "guess-row");

    const cellsContainer = document.createElement('div');
    cellsContainer.classList.add('row');

    for (let i = 0; i < codeLength; i++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        cell.addEventListener('click', () => handleCellClick(cell, i));
        cellsContainer.appendChild(cell);
    }
    guessRow.appendChild(cellsContainer);

    const feedbackContainer = document.createElement('div');
    feedbackContainer.classList.add('feedback');
    guessRow.appendChild(feedbackContainer);

    guessesDiv.appendChild(guessRow);
    currentGuessRow = guessRow;
}

function handleCellClick(cell, index) {
    // Simple implementation: allow cycling through colors on click
    const currentColorIndex = colors.indexOf(currentGuess[index]);
    const nextColorIndex = (currentColorIndex + 1) % colors.length;
    const newColor = colors[nextColorIndex];
    cell.style.backgroundColor = newColor;
    currentGuess[index] = newColor;
}

colorSelectionDiv.addEventListener('click', (e) => {
    if (e.target.classList.contains('color-box')) {
        const color = e.target.dataset.color;
        const firstEmptyCell = Array.from(currentGuessRow.querySelectorAll('.cell')).find(c => !c.style.backgroundColor);
        if (firstEmptyCell) {
            const cellIndex = Array.from(currentGuessRow.querySelectorAll('.cell')).indexOf(firstEmptyCell);
            firstEmptyCell.style.backgroundColor = color;
            currentGuess[cellIndex] = color;
        }
    }
});

function checkGuess() {
    if (currentGuess.length !== codeLength || currentGuess.some(c => !c)) {
        messageEl.textContent = "Please fill all circles in your guess.";
        return;
    }
    messageEl.textContent = "";

    const { blackPegs, whitePegs } = getFeedback(currentGuess, secretCode);

    renderFeedback(blackPegs, whitePegs);
    guessHistory.push(currentGuess);

    // Make current row unclickable
    const cells = currentGuessRow.querySelectorAll('.cell');
    cells.forEach(cell => cell.style.pointerEvents = 'none');

    if (blackPegs === codeLength) {
        endGame(true);
    } else {
        createNewGuessRow();
    }
}

function getFeedback(guess, code) {
    let blackPegs = 0;
    let whitePegs = 0;
    const codeCopy = [...code];
    const guessCopy = [...guess];

    // First pass for black pegs (correct color and position)
    for (let i = 0; i < codeLength; i++) {
        if (guessCopy[i] === codeCopy[i]) {
            blackPegs++;
            codeCopy[i] = null; // Mark as used
            guessCopy[i] = null;
        }
    }

    // Second pass for white pegs (correct color, wrong position)
    for (let i = 0; i < codeLength; i++) {
        if (guessCopy[i] !== null) {
            const codeIndex = codeCopy.indexOf(guessCopy[i]);
            if (codeIndex !== -1) {
                whitePegs++;
                codeCopy[codeIndex] = null; // Mark as used
            }
        }
    }

    return { blackPegs, whitePegs };
}

function renderFeedback(blackPegs, whitePegs) {
    const feedbackContainer = currentGuessRow.querySelector('.feedback');
    feedbackContainer.innerHTML = '';
    for (let i = 0; i < blackPegs; i++) {
        const peg = document.createElement('div');
        peg.classList.add('feedback-peg', 'black-peg');
        feedbackContainer.appendChild(peg);
    }
    for (let i = 0; i < whitePegs; i++) {
        const peg = document.createElement('div');
        peg.classList.add('feedback-peg', 'white-peg');
        feedbackContainer.appendChild(peg);
    }
}

function endGame(isWin) {
    checkButton.disabled = true;
    revealSolution();
    if (isWin) {
        messageEl.textContent = "Congratulations! You cracked the code!";
    } else {
        messageEl.textContent = `Game Over! You've used all ${maxGuesses} guesses.`;
    }
}

function revealSolution() {
    solutionDiv.innerHTML = '';
    for (let i = 0; i < codeLength; i++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        cell.style.backgroundColor = secretCode[i];
        solutionDiv.appendChild(cell);
    }
}

checkButton.addEventListener("click", checkGuess);
restartButton.addEventListener("click", initGame);

// Start the game
initGame();
