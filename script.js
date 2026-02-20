const form = document.getElementById("love-form");
const nameAInput = document.getElementById("name-a");
const nameBInput = document.getElementById("name-b");
const dobAInput = document.getElementById("dob-a");
const dobBInput = document.getElementById("dob-b");
const vibeInput = document.getElementById("vibe");
const goalInput = document.getElementById("goal");
const scoreValue = document.getElementById("score-value");
const scoreLabel = document.getElementById("score-label");
const pairName = document.getElementById("pair-name");
const resultMessage = document.getElementById("result-message");
const chips = document.getElementById("insight-chips");
const formError = document.getElementById("form-error");
const ring = document.querySelector(".ring-progress");
const randomFillBtn = document.getElementById("random-fill");
const shuffleVibeBtn = document.getElementById("shuffle-vibe");
const copyResultBtn = document.getElementById("copy-result");
const saveResultBtn = document.getElementById("save-result");
const shareLinkBtn = document.getElementById("share-link");
const historyList = document.getElementById("history-list");
const historyTemplate = document.getElementById("history-item-template");
const clearHistoryBtn = document.getElementById("clear-history");
const themeToggleBtn = document.getElementById("theme-toggle");
const dailyTip = document.getElementById("daily-tip");
const timeline = document.getElementById("timeline");
const statComm = document.getElementById("stat-comm");
const statTrust = document.getElementById("stat-trust");
const statSpark = document.getElementById("stat-spark");

const HISTORY_KEY = "velvet-hearts-history";
const THEME_KEY = "velvet-hearts-theme";
const ringLength = 2 * Math.PI * 95;
let memoryHistory = [];
let lastResult = null;

const tips = [
  "Plan a no-phone dinner and ask one deeper question each.",
  "Leave a short surprise note today—small gestures scale trust.",
  "Take a walk together and share one future dream each.",
  "Try the 5-minute rule: listen fully before replying.",
  "Celebrate one thing you admire about each other tonight.",
];

const samplePairs = [
  ["Shankar", "Sulekha"],
  ["Shibam", "Aditi"],
  ["Shankar", "Aditi"],
  ["Shibam", "Sulekha"],
  ["Aria", "Lucas"],
];

const tierMeta = [
  { min: 90, label: "Soulmate Sync", message: "Rare cosmic alignment. You two speak the same heart language." },
  { min: 75, label: "Magnetic Match", message: "Powerful chemistry with strong long-term potential." },
  { min: 55, label: "Sweet Potential", message: "A promising bond that grows with trust and communication." },
  { min: 35, label: "Curious Connection", message: "There is spark—explore it with patience and fun." },
  { min: 0, label: "Opposites in Orbit", message: "Different energies can still work with openness and effort." },
];

