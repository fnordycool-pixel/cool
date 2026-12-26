const SIZE = 5;
const LEVELS = 5;

const boardElement = document.querySelector("#board");
const movesElement = document.querySelector("#moves");
const bestElement = document.querySelector("#best");
const progressElement = document.querySelector("#progress");
const levelElement = document.querySelector("#levelNumber");
const messageElement = document.querySelector("#message");

let grid = [];
let moves = 0;
let level = 1;
let unlocked = Number(localStorage.getItem("puzzleUnlocked") || 1);
let best = JSON.parse(localStorage.getItem("puzzleBest") || "{}");

function setGridFromSeed(seed) {
  grid = Array(SIZE * SIZE).fill(false);
  let value = seed * 71 + 19;
  const presses = 5 + level * 2;

  for (let i = 0; i < presses; i++) {
    value = (value * 9301 + 49297) % 233280;
    toggle(value % (SIZE * SIZE), false);
  }

  if (grid.every((cell) => !cell)) toggle(12, false);
}

function toggle(index, countMove = true) {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  const positions = [index];

  if (row > 0) positions.push(index - SIZE);
  if (row < SIZE - 1) positions.push(index + SIZE);
  if (col > 0) positions.push(index - 1);
  if (col < SIZE - 1) positions.push(index + 1);

  positions.forEach((position) => {
    grid[position] = !grid[position];
  });

  if (countMove) moves++;
}

function render() {
  boardElement.replaceChildren();
  grid.forEach((isOn, index) => {
    const tile = document.createElement("button");
    tile.className = `tile${isOn ? " on" : ""}`;
    tile.type = "button";
    tile.setAttribute("aria-label", `Case ${Math.floor(index / SIZE) + 1}-${(index % SIZE) + 1}: ${isOn ? "allumée" : "éteinte"}`);
    tile.dataset.index = index;
    tile.addEventListener("click", () => play(index));
    boardElement.appendChild(tile);
  });
  movesElement.textContent = moves;
  levelElement.textContent = level;
  progressElement.textContent = `${Math.min(unlocked - 1, LEVELS)} / ${LEVELS}`;
  bestElement.textContent = best[level] ?? "—";
}

function play(index) {
  if (grid.every((cell) => !cell)) return;
  toggle(index);
  messageElement.textContent = "Continue : éteins toutes les lumières.";
  render();
  if (grid.every((cell) => !cell)) win();
}

function win() {
  if (!best[level] || moves < best[level]) {
    best[level] = moves;
    localStorage.setItem("puzzleBest", JSON.stringify(best));
  }

  if (level >= unlocked && level < LEVELS) {
    unlocked = level + 1;
    localStorage.setItem("puzzleUnlocked", unlocked);
  }

  if (level === LEVELS) {
    messageElement.textContent = `Terminé ! ${moves} coups pour cette grille finale.`;
  } else {
    messageElement.textContent = `Bravo ! Grille suivante dans un instant — ${moves} coups.`;
  }
  render();

  if (level < LEVELS) {
    setTimeout(() => {
      level++;
      newBoard();
    }, 1100);
  }
}

function newBoard() {
  moves = 0;
  setGridFromSeed(level);
  messageElement.textContent = "Appuie sur une case pour inverser sa ligne et sa colonne.";
  render();
}

function solveHint() {
  for (let i = 0; i < grid.length; i++) {
    const candidate = grid.slice();
    const before = candidate;
    const row = Math.floor(i / SIZE);
    const col = i % SIZE;
    const positions = [i];
    if (row > 0) positions.push(i - SIZE);
    if (row < SIZE - 1) positions.push(i + SIZE);
    if (col > 0) positions.push(i - 1);
    if (col < SIZE - 1) positions.push(i + 1);
    positions.forEach((position) => { before[position] = !before[position]; });
    if (before.every((cell) => !cell)) {
      const tile = boardElement.querySelector(`[data-index="${i}"]`);
      tile.classList.add("hint");
      messageElement.textContent = "La case dorée devrait être le prochain coup.";
      setTimeout(() => tile.classList.remove("hint"), 1600);
      return;
    }
  }

  for (let i = 0; i < grid.length; i++) {
    const probe = grid.slice();
    const row = Math.floor(i / SIZE);
    const col = i % SIZE;
    const positions = [i];
    if (row > 0) positions.push(i - SIZE);
    if (row < SIZE - 1) positions.push(i + SIZE);
    if (col > 0) positions.push(i - 1);
    if (col < SIZE - 1) positions.push(i + 1);
    positions.forEach((position) => { probe[position] = !probe[position]; });
    let remaining = probe.filter(Boolean).length;
    if (remaining < grid.filter(Boolean).length) {
      const tile = boardElement.querySelector(`[data-index="${i}"]`);
      tile.classList.add("hint");
      messageElement.textContent = "Essaie la case dorée : elle réduit les lumières.";
      setTimeout(() => tile.classList.remove("hint"), 1600);
      return;
    }
  }
}

document.querySelector("#newGame").addEventListener("click", newBoard);
document.querySelector("#hint").addEventListener("click", solveHint);

document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "r") newBoard();
});

newBoard();
