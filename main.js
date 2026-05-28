const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 360;
canvas.height = 360;

const size = 3;
const cell = canvas.width / size;

// 正しい魔方陣（ロシュ魔方陣）
const magicSquare = [
  [8, 1, 6],
  [3, 5, 7],
  [4, 9, 2]
];

// -------------------------------
// ランダム変形（回転・反転）
// -------------------------------
function randomTransform(square) {
  let s = square.map(row => [...row]);
  const times = Math.floor(Math.random() * 4);
  for (let i = 0; i < times; i++) s = rotate90(s);
  if (Math.random() < 0.5) s = flipHorizontal(s);
  return s;
}

function rotate90(s) {
  return s[0].map((_, i) => s.map(row => row[i]).reverse());
}

function flipHorizontal(s) {
  return s.map(row => row.slice().reverse());
}

// -------------------------------
// パズル生成（各列に2つ数字＋1つ空欄）
// -------------------------------
function createPuzzle() {
  let s;
  let attempts = 0;
  const maxAttempts = 1000; // 無限ループ防止

  do {
    s = randomTransform(magicSquare);
    const blanks = new Set();

    // 各行に1つ空欄
    for (let y = 0; y < 3; y++) {
      blanks.add(`${y},${Math.floor(Math.random() * 3)}`);
    }

    // 各列に1つ空欄
    for (let x = 0; x < 3; x++) {
      blanks.add(`${Math.floor(Math.random() * 3)},${x}`);
    }

    // 斜め2本にも1つ空欄
    blanks.add(`${Math.floor(Math.random() * 3)},${Math.floor(Math.random() * 3)}`);
    blanks.add(`${Math.floor(Math.random() * 3)},${2 - Math.floor(Math.random() * 3)}`);

    // 空欄を反映
    for (const key of blanks) {
      const [y, x] = key.split(",").map(Number);
      s[y][x] = null;
    }

    attempts++;
    if (attempts > maxAttempts) {
      console.warn("条件を満たすパズルが生成できませんでした。");
      break;
    }
  } while (!isValidPuzzle(s));

  return s;
}

// -------------------------------
// 条件チェック（各ラインに2つ数字＋1つ空欄）
// -------------------------------
function isValidPuzzle(g) {
  const lines = [];

  for (let y = 0; y < 3; y++) lines.push(g[y]);
  for (let x = 0; x < 3; x++) lines.push([g[0][x], g[1][x], g[2][x]]);
  lines.push([g[0][0], g[1][1], g[2][2]]);
  lines.push([g[0][2], g[1][1], g[2][0]]);

  return lines.every(line => {
    const nums = line.filter(n => n !== null);
    return nums.length === 2; // 各ラインに2つ数字＋1つ空欄
  });
}

// 初期化
let grid = createPuzzle();

let isComplete = false;
let glow = 0;

// -------------------------------
// 描画
// -------------------------------
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#0ff";
  ctx.lineWidth = 3;

  for (let i = 1; i < size; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cell, 0);
    ctx.lineTo(i * cell, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * cell);
    ctx.lineTo(canvas.width, i * cell);
    ctx.stroke();
  }

  ctx.font = "48px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const val = grid[y][x];
      if (val !== null) {
        ctx.fillStyle = "#fff";
        ctx.fillText(val, x * cell + cell / 2, y * cell + cell / 2);
      }
    }
  }

  if (isComplete) {
    glow += 0.3;
    const alpha = Math.sin(glow) * 0.5 + 0.5;

    ctx.save();
    ctx.strokeStyle = `rgba(255,255,0,${alpha})`;
    ctx.shadowColor = "#ff0";
    ctx.shadowBlur = 25;
    ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
    ctx.restore();

    ctx.font = "bold 40px sans-serif";
    ctx.fillStyle = `rgba(255,255,0,${alpha})`;
    ctx.fillText("🎉 おめでとう！ 🎉", canvas.width / 2, canvas.height / 2);
  }
}

// -------------------------------
// 魔法陣チェック
// -------------------------------
function isMagicSquare() {
  const target = 15;

  if (!grid.flat().every(n => n !== null)) return false;

  const sums = [];

  for (let y = 0; y < size; y++) {
    sums.push(grid[y][0] + grid[y][1] + grid[y][2]);
  }

  for (let x = 0; x < size; x++) {
    sums.push(grid[0][x] + grid[1][x] + grid[2][x]);
  }

  sums.push(grid[0][0] + grid[1][1] + grid[2][2]);
  sums.push(grid[0][2] + grid[1][1] + grid[2][0]);

  return sums.every(s => s === target);
}

// -------------------------------
// クリック入力
// -------------------------------
canvas.addEventListener("click", (e) => {
  if (isComplete) return;

  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((e.clientX - rect.left) / cell);
  const y = Math.floor((e.clientY - rect.top) / cell);

  const num = prompt("数字を入力 (1〜9)");
  const n = Number(num);

  if (n >= 1 && n <= 9) {
    grid[y][x] = n;

    if (isMagicSquare()) {
      isComplete = true;
      animate();
    }

    draw();
  }
});

// -------------------------------
// アニメーションループ
// -------------------------------
function animate() {
  function loop() {
    if (!isComplete) return;
    draw();
    requestAnimationFrame(loop);
  }
  loop();
}

draw();
