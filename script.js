const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const statNameEl = document.getElementById("stat-name");
const progressEl = document.getElementById("progress-count");

const leftNameEl = document.getElementById("left-name");
const leftImgEl = document.getElementById("left-img");
const leftBgEl = document.getElementById("left-bg");
const leftLabelEl = document.getElementById("left-stat-label");
const leftValEl = document.getElementById("left-val");

const rightPanel = document.querySelector(".right-panel");
const rightNameEl = document.getElementById("right-name");
const rightImgEl = document.getElementById("right-img");
const rightBgEl = document.getElementById("right-bg");
const rightLabelEl = document.getElementById("right-stat-label");
const rightValEl = document.getElementById("right-val");
const actionMenu = document.getElementById("action-menu");
const rightReadout = document.getElementById("right-readout");

const startModal = document.getElementById("start-modal");
const posterWall = document.getElementById("poster-wall");
const startBestEl = document.getElementById("start-best");

const gameOverModal = document.getElementById("gameover-modal");
const modalTitleEl = document.getElementById("modal-title");
const modalMsgEl = document.getElementById("gameover-msg");
const finalScoreEl = document.getElementById("final-score");

let currentMode = "BOX OFFICE";
let pool = [];
let totalTitles = 0;
let leftMovie = null;
let rightMovie = null;

let bestScore = 0;
let locked = false;

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatValue(mode, val) {
  if (val == null) return "N/A";
  if (mode == "BOX OFFICE")
    return "$" + Math.round(val).toLocaleString("en-US");
  if (mode == "IMDB RATING") return val.toFixed(1);
  return Math.round(val) + "%";
}

function renderRound() {
  statNameEl.textContent = currentMode;
  progressEl.textContent = `${totalTitles - pool.length}/${totalTitles}`;

  leftNameEl.textContent = `${leftMovie.title} (${leftMovie.year})`;
  leftImgEl.src = leftMovie.poster;
  leftBgEl.style.backgroundImage = `url(${leftMovie.poster})`;
  leftLabelEl.textContent = currentMode;
  leftValEl.textContent = formatValue(
    currentMode,
    leftMovie.stats[currentMode],
  );

  rightNameEl.textContent = `${rightMovie.title} (${rightMovie.year})`;
  rightImgEl.src = rightMovie.poster;
  rightBgEl.style.backgroundImage = `url(${rightMovie.poster})`;
  rightLabelEl.textContent = currentMode;

  rightPanel.classList.remove("flash-win", "flash-loss");
  actionMenu.classList.remove("hidden");
  rightReadout.classList.add("hidden");
}

function initGame() {
  locked = true;
  score = 0;
  scoreEl.textContent = "0";
  gameOverModal.classList.add("hidden");

  bestScore = getSavedBest(currentMode);
  highScoreEl.textContent = bestScore;

  pool = shuffle(MCU_DATA.filter((m) => m.stats[currentMode] !== null));
  totalTitles = pool.length;

  leftMovie = pool.pop();
  rightMovie = pool.pop();

  renderRound();
  locked = false;
}

function showEndModal(isVictory) {
  finalScoreEl.textContent = score;

  if (isVictory) {
    modalTitleEl.textContent = "ANOTHER VICTORY FOR DOOM!";
    modalTitleEl.classList.add("victory");
  } else {
    modalTitleEl.textContent = "STREAK OVER!";
    modalTitleEl.classList.remove("victory");
  }
  gameOverModal.classList.remove("hidden");
}

function makeGuess(choice) {
  if (locked) return;
  locked = true;

  const leftVal = leftMovie.stats[currentMode];
  const rightVal = rightMovie.stats[currentMode];

  actionMenu.classList.add("hidden");
  rightValEl.textContent = formatValue(currentMode, rightVal);
  rightReadout.classList.remove("hidden");

  const won =
    (choice === "higher" && rightVal >= leftVal) ||
    (choice === "lower" && rightVal <= leftVal);

  rollNumber(rightVal, () => {
    if (won) {
      rightPanel.classList.add("flash-win");
      score++;
      scoreEl.textContent = score;

      if (score > bestScore) {
        bestScore = score;
        highScoreEl.textContent = bestScore;
        saveBest(currentMode, bestScore);
      }

      setTimeout(() => {
        if (pool.length === 0) {
          showEndModal(true);
          return;
        }
        leftMovie = rightMovie;
        rightMovie = pool.pop();
        renderRound();
        locked = false;
      }, 800);
    } else {
      rightPanel.classList.add("flash-loss");
      setTimeout(() => {
        showEndModal(false);
      }, 1100);
    }
  });
}

function buildPosterWall() {
  const posters = shuffle(MCU_DATA.filter((m) => m.poster)).slice(0, 18);
  posters.forEach((movie) => {
    const img = document.createElement("img");
    img.src = movie.poster;
    img.alt = "";
    posterWall.appendChild(img);
  });
}

function selectMode(btn) {
  document
    .querySelectorAll(".mode-tab")
    .forEach((tab) => tab.classList.remove("active"));
  btn.classList.add("active");
  currentMode = btn.dataset.mode;
  startBestEl.textContent = getSavedBest(currentMode);
}

function startGame() {
  startModal.classList.add("hidden");
  initGame();
}

function getSavedBest(mode) {
  return Number(localStorage.getItem("mcu_best_" + mode)) || 0;
}

function saveBest(mode, val) {
  localStorage.setItem("mcu_best_" + mode, val);
}

function backToMenu() {
  gameOverModal.classList.add("hidden");
  startBestEl.textContent = getSavedBest(currentMode);
  startModal.classList.remove("hidden");
}

function rollNumber(target, callback) {
  let step = 0;
  const steps = 18;
  const timer = setInterval(() => {
    step++;
    const current = (target / steps) * step;
    rightValEl.textContent = formatValue(currentMode, current);

    if (step >= steps) {
      clearInterval(timer);
      rightValEl.textContent = formatValue(currentMode, target);
      callback();
    }
  }, 28);
}

const clickSound = new Audio("BUTTONCLICK.mp3");

document.addEventListener("click", (e) => {
  if (e.target.closest("button")) {
    clickSound.currentTime = 0;
    clickSound.play();
  }
});
startBestEl.textContent = getSavedBest(currentMode);
buildPosterWall();
