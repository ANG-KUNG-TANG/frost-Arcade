// A low-resolution winter panorama, composited with the game's own sprites.
(async function scene() {
  const canvas = document.getElementById("alps");
  const g = canvas.getContext("2d");
  const art = document.createElement("canvas");
  art.width = 600;
  art.height = 146;
  const c = art.getContext("2d");
  g.imageSmoothingEnabled = false;
  let seed = 239;
  function rng() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function rect(ctx, col, x, y, w, h) {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
  }
  function disk(ctx, col, x, y, r) {
    for (let j = -r; j <= r; j++) {
      const half = Math.floor(Math.sqrt(r * r - j * j));
      rect(ctx, col, x - half, y + j, half * 2 + 1, 1);
    }
  }
  const sky = c.createLinearGradient(0, 0, 0, 130);
  ["#14265f", "#27519c", "#5995da", "#ffc6eb"].forEach((col, i) => sky.addColorStop(i / 3, col));
  rect(c, sky, 0, 0, 600, 146);
  for (let i = 0; i < 600; i++) {
    const y = 41 + 12 * Math.cos(i / 46) + 7 * Math.sin(i / 33),
      top = y - 57;
    const light = c.createLinearGradient(0, top, 0, y + 8);
    light.addColorStop(0, "#6effea00");
    light.addColorStop(0.85, "#6dffe35c");
    light.addColorStop(1, "#76ffea00");
    rect(c, light, i, top, 1, 66);
  }
  for (let i = 0; i < 128; i++) {
    const x = rng() * 600,
      y = rng() * 79;
    rect(c, "#e8f7ff", x, y, 1, 1);
    if (i % 11 === 0) {
      rect(c, "#f3ffff", x - 1, y, 3, 1);
      rect(c, "#f3ffff", x, y - 2, 1, 5);
    }
  }
  disk(c, "#e2f5ff20", 502, 32, 28);
  disk(c, "#eefcff30", 502, 32, 24);
  disk(c, "#fffbdf", 502, 32, 21);
  for (const [x, y] of [
    [493, 21],
    [508, 38],
    [493, 37],
    [514, 26],
  ])
    disk(c, "#f9efd3", x, y, 3);
  function peak(x, y, w, col, snow) {
    for (let u = -w; u <= w; u++) {
      const top = y + Math.floor(Math.abs(u) * 0.84 + Math.sin(u * 0.27) * 2);
      rect(c, col, x + u, top, 1, 134 - top);
      const ice = w * 0.31 - Math.abs(u) * 0.5 + 5 * Math.sin(u * 0.22) + 2 * Math.cos(u * 0.47);
      if (ice > 0) rect(c, u > 0 ? "#8db6ee" : snow, x + u, top, 1, ice);
    }
  }
  for (const [x, y] of [
    [82, 38],
    [175, 50],
    [250, 53],
    [308, 27],
    [387, 51],
    [458, 32],
    [535, 54],
    [597, 24],
  ])
    peak(x, y, 83, "#546db5", "#cfefff");
  for (const [x, y] of [
    [187, 62],
    [273, 45],
    [346, 66],
    [430, 61],
    [544, 48],
  ])
    peak(x, y, 78, "#32549b", "#a6d9ff");
  function pine(x, y, h, col, snow) {
    rect(c, col, x - 1, y - 13, 3, 14);
    for (let n = 0; n < 4; n++) {
      const k = h * (0.18 + n * 0.05),
        t = y - h * (0.42 + n * 0.19);
      for (let u = 0; u < k; u++) {
        const w = Math.floor(u * 0.62);
        rect(c, snow && u < k * 0.33 ? "#86c7ee" : col, x - w, t + u, w * 2 + 1, 1);
      }
    }
  }
  for (let i = 0; i < 105; i++)
    pine(200 + rng() * 410, 106 + 6 * Math.sin(i), 16 + rng() * 34, "#253e7e", false);
  for (let i = 0; i < 40; i++) pine(220 + rng() * 393, 118, 20 + rng() * 37, "#1b326a", true);
  for (let x = 0; x < 600; x++) {
    const h = 103 + 6 * Math.sin(x * 0.029);
    rect(c, "#9cc5fb", x, h, 1, 64);
    rect(c, "#d1ecff", x, h, 1, 6);
    rect(c, "#cde8ff", x, 123 + 8 * Math.sin(x * 0.046), 1, 42);
  }
  for (const x of [223, 265, 289, 567, 585, 607]) pine(x, 133, 47 + rng() * 52, "#122858", true);
  for (let i = 0; i < 115; i++) rect(c, "#7baff4", rng() * 600, 113 + rng() * 34, 1 + rng() * 4, 1);
  const flakes = Array.from({ length: 54 }, () => [rng() * 600, rng() * 146, rng() * 8 + 6]);
  const images = ["icon.png", "art/imp.png"].map((src) => {
    const i = new Image();
    i.src = src;
    return i;
  });
  await Promise.all(images.map((i) => i.decode()));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function paint(t) {
    t /= 1000;
    g.drawImage(art, 0, 0);
    rect(g, "#6799d7", 331, 125, 79, 4);
    rect(g, "#6799d7", 486, 109, 51, 4);
    g.drawImage(images[1], 486, 64 + Math.round(5 * Math.sin(t * 3)), 52, 44);
    g.drawImage(images[0], 323, 42 + Math.round(2 * Math.cos(t * 3.5)), 90, 84);
    const phase = still ? 0.55 : (t * 0.59) % 1;
    for (let i = 3; i >= 0; i--) {
      const f = phase - 0.075 * i;
      if (f < 0) continue;
      const x = 402 + 89 * f,
        y = 89 - 38 * Math.sin(f * Math.PI) - 4 * f;
      disk(g, "#b9defe", x, y, i ? 4 - i : 9);
      disk(g, "#fff", x - 1, y - 1, i ? 4 - i : 7);
    }
    for (const [x, y, v] of flakes)
      rect(g, "#ffffffbe", (x + t * 5) % 600, (y + v * t) % 146, v > 12 ? 2 : 1, v > 12 ? 2 : 1);
  }
  let last = 0;
  function step(t) {
    if (!document.hidden && !document.querySelector("dialog[open]") && t - last > 40) {
      paint(t);
      last = t;
    }
    requestAnimationFrame(step);
  }
  paint(0);
  if (!still) requestAnimationFrame(step);
})();