function normalize(value) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function hashString(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function scoreLove(nameA, nameB, vibe, goal) {
  const base = `${normalize(nameA)}|${normalize(nameB)}|${vibe}|${goal}`;
  const reverse = `${normalize(nameB)}|${normalize(nameA)}|${vibe}|${goal}`;
  const hash = (hashString(base) + hashString(reverse)) % 101;

  const lettersA = new Set(normalize(nameA).replace(/[^a-z]/g, ""));
  const lettersB = new Set(normalize(nameB).replace(/[^a-z]/g, ""));
  const overlap = [...lettersA].filter((l) => lettersB.has(l)).length;

  const vibeBoost = { balanced: 0, passionate: 4, playful: 2, calm: 1 }[vibe] ?? 0;
  const goalBoost = { fun: 1, growth: 2, longterm: 3, soul: 4 }[goal] ?? 0;

  const raw = Math.min(100, Math.max(5, hash + overlap * 2 + vibeBoost + goalBoost - 10));
  const score = Math.round(raw);
  return { score, overlap };
}

function getTier(score) {
  return tierMeta.find((tier) => score >= tier.min) || tierMeta[tierMeta.length - 1];
}

function renderScore(score) {
  const offset = ringLength - (score / 100) * ringLength;
  ring.style.strokeDasharray = `${ringLength}`;
  ring.style.strokeDashoffset = `${offset}`;

  const start = Number(scoreValue.textContent.replace("%", "")) || 0;
  const duration = 800;
  const startTime = performance.now();

  function tick(time) {
    const p = Math.min(1, (time - startTime) / duration);
    const eased = 1 - (1 - p) ** 3;
    const val = Math.round(start + (score - start) * eased);
    scoreValue.textContent = `${val}%`;
    if (p < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function setInsights({ score, overlap, vibe, goal }) {
  const tier = getTier(score);
  scoreLabel.textContent = tier.label;
  resultMessage.textContent = tier.message;

  chips.innerHTML = "";
  const tags = [
    `${overlap} shared letters`,
    `Vibe: ${vibe}`,
    `Goal: ${goal}`,
    score >= 70 ? "High chemistry" : "Growth potential",
  ];

  for (const tag of tags) {
    const chip = document.createElement("span");
    chip.textContent = tag;
    chips.appendChild(chip);
  }
}

function setStats(score) {
  const comm = Math.max(35, Math.min(99, score - 3));
  const trust = Math.max(30, Math.min(99, score + 2));
  const spark = Math.max(40, Math.min(99, score + 6));
  statComm.textContent = `${comm}%`;
  statTrust.textContent = `${trust}%`;
  statSpark.textContent = `${spark}%`;
}

function setTimeline(score) {
  const stages = [
    ["Week 1", score >= 60 ? "Strong first spark and easy conversation." : "Gentle start, focus on curiosity."],
    ["Month 1", score >= 70 ? "Shared rhythm starts forming naturally." : "Consistency builds confidence."],
    ["Month 3", score >= 75 ? "Trust deepens through shared routines." : "Open communication becomes key."],
  ];

  timeline.innerHTML = "";
  for (const [point, note] of stages) {
    const row = document.createElement("div");
    row.className = "timeline-item";
    row.innerHTML = `<span>${point}</span><p>${note}</p>`;
    timeline.appendChild(row);
  }
}

function setTip(seed) {
  const idx = hashString(seed) % tips.length;
  dailyTip.textContent = tips[idx];
}

function loadHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return memoryHistory;
  }
}

function saveHistory(items) {
  const trimmed = items.slice(0, 20);
  memoryHistory = trimmed;
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    formError.textContent = "Saved for this session only (local storage unavailable).";
  }
}

function renderHistory() {
  const items = loadHistory();
  historyList.innerHTML = "";

  if (items.length === 0) {
    historyList.innerHTML = '<li class="meta">No saved results yet.</li>';
    return;
  }

  for (const item of items) {
    const node = historyTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".names").textContent = `${item.nameA} + ${item.nameB}`;
    node.querySelector(".meta").textContent = `${item.tier} • ${item.vibe} • ${new Date(item.time).toLocaleString()}`;
    node.querySelector(".badge").textContent = `${item.score}%`;
    historyList.appendChild(node);
  }
}

function currentResult() {
  return lastResult;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.left = "-9999px";
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(helper);
    return ok;
  }
}

function toTitle(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function calculateAndRender() {
  formError.textContent = "";
  const nameA = nameAInput.value.trim();
  const nameB = nameBInput.value.trim();

  if (!nameA || !nameB) {
    formError.textContent = "Please fill in both names to calculate compatibility.";
    return;
  }

  const vibe = vibeInput.value;
  const goal = goalInput.value;
  const analysis = scoreLove(nameA, nameB, vibe, goal);
  const tier = getTier(analysis.score);
  lastResult = { nameA, nameB, vibe, goal, ...analysis, tier: tier.label };

  pairName.textContent = `${nameA} + ${nameB}`;
  renderScore(analysis.score);
  setInsights({ ...analysis, vibe: toTitle(vibe), goal: toTitle(goal) });
  setStats(analysis.score);
  setTimeline(analysis.score);
  setTip(`${nameA}|${nameB}|${vibe}|${goal}`);
  burstHearts(analysis.score >= 70 ? 28 : 16);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  calculateAndRender();
});

randomFillBtn.addEventListener("click", () => {
  const [a, b] = samplePairs[Math.floor(Math.random() * samplePairs.length)];
  nameAInput.value = a;
  nameBInput.value = b;
  calculateAndRender();
});

