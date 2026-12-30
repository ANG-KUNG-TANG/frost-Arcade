"use strict";
const $ = (id) => document.getElementById(id);
const paths = {
  heart:
    "M20.8 5.7a5.5 5.5 0 0 0-7.8 0L12 6.8l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6",
  shuffle:
    "M3 6h3q3 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3",
  play: "M6 4v16l14-8z",
  spark: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z",
  again: "M4 11a8 8 0 1 1 2 7M4 4v7h7",
  back: "M20 12H4m7-7-7 7 7 7",
  pause: "M8 5v14M16 5v14",
};
function icon(id) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="' +
    (id === "play" ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="' +
    (id === "pause" ? 4 : 2) +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[id] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((node) => (node.innerHTML = icon(node.dataset.icon)));
const genres = ["All", "Action", "Arcade", "Skill", "Strategy", "Puzzle"];
const accents = ["#71dfff", "#b79dff", "#ffda70", "#72fac7", "#ff91d5"];
let selected = "All",
  favoritesOnly = false;
let profile = { favorites: [], scores: {}, sound: true };
try {
  const saved = JSON.parse(localStorage.getItem("frost.v1"));
  if (saved && Array.isArray(saved.favorites) && saved.scores) profile = saved;
} catch {
  $("storage").textContent = "Storage unavailable. Session only.";
}
function save() {
  try {
    localStorage.setItem("frost.v1", JSON.stringify(profile));
  } catch {
    $("storage").textContent = "Storage unavailable. Session only.";
  }
}
let audio;
function wake() {
  try {
    if (!audio) audio = new AudioContext();
    if (audio.state === "suspended") audio.resume();
  } catch {}
}
window.frostSound = function (name) {
  if (!audio || !profile.sound) return;
  const [hz, end, duration] = {
    pick: [660, 1110, 0.08],
    shot: [480, 175, 0.08],
    hit: [160, 67, 0.16],
    win: [520, 1250, 0.3],
    tap: [365, 415, 0.055],
  }[name] || [400, 350, 0.05];
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime;
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.linearRampToValueAtTime(end, t + duration);
  gain.gain.setValueAtTime(0.105, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(t + duration);
};
function soundLabels() {
  for (const b of document.querySelectorAll(".sound")) {
    b.innerHTML = icon(profile.sound ? "sound" : "mute");
    b.setAttribute(
      "aria-label",
      (b.title = profile.sound ? "Mute sound" : "Enable sound"),
    );
    b.onclick = () => {
      wake();
      profile.sound = !profile.sound;
      save();
      soundLabels();
      frostSound("tap");
    };
  }
}
soundLabels();
const filters = $("filters");
for (const name of genres) {
  const btn = document.createElement("button");
  btn.textContent = name;
  btn.onclick = () => {
    selected = name;
    list();
  };
  filters.append(btn);
}
function list() {
  const query = $("query").value.toLowerCase().trim();
  $("library").textContent = favoritesOnly
    ? "Favorites"
    : query
      ? "Search results"
      : selected === "All"
        ? "Frost Arcade"
        : selected + " games";
  $("count").textContent = profile.favorites.length;
  $("saved").setAttribute("aria-pressed", favoritesOnly);
  for (const btn of filters.children)
    btn.setAttribute("aria-pressed", selected === btn.textContent);
  const grid = $("cards");
  grid.replaceChildren();
  games.forEach(({ name, category }, i) => {
    const fav = profile.favorites.includes(i),
      best = profile.scores[i] || 0;
    if (
      (favoritesOnly && !fav) ||
      (selected !== "All" && selected !== category) ||
      !(name + " " + category).toLowerCase().includes(query)
    )
      return;
    const card = document.createElement("article");
    card.className = "card";
    card.style.setProperty("--tone", accents[i % 5]);
    card.innerHTML =
      '<button class="launch"><img class="art" alt="" src="art/' +
      i +
      '.png"><span class="meta"><strong>' +
      name +
      "</strong><span>" +
      category +
      (best ? "<b>Best " + Number(best) + "</b>" : "") +
      '</span></span></button><button class="love" aria-pressed="' +
      fav +
      '" aria-label="Favorite ' +
      name +
      '">' +
      icon("heart") +
      "</button>";
    card.firstChild.onclick = () => openGame(i);
    card.lastChild.onclick = () => {
      profile.favorites = fav
        ? profile.favorites.filter((n) => n !== i)
        : [...profile.favorites, i];
      save();
      list();
      document
        .querySelector('[aria-label="Favorite ' + name + '"]')
        ?.focus({ preventScroll: true });
    };
    grid.append(card);
  });
  $("total").textContent = grid.childElementCount;
  document.querySelector(".empty").hidden = grid.childElementCount > 0;
  const none = favoritesOnly && !profile.favorites.length;
  $("message").textContent = none ? "No favorites yet" : "No matching games";
  $("tip").textContent = none
    ? "Use the heart on a game to save it here."
    : "Try another game title or category.";
}
$("reset").onclick = () => {
  selected = "All";
  favoritesOnly = false;
  $("query").value = "";
  list();
};
$("saved").onclick = () => {
  favoritesOnly = !favoritesOnly;
  selected = "All";
  $("query").value = "";
  list();
};
$("query").oninput = list;
$("start").onclick = () => openGame(0);
$("random").onclick = () => openGame(Math.floor(Math.random() * games.length));
list();

// Native controls remain accessible while WebAssembly loads in the background.
const dialog = $("arena"),
  surface = $("input"),
  pad = $("pad"),
  cover = document.querySelector(".cover");
const touch = () => matchMedia("(pointer:coarse)").matches || innerWidth <= 900;
const tips = [
  "Hold and drag on the field to throw. Use the arrows to dodge.",
  "Hold left or right to catch stars.",
  "Tap to serve. Drag across the field to steer the paddle.",
  "Tap a direction to turn. Avoid the walls.",
  "Tap two cards to reveal them.",
  "Use arrows to turn, jump and drop. Hold Fire to shoot.",
  "Hold left or right to guide each bounce.",
  "Tap left or right to change lanes.",
  "Hold arrows to walk through the maze.",
  "Tap tiles to flip their neighboring lights.",
  "Use the arrows and hold Fire to shoot.",
  "Tap the field to flap.",
  "Drag vertically on the field to move the paddle.",
  "Tap the arrows to push crates. Undo backs up one move.",
  "Tap an empty square to place your X.",
  "Turn left or right and hold Up for thrust. Hold Fire to shoot.",
  "Tap the field to drop a block.",
  "Tap where the ball should stop. The walls reflect your shot.",
  "Tap an arrow to hop one square.",
  "Tap to reveal. Toggle Flag before marking mines.",
  "Slide your finger around the center of the field.",
  "Tap once to jump and again for a double jump.",
  "Tap the targets. Avoid the imps.",
  "Tap a color on the right.",
  "After the stars flash, tap their tiles in order.",
  "Hold arrows to move. Fire is automatic.",
  "Hold Up to lift. Steer with left and right.",
  "Hold the field to lift the zone. Release to lower it.",
  "Tap a tile to rotate clockwise.",
  "Tap arrows to slide all tiles.",
];
let ready = false,
  failed = false,
  mode = "closed",
  index = 0,
  session = 0,
  score = 0,
  lastStatus = "",
  flag = false;
let engineTimeout,
  latestFrame = 0;
let keys = {},
  press = [],
  xy = [500, 250],
  held = false,
  left = false,
  right = false,
  moved = false,
  aimId = null;
function release() {
  keys = {};
  press = [];
  held = left = right = moved = false;
  aimId = null;
  pad
    .querySelectorAll(".pressed")
    .forEach((el) => el.classList.remove("pressed"));
}
function engine() {
  ready = false;
  failed = false;
  clearTimeout(engineTimeout);
  const frame = document.createElement("iframe");
  frame.src = "runtime.html";
  frame.title = "Game display";
  frame.tabIndex = -1;
  $("screen").replaceChildren(frame);
  if (dialog.open) watchLoad();
}
function watchLoad() {
  clearTimeout(engineTimeout);
  if (!ready && !failed)
    engineTimeout = setTimeout(() => {
      if (!ready) frostFail("Loading timed out");
    }, 75000);
}
window.frostReady = function () {
  clearTimeout(engineTimeout);
  ready = true;
  failed = false;
  showLoad();
  if (dialog.open && document.activeElement === dialog) $("go").focus();
};
window.frostFail = function (reason) {
  console.warn("Game runtime stopped", reason);
  clearTimeout(engineTimeout);
  ready = false;
  failed = true;
  if (mode === "play") pauseRound();
  showLoad();
};
function showLoad() {
  const go = $("go");
  go.disabled = !ready && !failed;
  go.textContent = failed
    ? "Retry download"
    : !ready
      ? "Loading…"
      : mode === "pause"
        ? "Resume"
        : mode === "end"
          ? "Play again"
          : "Play";
  $("load").textContent = failed
    ? "Could not load the game. Check your connection."
    : !ready
      ? "Loading Python and the games. First visit takes longer."
      : "";
  $("load").hidden = ready;
}
function controls() {
  pad.replaceChildren();
  flag = false;
  const all = [0, 3, 5, 8, 10, 13, 18, 25, 29],
    lr = [1, 6, 7],
    up = [15, 26];
  let actions = [];
  if (all.includes(index)) actions = ["left", "up", "down", "right"];
  if (lr.includes(index)) actions = ["left", "right"];
  if (up.includes(index)) actions = ["left", "up", "right"];
  if ([5, 10, 15].includes(index)) actions.push(index === 5 ? "f" : "space");
  if (index === 13) actions.push("u");
  if (index === 19) actions.push("flag");
  for (const code of actions) {
    const b = document.createElement("button");
    b.textContent = {
      left: "←",
      right: "→",
      up: "↑",
      down: "↓",
      space: "Fire",
      f: "Fire",
      u: "Undo",
      flag: "Flag",
    }[code];
    b.setAttribute(
      "aria-label",
      code.length > 2 && code !== "space" ? code : b.textContent,
    );
    if (["f", "u", "space", "flag"].includes(code)) b.className = "act";
    if (code === "flag") {
      b.setAttribute("aria-pressed", false);
      b.onclick = () => {
        flag = !flag;
        b.setAttribute("aria-pressed", flag);
      };
    } else {
      b.onpointerdown = (e) => {
        if (mode !== "play") return;
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        keys[e.pointerId] = code;
        press.push(code);
        b.classList.add("pressed");
      };
      b.onlostpointercapture =
        b.onpointerup =
        b.onpointercancel =
          (e) => {
            delete keys[e.pointerId];
            b.classList.remove("pressed");
          };
    }
    pad.append(b);
  }
}
function setHelp() {
  $("help").textContent = touch() ? tips[index] : games[index].keys;
}
addEventListener("resize", setHelp);
function stats() {
  $("score").textContent = score;
  $("best").textContent = profile.scores[trails.key()] || 0;
  $("status").textContent = lastStatus;
}
function openGame(i, level = 0, tour = false) {
  trails.select(i, level, tour);
  wake();
  release();
  index = i;
  mode = "intro";
  score = 0;
  lastStatus = games[i].category;
  $("title").textContent = games[i].name;
  $("poster").src = "art/" + i + ".png";
  $("heading").textContent = games[i].name;
  trails.intro();
  cover.hidden = false;
  $("pause").disabled = $("retry").disabled = true;
  controls();
  setHelp();
  stats();
  showLoad();
  if (!dialog.open) dialog.showModal();
  watchLoad();
  if (ready) $("go").focus();
  else dialog.focus();
}
function play(reset = false) {
  if (failed) {
    engine();
    openGame(index, trails.stage, trails.tour);
    return;
  }
  if (!ready) return;
  wake();
  release();
  if (reset || mode !== "pause") {
    trails.start();
    session++;
    score = 0;
    lastStatus = "";
    xy = [500, 250];
    controls();
    stats();
  }
  mode = "play";
  latestFrame = performance.now();
  cover.hidden = true;
  $("pause").disabled = $("retry").disabled = false;
  document.activeElement?.blur();
}
function pauseRound() {
  if (mode !== "play") return;
  release();
  mode = "pause";
  $("levels").hidden = $("advance").hidden = true;
  $("heading").textContent = "Paused";
  $("goal").textContent = trails.goal();
  cover.hidden = false;
  $("pause").disabled = true;
  showLoad();
}
function closeGame() {
  clearTimeout(engineTimeout);
  mode = "closed";
  release();
  playerScreen.exit();
  dialog.close();
  trails.draw();
  list();
}
$("back").onclick = closeGame;
dialog.oncancel = (e) => {
  e.preventDefault();
  if (playerScreen.active()) playerScreen.exit();
  else closeGame();
};
$("pause").onclick = pauseRound;
$("retry").onclick = () => play(true);
$("go").onclick = () => play();
window.addEventListener("blur", pauseRound);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseRound();
});
const keyMap = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right",
  KeyF: "f",
  Space: "space",
  KeyU: "u",
};
window.addEventListener("keydown", (e) => {
  if (!dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
  const code = e.code;
  if (code === "Escape") {
    e.preventDefault();
    closeGame();
    return;
  }
  if (mode !== "play" && ["Space", "Enter"].includes(code) && !e.repeat) {
    if (document.activeElement?.matches("button")) return;
    e.preventDefault();
    play();
    return;
  }
  if (["KeyP", "KeyR", "KeyM"].includes(code) && !e.repeat) {
    e.preventDefault();
    if (code === "KeyM") dialog.querySelector(".sound").click();
    if (code === "KeyR" && ready) play(true);
    if (code === "KeyP") {
      if (mode === "play") pauseRound();
      else if (mode === "pause") play();
    }
    return;
  }
  if (mode === "play" && keyMap[code]) {
    e.preventDefault();
    if (!e.repeat) {
      keys[code] = keyMap[code];
      press.push(keyMap[code]);
    }
  }
});
window.addEventListener("keyup", (e) => delete keys[e.code]);
function aim(e) {
  const r = surface.getBoundingClientRect();
  xy = [
    Math.min(999, Math.max(0, ((e.clientX - r.left) * 1000) / r.width)),
    Math.min(499, Math.max(0, ((e.clientY - r.top) * 500) / r.height)),
  ];
  moved = true;
}
surface.oncontextmenu = pad.oncontextmenu = (e) => e.preventDefault();
surface.onpointermove = (e) => {
  if (mode === "play" && (aimId === null || aimId === e.pointerId)) aim(e);
};
surface.onpointerdown = (e) => {
  if (mode !== "play" || aimId !== null) return;
  e.preventDefault();
  surface.setPointerCapture(e.pointerId);
  aimId = e.pointerId;
  aim(e);
  if (e.button === 2 || flag) right = true;
  else left = held = true;
};
surface.onpointerup =
  surface.onpointercancel =
  surface.onlostpointercapture =
    (e) => {
      if (aimId === e.pointerId) {
        aimId = null;
        held = false;
      }
    };
// The Python loop polls once per frame. Edge events survive a quick tap.
window.frostInput = () => {
  if (mode !== "play") return "";
  const frame = JSON.stringify({
    session,
    index,
    stage: trails.stage,
    keys: Object.values(keys),
    press,
    xy,
    pointer: [held, left, right, moved],
  });
  left = right = moved = false;
  press = [];
  return frame;
};
window.frostReport = (raw) => {
  const [id, points, status, result] = JSON.parse(raw);
  if (id !== session || mode !== "play") return;
  latestFrame = performance.now();
  if (score !== points || lastStatus !== status) {
    score = points;
    lastStatus = status;
    if (score > (profile.scores[trails.key()] || 0)) {
      profile.scores[trails.key()] = score;
      save();
    }
    stats();
  }
  if (result !== null) {
    mode = "end";
    release();
    cover.hidden = false;
    $("pause").disabled = true;
    $("heading").textContent =
      result === "Draw" ? "Draw" : result ? "You win!" : "Round over";
    $("goal").textContent =
      "Score " +
      score +
      "   ·   Personal best " +
      (profile.scores[trails.key()] || 0);
    trails.finish(result);
    showLoad();
  }
};
setInterval(() => {
  if (
    mode === "play" &&
    !document.hidden &&
    performance.now() - latestFrame > 12000
  )
    frostFail("No frames received");
}, 3000);
engine();
