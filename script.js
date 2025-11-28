let boxes = document.querySelectorAll(".box");
let resetBtn = document.querySelector("#reset-btn");
let newGameBtn = document.querySelector("#new-btn");
let msgContainer = document.querySelector(".msg-container");
let msg = document.querySelector("#msg");
let modeSelector = document.querySelector("#mode-selector");
let difficultySelector = document.querySelector("#difficulty-selector");
let mainGame = document.querySelector("main");
let turnIndicator = document.querySelector("#turn-indicator");
let singlePlayerBtn = document.querySelector("#single-player-btn");
let twoPlayerBtn = document.querySelector("#two-player-btn");
let easyBtn = document.querySelector("#easy-btn");
let mediumBtn = document.querySelector("#medium-btn");
let hardBtn = document.querySelector("#hard-btn");
let backBtn = document.querySelector("#back-btn");

let turnO = true; //playerX, playerO
let count = 0; //To Track Draw
let isSinglePlayer = false;
let gameActive = true;
let aiDifficulty = "medium"; // easy, medium, hard

const winPatterns = [
  [0, 1, 2],
  [0, 3, 6],
  [0, 4, 8],
  [1, 4, 7],
  [2, 5, 8],
  [2, 4, 6],
  [3, 4, 5],
  [6, 7, 8],
];

// Mode Selection
singlePlayerBtn.addEventListener("click", () => {
  isSinglePlayer = true;
  modeSelector.classList.add("hide");
  difficultySelector.classList.remove("hide");
});

twoPlayerBtn.addEventListener("click", () => {
  isSinglePlayer = false;
  startGame();
});

// Difficulty Selection
easyBtn.addEventListener("click", () => {
  aiDifficulty = "easy";
  difficultySelector.classList.add("hide");
  startGame();
});

mediumBtn.addEventListener("click", () => {
  aiDifficulty = "medium";
  difficultySelector.classList.add("hide");
  startGame();
});

hardBtn.addEventListener("click", () => {
  aiDifficulty = "hard";
  difficultySelector.classList.add("hide");
  startGame();
});

backBtn.addEventListener("click", () => {
  difficultySelector.classList.add("hide");
  modeSelector.classList.remove("hide");
});

const startGame = () => {
  modeSelector.classList.add("hide");
  mainGame.classList.remove("hide");
  resetGame();
};

const resetGame = () => {
  turnO = true;
  count = 0;
  gameActive = true;
  resetBtn.style.display = "block";
  enableBoxes();
  msgContainer.classList.add("hide");
  updateTurnIndicator();
};

const updateTurnIndicator = () => {
  if (isSinglePlayer) {
    if (turnO) {
      turnIndicator.innerText = "Your Turn (O)";
    } else {
      turnIndicator.innerText = "AI is thinking (X)...";
    }
  } else {
    if (turnO) {
      turnIndicator.innerText = "Player O's Turn";
    } else {
      turnIndicator.innerText = "Player X's Turn";
    }
  }
};

