// game.js

// ----- Level definitions -----
const LEVELS = [
  { name: "Named Colors", type: "named", colors: ["red", "blue", "green", "yellow", "purple", "orange", "pink"] },
  { name: "Hex Codes", type: "hex", colors: ["#FF5733", "#00FF00", "#3498DB", "#8E44AD", "#F1C40F", "#2ECC71"] },
  { name: "RGB", type: "rgb" },
  { name: "HSL", type: "hsl" }
];

let currentLevelIndex = 0;
let targetColor = null;
let score = 0;

const targetBox = document.getElementById("targetBox");
const targetDisplay = document.getElementById("targetDisplay");
const levelName = document.getElementById("levelName");
const scoreEl = document.getElementById("score");
const controls = document.getElementById("controls");
const nextBtn = document.getElementById("nextBtn");
const resetBtn = document.getElementById("resetBtn");
const hintEl = document.getElementById("hint");

// ----- Utils -----
const randItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const toRgb = () => `rgb(${randInt(0,255)}, ${randInt(0,255)}, ${randInt(0,255)})`;
const toHsl = () => `hsl(${randInt(0,360)}, ${randInt(40,100)}%, ${randInt(30,70)}%)`;

// ----- Setup a level -----
function setupLevel(index) {
  // cleanup
  targetBox.classList.remove("correct", "wrong");
  nextBtn.disabled = true;
  controls.innerHTML = "";

  const L = LEVELS[index];
  levelName.textContent = `Level: ${L.name}`;

  // Generate target color
  if (L.type === "named") targetColor = randItem(L.colors);
  else if (L.type === "hex") targetColor = randItem(L.colors);
  else if (L.type === "rgb") targetColor = toRgb();
  else if (L.type === "hsl") targetColor = toHsl();

  targetDisplay.textContent = targetColor;
  hintEl.textContent = "Hint: Use background-color!";

  // Render controls by level type
  if (L.type === "named" || L.type === "hex") {
    renderChoiceButtons(L);
  } else if (L.type === "rgb") {
    renderRgbSliders();
  } else if (L.type === "hsl") {
    renderHslSliders();
  }
}

// ----- Render choice buttons -----
function renderChoiceButtons(L) {
  const options = shuffleOptions(L.colors, targetColor);
  const row = document.createElement("div");
  row.className = "controls-row";
  options.forEach(color => {
    const btn = document.createElement("button");
    btn.textContent = color;
    btn.onclick = () => checkColor(color);
    row.appendChild(btn);
  });
  controls.appendChild(row);
}

function shuffleOptions(list, mustInclude) {
  const pool = [...list];
  if (!pool.includes(mustInclude)) pool.push(mustInclude);
  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(6, pool.length));
}

// ----- RGB sliders -----
function renderRgbSliders() {
  hintEl.textContent = "Adjust RGB sliders to match the target color.";
  const wrap = document.createElement("div");

  const r = slider("R", 0, 255);
  const g = slider("G", 0, 255);
  const b = slider("B", 0, 255);

  const preview = document.createElement("div");
  preview.style.height = "40px";
  preview.style.borderRadius = "8px";
  preview.style.border = "1px solid #2a2f4a";
  preview.style.marginTop = "8px";

  const applyBtn = document.createElement("button");
  applyBtn.className = "primary";
  applyBtn.textContent = "Apply";
  applyBtn.onclick = () => {
    const chosen = `rgb(${r.value()}, ${g.value()}, ${b.value()})`;
    preview.style.background = chosen;
    checkColor(chosen);
  };

  wrap.append(r.el, g.el, b.el, preview, applyBtn);
  controls.appendChild(wrap);
}

// ----- HSL sliders -----
function renderHslSliders() {
  hintEl.textContent = "Adjust Hue, Saturation, Lightness to match the target color.";
  const wrap = document.createElement("div");

  const h = slider("Hue", 0, 360);
  const s = slider("Saturation", 0, 100);
  const l = slider("Lightness", 0, 100);

  const preview = document.createElement("div");
  preview.style.height = "40px";
  preview.style.borderRadius = "8px";
  preview.style.border = "1px solid #2a2f4a";
  preview.style.marginTop = "8px";

  const applyBtn = document.createElement("button");
  applyBtn.className = "primary";
  applyBtn.textContent = "Apply";
  applyBtn.onclick = () => {
    const chosen = `hsl(${h.value()}, ${s.value()}%, ${l.value()}%)`;
    preview.style.background = chosen;
    checkColor(chosen);
  };

  wrap.append(h.el, s.el, l.el, preview, applyBtn);
  controls.appendChild(wrap);
}

// ----- Slider helper -----
function slider(labelText, min, max) {
  const el = document.createElement("div");
  const label = document.createElement("label");
  const input = document.createElement("input");
  label.textContent = `${labelText}: `;
  input.type = "range";
  input.min = min;
  input.max = max;
  input.value = Math.floor((min + max) / 2);

  const valueSpan = document.createElement("span");
  valueSpan.textContent = input.value;

  input.oninput = () => valueSpan.textContent = input.value;

  el.append(label, input, valueSpan);
  return {
    el,
    value: () => parseInt(input.value, 10)
  };
}

// ----- Check answer -----
function checkColor(chosen) {
  // Normalize spaces for rgb/hsl comparisons
  const normalize = (str) => str.replace(/\s+/g, '');
  const isCorrect = normalize(chosen) === normalize(targetColor);

  if (isCorrect) {
    targetBox.style.background = targetColor;
    targetBox.classList.remove("wrong");
    targetBox.classList.add("correct");
    score += 10;
    scoreEl.textContent = `Score: ${score}`;
    nextBtn.disabled = false;
    hintEl.textContent = "Great job! You matched the color.";
    celebrate();
  } else {
    targetBox.classList.remove("correct");
    targetBox.classList.add("wrong");
    hintEl.textContent = getHintForLevel();
  }
}

// ----- Hints by level -----
function getHintForLevel() {
  const type = LEVELS[currentLevelIndex].type;
  if (type === "named") return "Try a named CSS color like red, blue, green.";
  if (type === "hex") return "Hex codes start with # and use 0-9 and A-F.";
  if (type === "rgb") return "RGB uses 0–255 values: rgb(r, g, b).";
  if (type === "hsl") return "HSL: hue(0–360), saturation%, lightness%.";
}

// ----- Celebration animation -----
function celebrate() {
  // Simple pulse; you can add confetti later
  targetBox.animate([{ transform: 'scale(1.0)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1.0)' }], {
    duration: 400, iterations: 1
  });
}

// ----- Navigation -----
nextBtn.addEventListener("click", () => {
  currentLevelIndex = Math.min(currentLevelIndex + 1, LEVELS.length - 1);
  setupLevel(currentLevelIndex);
});

resetBtn.addEventListener("click", () => {
  score = 0; scoreEl.textContent = "Score: 0";
  currentLevelIndex = 0;
  setupLevel(currentLevelIndex);
});

// ----- Init -----
setupLevel(currentLevelIndex);