shuffleVibeBtn.addEventListener("click", () => {
  const vibes = ["balanced", "passionate", "playful", "calm"];
  const goals = ["fun", "growth", "longterm", "soul"];
  vibeInput.value = vibes[Math.floor(Math.random() * vibes.length)];
  goalInput.value = goals[Math.floor(Math.random() * goals.length)];
  formError.textContent = "Mood shuffled. Recalculate to see your updated profile.";
});

copyResultBtn.addEventListener("click", async () => {
  const result = currentResult();
  if (!result) {
    formError.textContent = "Calculate a result first, then copy it.";
    return;
  }

  const text = `💘 ${result.nameA} + ${result.nameB}: ${result.score}% (${result.tier}) | ${toTitle(result.vibe)} vibe`;
  const copied = await copyText(text);
  formError.textContent = copied ? "Copied to clipboard!" : "Could not access clipboard in this environment.";
});

shareLinkBtn.addEventListener("click", async () => {
  const result = currentResult();
  if (!result) {
    formError.textContent = "Calculate first to generate a share link.";
    return;
  }

  const params = new URLSearchParams({
    a: result.nameA,
    b: result.nameB,
    v: result.vibe,
    g: result.goal,
  });

  const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  const copied = await copyText(shareUrl);
  formError.textContent = copied ? "Share link copied!" : "Could not copy share link.";
});

saveResultBtn.addEventListener("click", () => {
  const result = currentResult();
  if (!result) {
    formError.textContent = "Calculate a result first, then save it.";
    return;
  }

  const items = loadHistory();
  items.unshift({
    nameA: result.nameA,
    nameB: result.nameB,
    score: result.score,
    tier: result.tier,
    vibe: toTitle(result.vibe),
    time: Date.now(),
  });
  saveHistory(items);
  renderHistory();
  formError.textContent = "Saved to history.";
});

clearHistoryBtn.addEventListener("click", () => {
  memoryHistory = [];
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    formError.textContent = "Session history cleared (local storage unavailable).";
  }
  renderHistory();
});

function applyTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
  themeToggleBtn.textContent = theme === "light" ? "🌞" : "🌙";
}

themeToggleBtn.addEventListener("click", () => {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

function initTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === "light" || stored === "dark") {
    applyTheme(stored);
    return;
  }

  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  applyTheme(prefersLight ? "light" : "dark");
}

function hydrateFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const a = params.get("a");
  const b = params.get("b");
  const v = params.get("v");
  const g = params.get("g");

  if (a) nameAInput.value = a;
  if (b) nameBInput.value = b;
  if (["balanced", "passionate", "playful", "calm"].includes(v)) vibeInput.value = v;
  if (["fun", "growth", "longterm", "soul"].includes(g)) goalInput.value = g;

  if (a && b) {
    calculateAndRender();
  }
}

const canvas = document.getElementById("fx-canvas");
const ctx = canvas.getContext("2d");
let hearts = [];

function resizeCanvas() {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

window.addEventListener("resize", resizeCanvas);

function burstHearts(count) {
  const x = window.innerWidth / 2;
  const y = window.innerHeight * 0.28;

  for (let i = 0; i < count; i += 1) {
    hearts.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 2.6,
      vy: -1 - Math.random() * 2.1,
      life: 70 + Math.random() * 30,
      size: 7 + Math.random() * 9,
      alpha: 1,
      hue: 320 + Math.random() * 40,
    });
  }
}

function drawHeart(x, y, size, alpha, hue) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 14, size / 14);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = `hsl(${hue}, 94%, 66%)`;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(0, -2, -9, -2, -9, 4);
  ctx.bezierCurveTo(-9, 8, -5, 11, 0, 14);
  ctx.bezierCurveTo(5, 11, 9, 8, 9, 4);
  ctx.bezierCurveTo(9, -2, 0, -2, 0, 4);
  ctx.fill();
  ctx.restore();
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  hearts = hearts.filter((h) => h.life > 0);

  for (const h of hearts) {
    h.x += h.vx;
    h.y += h.vy;
    h.vy += 0.02;
    h.life -= 1;
    h.alpha = Math.max(0, h.life / 100);
    drawHeart(h.x, h.y, h.size, h.alpha, h.hue);
  }

  requestAnimationFrame(animate);
}

resizeCanvas();
initTheme();
renderHistory();
hydrateFromQuery();
animate();