// AI Logic - Minimax Algorithm with Alpha-Beta Pruning
const getBestMove = () => {
  let bestScore = -Infinity;
  let move = 0;

  for (let i = 0; i < 9; i++) {
    if (boxes[i].innerText === "") {
      boxes[i].innerText = "X";
      let score = minimax(0, false, -Infinity, Infinity);
      boxes[i].innerText = "";

      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
};

const minimax = (depth, isMaximizing, alpha, beta) => {
  let result = checkWinnerQuiet();

  if (result === "X") return 10 - depth;
  if (result === "O") return depth - 10;
  if (result === "draw") return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (boxes[i].innerText === "") {
        boxes[i].innerText = "X";
        let score = minimax(depth + 1, false, alpha, beta);
        boxes[i].innerText = "";
        bestScore = Math.max(score, bestScore);
        alpha = Math.max(alpha, bestScore);
        if (beta <= alpha) break; // Alpha-beta pruning
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (boxes[i].innerText === "") {
        boxes[i].innerText = "O";
        let score = minimax(depth + 1, true, alpha, beta);
        boxes[i].innerText = "";
        bestScore = Math.min(score, bestScore);
        beta = Math.min(beta, bestScore);
        if (beta <= alpha) break; // Alpha-beta pruning
      }
    }
    return bestScore;
  }
};

const checkWinnerQuiet = () => {
  for (let pattern of winPatterns) {
    let pos1Val = boxes[pattern[0]].innerText;
    let pos2Val = boxes[pattern[1]].innerText;
    let pos3Val = boxes[pattern[2]].innerText;

    if (pos1Val !== "" && pos2Val !== "" && pos3Val !== "") {
      if (pos1Val === pos2Val && pos2Val === pos3Val) {
        return pos1Val;
      }
    }
  }

  let isBoardFull = true;
  for (let box of boxes) {
    if (box.innerText === "") {
      isBoardFull = false;
      break;
    }
  }

  if (isBoardFull) {
    return "draw";
  }

  return null;
};

const makeAIMove = () => {
  if (!isSinglePlayer || !gameActive) return;

  setTimeout(() => {
    if (gameActive && !turnO) {
      let bestMove;
      
      if (aiDifficulty === "easy") {
        // Easy: Random move
        bestMove = getRandomMove();
      } else if (aiDifficulty === "medium") {
        // Medium: 70% smart, 30% random
        bestMove = Math.random() < 0.7 ? getBestMove() : getRandomMove();
      } else {
        // Hard: Always best move
        bestMove = getBestMove();
      }

      let box = boxes[bestMove];

      box.innerText = "X";
      box.style.color = "#e74c3c";
      box.disabled = true;
      box.classList.add("placed");
      count++;
      turnO = true;

      let isWinner = checkWinner();
      if (count === 9 && !isWinner) {
        gameDraw();
      } else if (!isWinner) {
        updateTurnIndicator();
      }
    }
  }, 500);
};

const getRandomMove = () => {
  let emptyBoxes = [];
  for (let i = 0; i < 9; i++) {
    if (boxes[i].innerText === "") {
      emptyBoxes.push(i);
    }
  }
  return emptyBoxes[Math.floor(Math.random() * emptyBoxes.length)];
};

boxes.forEach((box) => {
  box.addEventListener("click", () => {
    if (!gameActive) return;

    if (isSinglePlayer && !turnO) return; // Don't allow player to click during AI turn

    if (turnO) {
      //playerO
      box.innerText = "O";
      box.style.color = "#1e90ff";
      turnO = false;
    } else {
      //playerX
      box.innerText = "X";
      box.style.color = "#e74c3c";
      turnO = true;
    }
    box.disabled = true;
    box.classList.add("placed");
    count++;

    let isWinner = checkWinner();

    if (count === 9 && !isWinner) {
      gameDraw();
    } else if (!isWinner && isSinglePlayer && !turnO) {
      updateTurnIndicator();
      makeAIMove();
    } else {
      updateTurnIndicator();
    }
  });
});

const gameDraw = () => {
  gameActive = false;
  msg.innerText = `Game was a Draw.`;
  msgContainer.classList.remove("hide");
  resetBtn.style.display = "none";
  disableBoxes();
};

const disableBoxes = () => {
  for (let box of boxes) {
    box.disabled = true;
  }
};

const enableBoxes = () => {
  for (let box of boxes) {
    box.disabled = false;
    box.innerText = "";
    box.style.color = "#000";
  }
};

const showWinner = (winner) => {
  gameActive = false;
  let winnerText = winner === "X" ? (isSinglePlayer ? "AI" : "Player X") : (isSinglePlayer ? "You" : "Player O");
  msg.innerText = `Congratulations, Winner is ${winnerText}`;
  msgContainer.classList.remove("hide");
  resetBtn.style.display = "none";
  disableBoxes();
};

const checkWinner = () => {
  for (let pattern of winPatterns) {
    let pos1Val = boxes[pattern[0]].innerText;
    let pos2Val = boxes[pattern[1]].innerText;
    let pos3Val = boxes[pattern[2]].innerText;

    if (pos1Val != "" && pos2Val != "" && pos3Val != "") {
      if (pos1Val === pos2Val && pos2Val === pos3Val) {
        showWinner(pos1Val);
        return true;
      }
    }
  }
};

newGameBtn.addEventListener("click", () => {
  modeSelector.classList.remove("hide");
  difficultySelector.classList.add("hide");
  mainGame.classList.add("hide");
  msgContainer.classList.add("hide");
});

resetBtn.addEventListener("click", resetGame);