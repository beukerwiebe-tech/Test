const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const lapEl = document.getElementById("lap");
const positionEl = document.getElementById("position");
const speedEl = document.getElementById("speed");
const statusEl = document.getElementById("status");

const keys = {};

const TRACK = {
  cx: canvas.width / 2,
  cy: canvas.height / 2,
  outerRx: 430,
  outerRy: 230,
  innerRx: 290,
  innerRy: 110,
  lanes: 4,
};

const totalLaps = 3;
let finished = false;

function createCar(name, color, lane, speed, isPlayer = false) {
  const progress = Math.random();
  return {
    name,
    color,
    lane,
    speed,
    progress,
    lap: 1,
    totalProgress: progress,
    x: 0,
    y: 0,
    angle: 0,
    isPlayer,
  };
}

const cars = [
  createCar("Jij", "#ef4444", 2, 0.00036, true),
  createCar("AI Blauw", "#3b82f6", 1, 0.00033),
  createCar("AI Geel", "#f59e0b", 3, 0.00034),
  createCar("AI Groen", "#22c55e", 0, 0.00032),
];

const player = cars[0];
player.progress = 0;
player.totalProgress = 0;

function laneRadius(lane) {
  const padding = 16 + lane * 30;
  return {
    rx: TRACK.outerRx - padding,
    ry: TRACK.outerRy - padding * 0.65,
  };
}

function toTrackPosition(car) {
  const { rx, ry } = laneRadius(car.lane);
  const t = car.progress * Math.PI * 2;
  const x = TRACK.cx + Math.cos(t) * rx;
  const y = TRACK.cy + Math.sin(t) * ry;
  const dx = -Math.sin(t) * rx;
  const dy = Math.cos(t) * ry;
  car.x = x;
  car.y = y;
  car.angle = Math.atan2(dy, dx);
}

function resetGame() {
  finished = false;
  statusEl.textContent = "Nieuwe race gestart!";

  cars.forEach((car, index) => {
    car.progress = index === 0 ? 0 : Math.random() * 0.9;
    car.totalProgress = car.progress;
    car.lap = 1;
    if (car.isPlayer) {
      car.speed = 0.0001;
      car.lane = 2;
    }
  });
}

function updateCars() {
  if (finished) return;

  const accelerate = keys.ArrowUp ? 0.000006 : 0;
  const brake = keys.ArrowDown ? 0.000008 : 0;
  const drag = 0.0000028;

  player.speed = Math.max(0.00008, Math.min(0.00062, player.speed + accelerate - brake - drag));

  if (keys.ArrowLeft) player.lane = Math.max(0, player.lane - 0.04);
  if (keys.ArrowRight) player.lane = Math.min(TRACK.lanes - 1, player.lane + 0.04);

  cars.forEach((car) => {
    if (!car.isPlayer) {
      const randomBoost = (Math.random() - 0.5) * 0.000006;
      car.speed = Math.max(0.00027, Math.min(0.00049, car.speed + randomBoost));
      car.lane += (Math.random() - 0.5) * 0.03;
      car.lane = Math.max(0, Math.min(TRACK.lanes - 1, car.lane));
    }

    car.progress += car.speed;

    if (car.progress >= 1) {
      car.progress -= 1;
      car.lap += 1;
      if (car.isPlayer) {
        lapEl.textContent = String(Math.min(totalLaps, car.lap));
      }
    }

    car.totalProgress = (car.lap - 1) + car.progress;
    toTrackPosition(car);
  });

  const sorted = [...cars].sort((a, b) => b.totalProgress - a.totalProgress);
  const playerPos = sorted.findIndex((c) => c === player) + 1;
  positionEl.textContent = String(playerPos);

  speedEl.textContent = String(Math.round(player.speed * 1000000));

  if (player.lap > totalLaps) {
    finished = true;
    statusEl.textContent = playerPos === 1 ? "Gewonnen! Daytona-kampioen!" : `Finish! Je werd ${playerPos}e.`;
  }
}

function drawTrack() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#166534";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#4b5563";
  ctx.beginPath();
  ctx.ellipse(TRACK.cx, TRACK.cy, TRACK.outerRx, TRACK.outerRy, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#166534";
  ctx.beginPath();
  ctx.ellipse(TRACK.cx, TRACK.cy, TRACK.innerRx, TRACK.innerRy, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 12]);
  for (let i = 1; i < TRACK.lanes; i += 1) {
    const { rx, ry } = laneRadius(i);
    ctx.beginPath();
    ctx.ellipse(TRACK.cx, TRACK.cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.setLineDash([]);
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(TRACK.cx + TRACK.outerRx, TRACK.cy - 55);
  ctx.lineTo(TRACK.cx + TRACK.outerRx, TRACK.cy + 55);
  ctx.stroke();
}

function drawCars() {
  cars.forEach((car) => {
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    ctx.fillStyle = car.color;
    ctx.fillRect(-15, -8, 30, 16);
    ctx.fillStyle = "#111827";
    ctx.fillRect(-7, -6, 14, 12);
    ctx.restore();
  });
}

function gameLoop() {
  updateCars();
  drawTrack();
  drawCars();
  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", (event) => {
  keys[event.key] = true;
  if (event.key === "r" || event.key === "R") {
    resetGame();
  }
});

window.addEventListener("keyup", (event) => {
  keys[event.key] = false;
});

resetGame();
gameLoop();
