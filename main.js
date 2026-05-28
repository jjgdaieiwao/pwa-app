const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 500;
canvas.height = 500;

const size = 5;
const cell = canvas.width / size;

// 5×5 魔方陣（合計 65）
const magicSquare = [
  [17,24, 1, 8,15],
  [23, 5, 7,14,16],
  [ 4, 6,13,20,22],
  [10,12,19,21, 3],
  [11,18,25, 2, 9]
];

// -------------------------------
// 固定セル管理
// -------------------------------
let fixedCells = Array.from({ length: size }, () => Array(size).fill(false));

function markFixedCells(grid) {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      fixedCells[y][x] = (grid[y][x] !== null); // null 以外は固定
    }
  }
}

// -------------------------------
// パズル生成（初期値固定・空欄だけランダム）
// -------------------------------
function createPuzzle() {
  let s = magicSquare.map(row => [...row]); // 初期値は固定
  let attempts = 0;
  const maxAttempts = 2000;

  let blanks;

  do {
    blanks = new Set();

    // --- 行に最低2つ空欄 ---
    for (let y = 0; y < size; y++) {
      while ([...blanks].filter(b => b.startsWith(`${y},`)).length < 2) {
        blanks.add(`${y},${Math.floor(Math.random() * size)}`);
      }
    }

    // --- 列に最低2つ空欄 ---
    for (let x = 0; x < size; x++) {
      while ([...blanks].filter(b => b.endsWith(`,${x}`)).length < 2) {
        blanks.add(`${Math.floor(Math.random() * size)},${x}`);
      }
    }

    // --- 斜め（左上→右下）---
    while ([...blanks].filter(b => {
      const [y, x] = b.split(",").map(Number);
      return y === x;
    }).length < 2) {
      const i = Math.floor(Math.random() * size);
      blanks.add(`${i},${i}`);
    }

    // --- 斜め（右上→左下）---
    while ([...blanks].filter(b => {
      const [y, x] = b.split(",").map(Number);
      return x === size - 1 - y;
    }).length < 2) {
      const i = Math.floor(Math.random() * size);
      blanks.add(`${i},${size - 1 - i}`);
    }

    // --- 空欄を反映 ---
    let g = magicSquare.map(row => [...row]);
    for (const key of blanks) {
      const [y, x] = key.split(",").map(Number);
      g[y][x] = null;
    }

    s = g;

    attempts++;
    if (attempts > maxAttempts) break;

  } while (!isValidPuzzle(s));

  return s;
}

// -------------------------------
// 条件チェック
// -------------------------------
function isValidPuzzle(g) {
  // 行
  for (let y = 0; y < size; y++) {
    if (g[y].filter(v => v === null).length < 2) return false;
  }

  // 列
  for (let x = 0; x < size; x++) {
    let blanks = 0;
    for (let y = 0; y < size; y++) {
      if (g[y][x] === null) blanks++;
    }
    if (blanks < 2) return false;
  }

  // 斜め
  let blanks1 = 0;
  for (let i = 0; i < size; i++) {
    if (g[i][i] === null) blanks1++;
  }
  if (blanks1 < 2) return false;

  let blanks2 = 0;
  for (let i = 0; i < size; i++) {
    if (g[i][size - 1 - i] === null) blanks2++;
  }
  if (blanks2 < 2) return false;

  return true;
}

// 初期化
let grid = createPuzzle();
markFixedCells(grid); // ←これが重要！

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
        ctx.fillStyle = fixedCells[y][x] ? "#0ff" : "#fff"; // 固定セルは色を変える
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

    ctx.font = "40px sans-serif";
    ctx.fillStyle = `rgba(255,255,0,${alpha})`;
    ctx.fillText("🎉 おめでとう！ 🎉", canvas.width / 2, canvas.height / 2);
  }
}

// -------------------------------
// 魔法陣チェック
// -------------------------------
function isMagicSquare() {
  const target = 65;

  if (!grid.flat().every(n => n !== null)) return false;

  const sums = [];

  // 行
  for (let y = 0; y < size; y++) {
    sums.push(grid[y].reduce((a,b)=>a+b,0));
  }

  // 列
  for (let x = 0; x < size; x++) {
    let s = 0;
    for (let y = 0; y < size; y++) s += grid[y][x];
    sums.push(s);
  }

  // 斜め
  sums.push(grid[0][0] + grid[1][1] + grid[2][2] + grid[3][3] + grid[4][4]);
  sums.push(grid[0][4] + grid[1][3] + grid[2][2] + grid[3][1] + grid[4][0]);

  return sums.every(s => s === target);
}

// -------------------------------
// クリック入力（CSSスケール補正版）
// -------------------------------
canvas.addEventListener("click", (e) => {
  if (isComplete) return;

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const x = Math.floor((e.clientX - rect.left) * scaleX / cell);
  const y = Math.floor((e.clientY - rect.top) * scaleY / cell);

  // ★ 初期値（固定セル）は変更禁止
  if (fixedCells[y][x]) {
    alert("このマスは変更できません");
    return;
  }

  const num = prompt("数字を入力 (1〜25)");
  const n = Number(num);

  if (n >= 1 && n <= 25) {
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
