const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const echoEl = document.getElementById("echoes");
const movesEl = document.getElementById("moves");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restart");

const gridSize = 7;
const cellSize = canvas.width / gridSize;
const maxMoves = 40;
const maxEchoes = 3;

let player;
let exitCell;
let echoes;
let ghosts;
let moves;
let collected;
let gameState;

const colors = {
  grid: "#1f243d",
  player: "#f6c453",
  exit: "#6ed7a7",
  echo: "#6cb6ff",
  shadow: "#5b3b80",
  shadowGlow: "rgba(91, 59, 128, 0.4)",
};

const directions = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

function randomCell(exclusions = new Set()) {
  const options = [];
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = `${x},${y}`;
      if (!exclusions.has(key)) {
        options.push({ x, y });
      }
    }
  }
  return options[Math.floor(Math.random() * options.length)];
}

function resetGame() {
  player = { x: Math.floor(gridSize / 2), y: Math.floor(gridSize / 2) };
  moves = 0;
  collected = 0;
  ghosts = [];
  gameState = "playing";

  const excluded = new Set([`${player.x},${player.y}`]);
  exitCell = randomCell(excluded);
  excluded.add(`${exitCell.x},${exitCell.y}`);

  echoes = [];
  while (echoes.length < maxEchoes) {
    const next = randomCell(excluded);
    echoes.push(next);
    excluded.add(`${next.x},${next.y}`);
  }

  updateHud();
  draw();
}

function updateHud() {
  echoEl.textContent = String(collected);
  movesEl.textContent = String(moves);
  statusEl.textContent =
    gameState === "won"
      ? "Gewonnen!"
      : gameState === "lost"
      ? "Geen zetten meer."
      : "Speel!";
}

function drawCell(x, y, color, glow = null) {
  const padding = 6;
  const size = cellSize - padding * 2;
  const cx = x * cellSize + padding;
  const cy = y * cellSize + padding;

  if (glow) {
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 2, cy - 2, size + 4, size + 4);
  }

  ctx.fillStyle = color;
  ctx.fillRect(cx, cy, size, size);
}

function drawGrid() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = colors.grid;
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      ctx.fillRect(x * cellSize, y * cellSize, cellSize - 2, cellSize - 2);
    }
  }
}

function draw() {
  drawGrid();

  ghosts.forEach((ghost) => {
    drawCell(ghost.x, ghost.y, colors.shadow, colors.shadowGlow);
  });

  echoes.forEach((echo) => {
    drawCell(echo.x, echo.y, colors.echo);
  });

  drawCell(exitCell.x, exitCell.y, colors.exit);
  drawCell(player.x, player.y, colors.player);
}

function isBlocked(x, y) {
  return ghosts.some((ghost) => ghost.x === x && ghost.y === y);
}

function movePlayer(dx, dy) {
  if (gameState !== "playing") {
    return;
  }

  const nextX = player.x + dx;
  const nextY = player.y + dy;

  if (nextX < 0 || nextY < 0 || nextX >= gridSize || nextY >= gridSize) {
    return;
  }

  if (isBlocked(nextX, nextY)) {
    return;
  }

  ghosts.push({ x: player.x, y: player.y, ttl: 3 });
  player = { x: nextX, y: nextY };

  moves += 1;
  updateShadows();
  collectEcho();
  checkEnd();
  updateHud();
  draw();
}

function waitTurn() {
  if (gameState !== "playing") {
    return;
  }

  ghosts.push({ x: player.x, y: player.y, ttl: 3 });
  moves += 1;
  updateShadows();
  checkEnd();
  updateHud();
  draw();
}

function updateShadows() {
  ghosts = ghosts
    .map((ghost) => ({ ...ghost, ttl: ghost.ttl - 1 }))
    .filter((ghost) => ghost.ttl > 0);
}

function collectEcho() {
  const index = echoes.findIndex(
    (echo) => echo.x === player.x && echo.y === player.y
  );
  if (index >= 0) {
    echoes.splice(index, 1);
    collected += 1;
  }
}

function checkEnd() {
  if (moves >= maxMoves) {
    gameState = "lost";
    return;
  }

  if (collected === maxEchoes && player.x === exitCell.x && player.y === exitCell.y) {
    gameState = "won";
  }
}

restartBtn.addEventListener("click", resetGame);

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    waitTurn();
    return;
  }

  const direction = directions[event.key];
  if (!direction) {
    return;
  }

  movePlayer(direction.x, direction.y);
});

resetGame();
