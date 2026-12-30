"use strict";
const trails = (() => {
  const levels = ["Standard", "Summit", "Aurora"];
  const regions = [
    ["Glacier Pass", "Action", "#164076", "#79dfff", "#316aa2"],
    ["Moonlit Pines", "Arcade", "#332d72", "#d1b0ff", "#6960a4"],
    ["Sunset Ridge", "Skill", "#874058", "#ffd683", "#a85471"],
    ["Emerald Lake", "Strategy", "#13435c", "#77ffce", "#238e87"],
    ["Crystal Isles", "Puzzle", "#542e76", "#ffabe0", "#885896"],
  ];
  const book = (profile.expedition ??= {
    stars: {},
    zone: 0,
    streak: 0,
    tours: 0,
  });
  let zone = book.zone,
    stage = 0,
    tour = false;
  const key = (i = index, l = stage) => (l ? i + "." + l : i);
  const has = (i, l) => !!book.stars[key(i, l)];
  const count = (i) => levels.filter((_, l) => has(i, l)).length;
  const ids = (z) => Array.from({ length: 6 }, (_, n) => z + n * 5);
  function day() {
    const d = new Date();
    return Math.floor(
      Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
    );
  }
  function objectives(i, l) {
    const base = games[i].goal;
    if (!l) return base;
    return [
      base + " Shots +" + 30 * l + " px/s.",
      base + " " + (24 + 5 * l) + "% imps.",
      base.replace("40", 40 + 10 * l),
      base + " Step −" + 15 * l + " ms.",
      base + " " + (0.76 - 0.17 * l).toFixed(2) + "s reveals.",
      base + " Patrol speed +" + 16 * l + ".",
      base.replace("150", 150 + 50 * l),
      base + " Traffic speed +" + 38 * l + ".",
      base.replace("three", 3 + l),
      base + " " + (6 + l * 3) + " starting flips.",
      base + " Raider speed +" + 20 * l + ".",
      base + " Gates every " + (1.48 - 0.11 * l).toFixed(2) + "s.",
      base + " CPU speed +" + 25 * l + ".",
      base + (l === 1 ? " Mirrored docks." : " Inverted docks."),
      base + " CPU block " + (l === 1 ? 94 : 100) + "%.",
      base + " " + (5 + l) + " starting rocks.",
      base + " " + (300 - l * 40) + " px blocks.",
      base.replace("nine", 9 - l),
      base + " Cars +" + 23 * l + " px/s.",
      base.replace("83", 83 - l * 3),
      base + " Speed +" + 13 * l + ".",
      base + " Speed +" + 45 * l + ".",
      base + " " + (1.65 - 0.25 * l).toFixed(2) + "s targets.",
      base.replace("19", 19 - l),
      base.replace("eight", 8 + l),
      base.replace("30", 30 + l * 5),
      base + " " + (9 - l) + " fuel.",
      base.replace("32", 32 - 3 * l),
      base + (l === 1 ? " West source." : " Corner source."),
      base.replace("192", 192 * 2 ** l),
    ][i];
  }
  const trophies = () => {
    const earned = Object.keys(book.stars).length;
    return [
      ["First tracks", earned > 0, "Win one stage"],
      ["Trailblazer", games.every((_, i) => has(i, 0)), "30 Standard wins"],
      ["Aurora club", games.some((_, i) => has(i, 2)), "Beat an Aurora stage"],
      ["Regular", book.record >= 3, "Three daily wins in a row"],
      ["Explorer", book.tours > 0, "Finish a relay"],
      ["Peak collector", earned === 90, "All 90 medals"],
      ...regions.map(([name], z) => [
        name,
        ids(z).every((i) => has(i, 0)),
        "Six Standard wins",
      ]),
    ];
  };
  const small = matchMedia("(max-width:700px)");
  const wide = [
    [10, 58],
    [26, 30],
    [42, 56],
    [58, 29],
    [74, 55],
    [90, 29],
  ];
  const narrow = [
    [18, 23],
    [50, 23],
    [82, 23],
    [82, 67],
    [50, 67],
    [18, 67],
  ];
  function landscape(points) {
    const c = $("terrain"),
      g = c.getContext("2d"),
      w = (c.width = small.matches ? 300 : 600),
      h = (c.height = small.matches ? 285 : 186);
    const [, , sky, tint, base] = regions[zone];
    let seed = 31 + zone;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const rect = (x, y, a, b, color) => {
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), Math.ceil(a), Math.ceil(b));
    };
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, sky);
    grad.addColorStop(0.6, tint);
    grad.addColorStop(1, base);
    rect(0, 0, w, h, grad);
    for (let i = 0; i < 160; i++)
      rect(rand() * w, rand() * h * 0.5, rand() * 1.5, 1, "#fff9");
    for (let y = -16; y <= 16; y++) {
      let r = Math.round(Math.sqrt(256 - y * y));
      rect(w * 0.68 - r, 27 + y, r * 2, 1, "#fff6ce");
    }
    // Alternating layers of snow caps, foothills, evergreens and a frozen shore.
    for (let i = -1; i < 10; i++) {
      const center = (i * w) / 8 + rand() * 26,
        top = 14 + rand() * 47;
      for (let y = 0; y < 105; y += 2) {
        rect(
          center - y * 1.24,
          top + y,
          y * 1.24,
          2,
          y < 14 + Math.sin(y) * 3 ? "#eefbff" : base,
        );
        rect(center, top + y, y * 1.18, 2, y < 12 ? "#baddf4" : sky);
      }
    }
    for (let x = 0; x < w; x += 2) {
      const y = h * 0.45 + 9 * Math.sin(x * 0.045) + 6 * Math.sin(x * 0.083);
      rect(x, y, 2, h, base);
      rect(x, y, 2, 3, "#c5edff88");
    }
    rect(0, h * 0.61, w, h, sky);
    for (let i = 0; i < 450; i++)
      rect(rand() * w, h * (0.61 + 0.39 * rand()), rand() * 13, 1, tint + "60");
    for (let i = 0; i < 90; i++) {
      const x = rand() * w,
        y = (i < 60 ? h * 0.63 : h + 10) + rand() * 10,
        size = 7 + rand() * 21;
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < size * 0.6; j += 2)
          rect(
            x - j * 0.55,
            y - size + k * size * 0.26 + j,
            j * 1.1 + 1,
            2,
            j < 3 ? tint : "#132844",
          );
      }
    }
    const coords = points.map(([x, y]) => [(x * w) / 100, (y * h) / 100]);
    g.beginPath();
    g.moveTo(...coords[0]);
    coords.slice(1).forEach(([x, y], i) => {
      const [a, b] = coords[i];
      g.bezierCurveTo((a + x) / 2, b, (a + x) / 2, y, x, y);
    });
    g.strokeStyle = "#132844bb";
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = "#fff7c6";
    g.setLineDash([4, 3]);
    g.lineWidth = 2;
    g.stroke();
    g.setLineDash([]);
  }
  function draw() {
    const points = small.matches ? narrow : wide;
    $("atlas").style.setProperty("--ice", regions[zone][3]);
    $("regions").replaceChildren();
    regions.forEach(([name, genre], z) => {
      const b = document.createElement("button");
      b.innerHTML = "<span>0" + (z + 1) + " / " + genre + "</span>" + name;
      b.setAttribute("aria-pressed", z === zone);
      b.onclick = () => {
        zone = book.zone = z;
        save();
        draw();
        $("regions").children[z].focus({ preventScroll: true });
      };
      $("regions").append(b);
    });
    landscape(points);
    $("stops").replaceChildren();
    ids(zone).forEach((i, n) => {
      const b = document.createElement("button"),
        [x, y] = points[n];
      b.style.left = x + "%";
      b.style.top = y + "%";
      b.innerHTML =
        '<img alt="" src="art/' +
        i +
        '.png"><span>' +
        games[i].name +
        "</span><b>" +
        levels.map((_, l) => (has(i, l) ? "★" : "☆")).join("") +
        "</b>";
      b.ariaLabel = games[i].name + " · " + count(i) + " of 3 medals";
      b.onclick = () => openGame(i);
      $("stops").append(b);
    });
    const all = trophies(),
      wins = Object.keys(book.stars).length;
    $("tally").innerHTML = "★ " + wins + " / 90 <small>MEDALS</small>";
    $("summary").textContent =
      all.filter((a) => a[1]).length +
      " / 11 earned · " +
      book.tours +
      " relays";
    $("awards").innerHTML = all
      .map(
        ([name, done, desc]) =>
          '<div class="' +
          (done ? "won" : "") +
          '">' +
          (done ? "★ " : "☆ ") +
          name +
          "<span>" +
          desc +
          "</span></div>",
      )
      .join("");
    const d = day(),
      streak = book.lastDay >= d - 1 ? book.streak : 0;
    $("daily").innerHTML =
      "<span>Daily · " +
      streak +
      " day streak</span>" +
      games[d % 30].name +
      (book.lastDay === d ? " ✓" : " →");
    $("tour").innerHTML =
      "<span>Three-game relay</span>" +
      (book.run ? "Resume " + (book.run.step + 1) + " / 3" : "Start relay") +
      " →";
    const next = ids(zone).find((i) => !has(i, 0)) ?? zone;
    $("start").textContent = "Play " + games[next].name;
    $("start").onclick = () => openGame(next);
  }
  function select(i, l, isTour) {
    stage = l;
    tour = isTour;
  }
  function intro() {
    $("levels").hidden = false;
    $("levels").replaceChildren();
    $("advance").hidden = true;
    levels.forEach((name, l) => {
      const b = document.createElement("button");
      b.textContent = name + (has(index, l) ? " ★" : "");
      b.setAttribute("aria-pressed", stage === l);
      b.disabled = tour && l !== 0;
      b.onclick = () => {
        stage = l;
        intro();
        stats();
      };
      $("levels").append(b);
    });
    $("goal").textContent = objectives(index, stage);
    $("status").textContent = tour
      ? "Relay " + (book.run.step + 1) + " / 3"
      : games[index].category;
    $("best").textContent = profile.scores[key()] || 0;
    $("title").textContent = games[index].name;
  }
  function start() {
    $("advance").hidden = true;
    $("title").textContent =
      games[index].name +
      (tour ? " · Relay" : stage ? " · " + levels[stage] : "");
  }
  function finish(result) {
    $("levels").hidden = true;
    const win = result === true;
    if (!win) {
      $("advance").textContent = "Stages";
      $("advance").onclick = () => openGame(index, stage, tour);
      $("advance").hidden = false;
      return;
    }
    const fresh = !has(index, stage);
    book.stars[key()] = true;
    const d = day();
    let label = fresh ? "★ " + levels[stage] + " cleared" : "You win!";
    if (index === d % 30 && book.lastDay !== d) {
      book.streak = book.lastDay === d - 1 ? book.streak + 1 : 1;
      book.lastDay = d;
      book.record = Math.max(book.record || 0, book.streak);
      label = "Daily complete!";
    }
    let next =
      stage === 2
        ? () => openGame((index + 5) % 30)
        : () => openGame(index, stage + 1);
    let caption = stage === 2 ? "Next game →" : levels[stage + 1] + " →";
    if (tour && book.run) {
      if (++book.run.step === 3) {
        book.tours++;
        book.run = null;
        label = "Relay complete!";
        next = closeGame;
        caption = "Map";
      } else {
        next = run;
        caption = "Next leg →";
      }
      tour = false;
    }
    save();
    $("heading").textContent = label;
    $("advance").textContent = caption;
    $("advance").onclick = next;
    $("advance").hidden = false;
  }
  function run() {
    if (!book.run) {
      const i = Math.floor(Math.random() * 30);
      book.run = { games: [i, (i + 11) % 30, (i + 22) % 30], step: 0 };
      save();
    }
    openGame(book.run.games[book.run.step], 0, true);
  }
  $("tour").onclick = run;
  $("daily").onclick = () => openGame(day() % 30);
  $("badges").onclick = () => {
    $("awards").hidden = !$("awards").hidden;
    $("badges").setAttribute("aria-expanded", !$("awards").hidden);
  };
  small.addEventListener("change", draw);
  $("query").addEventListener("input", () => {
    $("atlas").hidden = !!$("query").value.trim() || favoritesOnly;
  });
  $("saved").addEventListener("click", () => {
    $("atlas").hidden = favoritesOnly;
  });
  $("reset").addEventListener("click", () => {
    $("atlas").hidden = false;
  });
  draw();
  return {
    select,
    draw,
    intro,
    start,
    finish,
    key,
    goal: () => objectives(index, stage),
    get stage() {
      return stage;
    },
    get tour() {
      return tour;
    },
  };
})();
