"use strict";
// Heights and landmarks use world metres. A shared triangle grid drives rendering and collision.
const realms = [
  [
    "Windbell Crag",
    0,
    480,
    205,
    0x88c969,
    0x237675,
    0x38f2cb,
    "Lumi",
    "Gale Stag",
    "My brother tied bells to the trail. One still rings above the clouds.",
  ],
  [
    "Ember Mesa",
    -800,
    260,
    255,
    0xe79853,
    0x993f45,
    0xff8045,
    "Tovan",
    "Ash Lion",
    "The red cliffs are glass where the lion has walked. Watch for falling sparks.",
  ],
  [
    "Violet Steps",
    800,
    260,
    304,
    0xad91eb,
    0x633983,
    0xfa9aff,
    "Yue",
    "Veil Moth",
    "The moth dreams in circles. Step between the lights when it spreads its wings.",
  ],
  [
    "Frostglass",
    -545,
    -610,
    363,
    0xdbf6ff,
    0x4675ac,
    0x63eeff,
    "Nima",
    "Rime Owl",
    "I marked the ice with gold. The owl fires three shards where you were standing.",
  ],
  [
    "Crown of Dawn",
    545,
    -610,
    430,
    0xffd280,
    0xa06063,
    0xffdb58,
    "Ori",
    "Sun Serpent",
    "When the five winds meet, the road home shines. Watch the spiral.",
  ],
].map(([name, x, z, h, grass, pine, color, npc, boss, line], i) => ({
  name,
  x,
  z,
  h,
  grass,
  pine,
  color,
  npc,
  boss,
  line,
  i,
}));
const limit = 1200,
  cell = 8,
  N = 300,
  grid = new Float32Array((N + 1) ** 2);
const near = (x, z) =>
  realms.reduce((a, b) =>
    (x - a.x) ** 2 + (z - a.z) ** 2 < (x - b.x) ** 2 + (z - b.z) ** 2 ? a : b,
  );
const dist2 = (p, o) => hypot(p.x - o.x, p.z - o.z);
function level(x, z) {
  const r = near(x, z),
    d = hypot(x - r.x, z - r.z),
    waves = sin(x * 0.036) * cos(z * 0.042) + 0.47 * cos(x * 0.096 + z * 0.044);
  const base = 10 + waves * 4 + 6 * sin(z * 0.016) * cos(x * 0.022);
  const foot = smooth(clamp((345 - d) / 110));
  const rise = smooth(clamp((288 - d) / 247));
  const mountain = r.h * (0.06 + 0.94 * rise) + waves * 9 * sin(PI * rise);
  let y = mix(base, mountain, foot);
  for (const [offset, alt, radius] of [
    [285, 12, 29],
    [158, r.h * 0.51, 29],
    [0, r.h, 38],
  ]) {
    y = mix(
      y,
      alt,
      smooth(clamp((radius + 23 - hypot(x - r.x, z - r.z - offset)) / 23)),
    );
  }
  return y - 38 * smooth(clamp((max(abs(x), abs(z)) - 1115) / 80));
}
const land = new T.PlaneGeometry(limit * 2, limit * 2, N, N).rotateX(-PI / 2);
const verts = land.attributes.position,
  colors = [];
for (let i = 0; i < verts.count; i++) {
  const x = verts.getX(i),
    z = verts.getZ(i),
    y = (grid[i] = level(x, z)),
    r = near(x, z),
    d = hypot(x - r.x, z - r.z);
  verts.setY(i, y);
  const c = C(r.grass)
    .lerp(C(0x59618a), 0.77 * clamp((y - 36) / 48) * clamp((d - 40) / 25))
    .lerp(C(0xf4f8ff), clamp((y / r.h - 0.8) * 6));
  if (y < 2) c.setHex(0xffd88e);
  colors.push(...c.multiplyScalar(range(0.86, 1.06)).toArray());
}
land.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
land.computeVertexNormals();
scene.add(new T.Mesh(land, paint));
const sea = mesh(scene, box, 0x368db9, 0, -2, 0, 5000, 3, 5000);
function floorAt(x, z) {
  const u = clamp((x + limit) / cell, 0, N - 0.001),
    v = clamp((z + limit) / cell, 0, N - 0.001),
    a = u % 1,
    b = v % 1,
    j = floor(v) * (N + 1) + floor(u);
  const A = grid[j],
    B = grid[j + 1],
    D = grid[j + N + 1],
    E = grid[j + N + 2];
  return a + b <= 1
    ? A + (B - A) * a + (D - A) * b
    : E + (D - E) * (1 - a) + (B - E) * (1 - b);
}
let skyMode = false,
  region = realms[0];
function height(x, z) {
  return skyMode ? region.h + 105 : floorAt(x, z);
}
function mark(x, z, y = floorAt(x, z)) {
  return V(x, y, z);
}
const hoops = [];
for (const r of realms) {
  const { x, z, h, color, pine } = r;
  r.camp = mark(x, z + 285);
  r.pass = mark(x, z + 158);
  r.peak = mark(x, z);
  r.sky = mark(x, z, h + 105);
  // A roofed waystation, a trail warden and a pair of gateposts.
  const y = r.camp.y;
  part(box, 0xffce90, x - 9, y + 2, z + 284, 7, 4, 6);
  part(cyl(0, 4), pine, x - 9, y + 5.4, z + 284, 6.6, 3.3, 6.6, 0, PI / 4);
  part(box, 0x6c3534, x - 9, y + 1.45, z + 287.1, 1.65, 2.9, 0.2);
  for (const sign of [-1, 1]) {
    bright(
      box,
      0xffdd85,
      x - 9 + sign * 2.2,
      y + 2.2,
      z + 287.2,
      1.15,
      1.35,
      0.16,
    );
    part(pole, 0x543c42, x + sign * 5, y + 3, z + 274, 0.3, 6, 0.3);
    part(box, color, x + sign * 4, y + 5, z + 274, 2.1, 1.5, 0.2);
  }
  const person = (r.person = group(scene, x, y, z + 285));
  mesh(person, cyl(0.54), pine, 0, 0.83, 0, 0.56, 1.7);
  mesh(person, rock, 0xffba85, 0, 1.84, 0, 0.42);
  mesh(person, cone, color, 0, 2.45, 0, 0.65, 1);
  mesh(person, tube, pine, 0, 2.12, 0, 0.69, 0.11);
  for (const s of [-1, 1]) {
    mesh(person, round, 0x302047, 0.15 * s, 1.83, 0.365, 0.055);
    mesh(
      person,
      pole,
      pine,
      0.47 * s,
      1.1,
      0,
      0.11,
      0.78,
      0.11,
      0,
      0,
      s * 0.18,
    );
  }
  mesh(person, pole, 0x714139, 0.69, 1.2, 0.2, 0.058, 2.5);
  mesh(
    person,
    diamond,
    color,
    0.69,
    2.65,
    0.2,
    0.24,
    0.42,
    0.24,
    0,
    0,
    0,
    false,
  );
  glow(person, 0.69, 2.65, 0.2, color, 2);
  for (let j = 13; j < 277; j += 9) {
    const px = x + (j % 2 ? 1 : -1) * 4,
      pz = z + j,
      py = floorAt(px, pz);
    part(pole, 0x653e31, px, py + 0.85, pz, 0.13, 2.6, 0.13);
    bright(diamond, 0xffe89a, px, py + 2.3, pz, 0.38, 0.77, 0.38);
  }
  for (const loc of [r.pass, r.peak, r.sky]) {
    const ring = mesh(
      scene,
      new T.TorusGeometry(loc === r.sky ? 31 : 5, 0.19, 5, 54),
      color,
      loc.x,
      loc.y + 0.24,
      loc.z,
      1,
      1,
      1,
      PI / 2,
      0,
      0,
      false,
    );
    hoops.push(ring);
    for (let a = 0; a < 6; a++) {
      const u = loc === r.sky ? 29 : 12,
        px = x + u * cos((a * PI) / 3),
        pz = loc.z + u * sin((a * PI) / 3);
      part(cyl(0.66), 0x586087, px, loc.y + 2, pz, 1, 5, 1);
      bright(diamond, color, px, loc.y + 5.4, pz, 0.9, 2, 0.9);
    }
  }
  for (let i = 0; i < 5; i++)
    mesh(
      scene,
      new T.TorusGeometry(4 + i * 0.3, 0.12, 4, 36),
      color,
      x,
      h + 4 + i * 4,
      z,
      1,
      1,
      1,
      PI / 2,
      0,
      0,
      false,
    );
  part(cyl(1, 40), 0x515980, x, r.sky.y - 1, z, 33, 1.96, 33);
  part(cyl(0.1, 16), 0x504866, x, r.sky.y - 16, z, 32, 29, 32, PI);
  for (let i = 0; i < 18; i++) {
    const a = i * 0.35;
    part(
      rock,
      0x807da3,
      x + 29 * cos(a),
      r.sky.y - 6,
      z + 29 * sin(a),
      5,
      range(6, 12),
      5,
    );
  }
  for (let i = 0; i < 340; i++) {
    const xx = x + range(-345, 345),
      zz = z + range(-345, 345),
      yy = floorAt(xx, zz);
    if (abs(xx - x) < 12 || yy > h * 0.74 || yy < 1) continue;
    const s = range(1, 3);
    part(pole, 0x705046, xx, yy + s, zz, s * 0.21, s * 4, s * 0.21);
    part(cone, pine, xx, yy + s * 3, zz, s * 1.65, s * 5, s * 1.65);
    part(
      cone,
      r.i === 3 ? 0xebfaff : pine,
      xx,
      yy + s * 4.65,
      zz,
      s * 1.22,
      s * 3.5,
      s * 1.22,
    );
  }
  for (let i = 0; i < 550; i++) {
    const xx = x + range(-24, 24),
      zz = z + range(250, 313),
      yy = floorAt(xx, zz);
    part(diamond, choosePetal(i, color), xx, yy + 0.2, zz, 0.16, 0.33, 0.16);
  }
}
function choosePetal(i, c) {
  return [0xffeb99, c, 0xfff5e5, 0x599441][i % 4];
}
for (let i = 0; i < 110; i++) {
  const x = range(-1250, 1250),
    z = range(-1250, 1250),
    y = range(125, 310);
  if (dist2({ x, z }, near(x, z)) < 205) continue;
  for (let j = 0; j < 4; j++)
    bright(rock, 0xf4faff, x + 23 * j, y, z, 34, range(6, 18), 23);
}
finish();
// A mountain saves its camp contract, pass victory and summit independently.
const slot = "skyreach.v1",
  logbook = { started: 0, passes: 0, stars: 0, camp: 0 };
try {
  const s = JSON.parse(localStorage.getItem(slot));
  if (s && realms[s.camp]) Object.assign(logbook, s);
} catch {}
let yaw = 0,
  pitch = 0.13,
  walk = 0,
  vy = 0,
  time = 0,
  castAt = -10,
  ward = 0,
  dash = 0,
  health = 6,
  combat = false,
  lift = 0,
  glide = false,
  notice = 0,
  climbing = false,
  blocked = false;
const cooldown = { KeyJ: 0, KeyQ: 0, KeyE: 0 },
  keys = new Set(),
  stick = { x: 0, z: 0 };
const done = (key, r = region) => !!(logbook[key] & (1 << r.i));
const total = () => realms.filter((r) => done("stars", r)).length;
function save() {
  try {
    localStorage.setItem(slot, JSON.stringify(logbook));
  } catch {
    notify("Storage unavailable · Session only");
  }
}
function notify(text) {
  el("note").textContent = text;
  notice = time + 3;
}
function resetInput() {
  keys.clear();
  stick.x = stick.z = 0;
  el("nub").style.transform = "";
}
function panel(title, words, actions = [], atlas = false) {
  resetInput();
  el("topic").textContent = title;
  el("words").textContent = words;
  el("chart").hidden = !atlas;
  const choices = el("choices");
  choices.replaceChildren();
  for (const [name, fn] of [...actions, ["Close", () => {}]]) {
    const b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => {
      el("panel").close();
      fn();
    };
    choices.append(b);
  }
  if (!el("panel").open) el("panel").showModal();
}
function worldMap() {
  const c = el("chart").getContext("2d");
  c.fillStyle = "#0b172d";
  c.fillRect(0, 0, 550, 320);
  function xy(p) {
    return [275 + p.x * 0.189, 160 + p.z * 0.13];
  }
  for (let z = -1120; z <= 1120; z += 16)
    for (let x = -1120; x <= 1120; x += 12) {
      const r = near(x, z),
        v = floorAt(x, z);
      c.fillStyle =
        v < 1
          ? "#225574"
          : "#" +
            C(r.grass)
              .multiplyScalar(0.34 + (0.65 * floor((v / r.h) * 7)) / 7)
              .getHexString();
      c.fillRect(...xy({ x, z }), 3, 3);
    }
  c.font = "bold 13px Georgia";
  c.textAlign = "center";
  c.lineWidth = 4;
  c.strokeStyle = "#132034";
  for (const r of realms) {
    const [x, y] = xy(r),
      label = (done("stars", r) ? "★ " : "▲ ") + r.name;
    c.strokeText(label, x, y);
    c.fillStyle = "#fff3be";
    c.fillText(label, x, y);
    c.fillRect(x - 1, y + 7, 2, 27);
    c.fillRect(x - 4, y + 33, 8, 6);
  }
  const [x, y] = xy(pos);
  c.beginPath();
  c.arc(x, y, 5, 0, PI * 2);
  c.stroke();
  c.fillStyle = "white";
  c.fill();
  panel(
    "The five winds",
    "White dot · You    /    ★ · Summit restored\nTravel to a camp or walk between them. Travel ends an active fight.",
    realms.map((r) => [r.name, () => travel(r)]),
    true,
  );
}
function help() {
  panel(
    "Skyreach",
    "Meet the warden at each camp. Follow golden crystals uphill and hold Space or Climb on steep slopes. Rest at the pass, then ride the summit lift above the clouds. Jump again in the air to glide.\n\nMove with WASD or the stick. Drag to look. R faces your objective. F talks or starts a battle. Hold J or Bolt to fire at the closest enemy. Q blocks incoming magic and heals one heart. E dashes. M opens the map.",
    [
      ["Map", worldMap],
      ["Return to camp", () => travel(region)],
    ],
  );
}
const enemies = [],
  shots = [];
const bubble = mesh(scene, round, 0x7deeff, 0, 0, 0, 1.7);
bubble.material = new T.MeshBasicMaterial({
  color: 0x7deeff,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
});
function removeEffect(obj) {
  scene.remove(obj);
  obj.traverse((child) => {
    if (child.isSprite) child.material.dispose();
  });
}
function clearArena() {
  for (const a of [...shots, ...enemies]) removeEffect(a.obj);
  shots.length = enemies.length = 0;
  combat = false;
  ward = dash = 0;
}
function travel(r) {
  clearArena();
  resetInput();
  region = r;
  skyMode = false;
  lift = vy = yaw = 0;
  glide = false;
  pitch = -0.09;
  yaw = -0.76;
  health = 6;
  climbing = blocked = false;
  pos.copy(r.camp);
  pos.x += 2;
  pos.z += 5;
  pos.y = height(pos.x, pos.z);
  logbook.camp = r.i;
  save();
}
function talk() {
  const r = region;
  panel(
    r.npc + " · " + r.name,
    r.line +
      "\n\n" +
      (done("stars")
        ? "Your light has returned. The summit lift is yours to ride."
        : done("passes")
          ? "The pass is safe. Climb to the gold rings, then ride the wind to face the " +
            r.boss +
            "."
          : "Two spell thieves guard the high pass. Break their wards and ride the wind to the " +
            r.boss +
            "."),
    [
      [
        done("started") ? "Show route" : "Take the trail",
        () => {
          logbook.started |= 1 << r.i;
          save();
          guide();
        },
      ],
      ["How to climb", help],
    ],
  );
}
function objective() {
  if (combat) return closest().obj.position;
  if (skyMode) return region.sky;
  if (!done("started")) return region.camp;
  if (!done("passes")) return region.pass;
  return region.peak;
}
function guide() {
  const o = objective();
  yaw = atan2(o.x - pos.x, pos.z - o.z);
  pitch = combat ? 0.33 : 0.04;
  notify(
    combat
      ? "Hold Bolt · Ward before impact"
      : "Follow the gold markers · Hold Climb uphill",
  );
}
function action() {
  if (combat) return ["Leave battle", () => travel(region)];
  if (lift) return null;
  if (skyMode)
    return dist2(pos, region.sky) < 9
      ? [
          done("stars") ? "Duel again" : "Challenge " + region.boss,
          () => fight(true),
        ]
      : ["Return to camp", () => travel(region)];
  if (dist2(pos, region.camp) < 7) return ["Talk to " + region.npc, talk];
  if (done("started") && !done("passes") && dist2(pos, region.pass) < 12)
    return ["Battle at the pass", () => fight(false)];
  if (done("passes") && dist2(pos, region.peak) < 8)
    return [
      "Ride the wind",
      () => {
        lift = 0.01;
        pos.copy(region.peak);
        vy = 0;
        glide = false;
        resetInput();
      },
    ];
  return null;
}
function interact() {
  const a = action();
  if (a) a[1]();
  else guide();
}
function fight(boss) {
  clearArena();
  combat = true;
  health = 6;
  vy = 0;
  glide = false;
  yaw = 0;
  pitch = 0.3;
  const center = boss ? region.sky : region.pass;
  pos.copy(center);
  pos.z += 8;
  pos.y = height(pos.x, pos.z);
  for (let i = 0; i < (boss ? 1 : 2); i++) {
    const obj = group(),
      color = region.color,
      parts = [];
    mesh(obj, rock, 0x332457, 0, 0, 0, 1.2, 1.35, 1.1);
    mesh(obj, diamond, color, 0, -0.32, 1, 0.37, 0.54, 0.21, 0, 0, 0, false);
    const face = group(obj, 0, 1.18, 0.44);
    mesh(face, rock, 0x47376a, 0, 0, 0, 1);
    for (const s of [-1, 1]) {
      mesh(
        face,
        diamond,
        0xffeb95,
        s * 0.37,
        0.04,
        0.86,
        0.19,
        0.31,
        0.12,
        0,
        0,
        -s * 0.34,
        false,
      );
      mesh(
        face,
        cone,
        color,
        s * 0.71,
        1.02,
        -0.01,
        0.3,
        1.4,
        0.3,
        0,
        0,
        -s * 0.39,
      );
      const w = group(obj, s * 0.87, 0.65, 0);
      parts.push(w);
      for (let j = 0; j < 4; j++)
        mesh(
          w,
          diamond,
          j % 2 === 0 ? color : 0xffda93,
          s * (0.55 + 0.6 * j),
          0.22 + j * 0.28,
          0,
          0.6,
          1.8 - j * 0.26,
          0.25,
          0,
          0,
          -s * 0.71,
        );
      if (boss && region.i === 0)
        mesh(
          face,
          diamond,
          0xffdb73,
          s * 1.18,
          1.38,
          0,
          0.17,
          0.87,
          0.18,
          0,
          0,
          -s * 0.87,
        );
    }
    if (boss) {
      obj.scale.setScalar(1.65);
      if (region.i === 1)
        for (let j = 0; j < 12; j++)
          mesh(
            face,
            diamond,
            color,
            1.2 * sin((j * PI) / 6),
            1.2 * cos((j * PI) / 6),
            -0.2,
            0.45,
            0.77,
            0.5,
            0,
            0,
            (-j * PI) / 6,
          );
      if (region.i === 2)
        for (const w of parts) mesh(w, rock, 0xd8a4ff, 0, 0, 0, 0.44, 1.8, 0.7);
      if (region.i === 3)
        mesh(face, cone, 0xffc745, 0, -0.3, 1.13, 0.26, 0.6, 0.28, PI / 2);
      if (region.i === 4)
        for (let j = 0; j < 8; j++)
          mesh(
            obj,
            rock,
            color,
            sin(j) * 0.6,
            -1 - j * 0.26,
            -j * 0.6,
            0.8 - j * 0.07,
          );
    }
    const light = glow(obj, 0, 1, 1.5, 0xff583c, 5, 0);
    obj.position.copy(center).add(V(i ? 5 : -5, 3, -6));
    enemies.push({
      obj,
      parts,
      hp: boss ? 16 + region.i * 3 : 5 + region.i,
      angle: i * PI,
      next: time + 2 + i * 0.78,
      light,
      boss,
    });
  }
  notify("Red glow means incoming magic · Q to shield");
}
function closest() {
  return enemies.reduce((a, b) =>
    pos.distanceTo(a.obj.position) < pos.distanceTo(b.obj.position) ? a : b,
  );
}
function shoot(origin, target, friendly, angle = 0, speed = 18) {
  const dir = target
    .clone()
    .sub(origin)
    .normalize()
    .applyAxisAngle(V(0, 1, 0), angle);
  const obj = mesh(
    scene,
    diamond,
    friendly ? 0xfffc8a : 0xff405d,
    0,
    0,
    0,
    0.37,
    0.52,
    0.37,
    0,
    0,
    0,
    false,
  );
  glow(obj, 0, 0, 0, friendly ? 0xffda70 : 0xff4068, 2.8);
  obj.position.copy(origin);
  shots.push({ obj, v: dir.multiplyScalar(speed), friendly, life: 3 });
}
function victory() {
  clearArena();
  const r = region;
  if (skyMode) {
    logbook.stars |= 1 << r.i;
    save();
    panel(
      total() === 5 ? "Keeper of the five winds" : r.boss + " restored",
      r.npc +
        " — “The wind knows its way home.”\n" +
        total() +
        " / 5 summits restored. " +
        (total() === 5
          ? "You can now launch into a glide from any trail with a second jump."
          : "Visit the other camps to free their guardians."),
      [
        [
          "Next camp",
          () => travel(realms.find((p) => !done("stars", p)) || realms[0]),
        ],
        ["Atlas", worldMap],
      ],
    );
  } else {
    logbook.passes |= 1 << r.i;
    health = 6;
    save();
    guide();
    notify("Pass cleared · Reach the rings above");
  }
}
function battleTick(dt) {
  if (dist2(pos, skyMode ? region.sky : region.pass) > 25) {
    clearArena();
    notify("Left the battle · Return to retry");
    return;
  }
  for (const e of enemies) {
    const p = e.obj.position,
      center = e.boss ? region.sky : region.pass,
      a = e.angle + time * 0.6;
    p.set(
      center.x + sin(a) * (e.boss ? 8 : 6),
      center.y + (e.boss ? 4 : 2.7) + sin(a * 3),
      center.z - 5 + cos(a) * 4,
    );
    e.obj.rotation.y = atan2(pos.x - p.x, pos.z - p.z);
    e.parts.forEach(
      (w, i) => (w.rotation.z = (i ? 1 : -1) * 0.44 * sin(time * 5)),
    );
    e.light.material.opacity = clamp(1 - (e.next - time) * 1.65);
    if (time >= e.next) {
      const dest = pos.clone().add(V(0, 1, 0)),
        kind = e.boss ? region.i : -1;
      if (kind === 2 || kind === 4) {
        for (let j = 0; j < 12; j++) shoot(p, dest, false, (j * PI) / 6, 13);
      }
      if (kind !== 2)
        for (const angle of kind === 3 ? [-0.19, 0, 0.19] : [0])
          shoot(p, dest, false, angle, kind === 0 ? 24 : 17);
      if (kind === 1)
        for (let j = -1; j <= 1; j++)
          shoot(
            dest.clone().add(V(j * 3, 16, 0)),
            dest.clone().add(V(j * 3, 0, 0)),
            false,
            0,
            15,
          );
      e.next = time + (e.boss ? [1.1, 1.5, 1.4, 1.3, 1][kind] : 1.85);
    }
  }
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i],
      p = s.obj.position;
    p.addScaledVector(s.v, dt);
    s.obj.rotation.z += dt * 7;
    s.life -= dt;
    if (s.friendly) {
      const hit = enemies.find(
        (e) => e.obj.position.distanceTo(p) < (e.boss ? 2.6 : 1.6),
      );
      if (hit) {
        s.life = 0;
        hit.hp--;
        hit.obj.rotation.x = 0.18;
        if (!hit.hp) {
          removeEffect(hit.obj);
          enemies.splice(enemies.indexOf(hit), 1);
          if (!enemies.length) {
            victory();
            return;
          }
        }
      }
    } else if (hypot(p.x - pos.x, p.y - pos.y - 1, p.z - pos.z) < 1.22) {
      s.life = 0;
      if (time > ward && time > dash) {
        health--;
        ward = time + 0.78;
        notify("Hit · Keep moving or cast Ward");
        if (health <= 0) {
          clearArena();
          health = 6;
          panel("A second wind", "Your camp and cleared pass are safe.", [
            ["Retry", () => fight(skyMode)],
            ["Back to camp", () => travel(region)],
          ]);
          return;
        }
      }
    }
    if (s.life <= 0) {
      removeEffect(s.obj);
      shots.splice(i, 1);
    }
  }
}
function cast(code) {
  if (lift || el("panel").open || time < cooldown[code]) return;
  if (code === "KeyJ") {
    if (!combat) return;
    const enemy = closest().obj.position;
    shoot(pos.clone().add(V(0, 1.35, 0)), enemy, true, 0, 44);
    castAt = time;
    cooldown[code] = time + 0.32;
    hero.rotation.y = atan2(pos.x - enemy.x, pos.z - enemy.z);
  } else if (code === "KeyQ") {
    ward = time + 2.2;
    health = min(6, health + 1);
    cooldown[code] = time + 6;
  } else if (code === "KeyE") {
    dash = time + 0.24;
    cooldown[code] = time + 1.6;
  } else if (code === "KeyR") guide();
  else if (code === "KeyF") interact();
  else if (code === "Space") {
    if (pos.y - height(pos.x, pos.z) < 0.2) {
      vy = 10;
      glide = false;
    } else {
      glide = !glide;
      if (glide && total() === 5 && !combat) vy = 14;
    }
  }
}
const active = (c) => keys.has(c);
function move(dt) {
  blocked = false;
  if (lift) {
    climbing = false;
    lift += dt;
    pos.y = mix(region.h, region.h + 105, smooth(clamp(lift / 3.5)));
    if (lift >= 3.5) {
      lift = 0;
      skyMode = true;
      pos.copy(region.sky);
      pitch = 0.32;
      notify("You reached the sky court · F to challenge");
    }
    return;
  }
  if (active("KeyJ")) cast("KeyJ");
  yaw += (+active("ArrowRight") - active("ArrowLeft")) * dt * 2.1;
  let f = +active("KeyW") - active("KeyS") + stick.z,
    s = +active("KeyD") - active("KeyA") + stick.x;
  if (time < dash && !f && !s) f = 1;
  const length = hypot(f, s),
    speed =
      time < dash
        ? 45
        : glide
          ? 23
          : active("ShiftLeft") || hypot(stick.x, stick.z) > 0.72
            ? 17
            : 9;
  const stride = (speed * dt) / max(1, length),
    dx = (sin(yaw) * f + cos(yaw) * s) * stride,
    dz = (sin(yaw) * s - cos(yaw) * f) * stride;
  let x = clamp(pos.x + dx, -1110, 1110),
    z = clamp(pos.z + dz, -1110, 1110);
  const from = height(pos.x, pos.z),
    to = height(x, z),
    steep = to - from > hypot(dx, dz) * 0.75 + 0.001;
  climbing = steep && active("Space") && pos.y - from < 1.3;
  if (steep && !climbing && to > pos.y + 0.005) {
    blocked = true;
    x = pos.x;
    z = pos.z;
  } else if (climbing) {
    const scale = min(1, (dt * 13) / (to - from));
    x = mix(pos.x, x, scale);
    z = mix(pos.z, z, scale);
    glide = false;
    vy = 0;
  }
  if (skyMode && dist2({ x, z }, region.sky) > 31) {
    skyMode = false;
    glide = true;
    notify("Gliding · Steer toward the trail");
  }
  pos.x = x;
  pos.z = z;
  const foot = height(x, z);
  vy = max(glide ? -3.8 : -48, vy - dt * 25);
  pos.y += vy * dt;
  if (pos.y <= foot) {
    pos.y = foot;
    vy = 0;
    glide = false;
  }
  if (length > 0.01) {
    walk += dt * (climbing ? 10 : 14);
    if (time - castAt > 0.3) hero.rotation.y = atan2(-dx, -dz);
  }
  if (!skyMode && !combat) {
    const next = near(x, z);
    if (next !== region) {
      region = next;
      notify("Entering " + region.name);
    }
  }
  if (combat) battleTick(dt);
}
let drag = null;
el("view").onpointerdown = (e) => {
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0 };
  e.target.setPointerCapture(e.pointerId);
};
el("view").onpointermove = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  drag.d += hypot(dx, dy);
  yaw += dx * 0.006;
  pitch = clamp(pitch + dy * 0.004, -0.7, 1.22);
  drag.x = e.clientX;
  drag.y = e.clientY;
};
el("view").onpointerup = (e) => {
  if (drag?.id === e.pointerId && drag.d < 6) cast("KeyJ");
  drag = null;
};
el("pad").onpointerdown = (e) => {
  el("pad").setPointerCapture(e.pointerId);
  steer(e);
};
function steer(e) {
  if (!el("pad").hasPointerCapture(e.pointerId)) return;
  const r = el("pad").getBoundingClientRect(),
    x = e.clientX - r.x - r.width / 2,
    y = e.clientY - r.y - r.height / 2,
    d = max(hypot(x, y), 36);
  stick.x = x / d;
  stick.z = -y / d;
  el("nub").style.transform =
    "translate(" + 36 * stick.x + "px," + 36 * stick.z + "px)";
}
el("pad").onpointermove = steer;
el("pad").onlostpointercapture = () => {
  stick.x = stick.z = 0;
  el("nub").style.transform = "";
};
for (const b of document.querySelectorAll("[data-code]")) {
  const code = b.dataset.code;
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    keys.add(code);
    cast(code);
  };
  b.onlostpointercapture = () => keys.delete(code);
  b.onclick = (e) => {
    if (e.detail === 0) cast(code);
  };
}
el("map").onclick = worldMap;
el("help").onclick = help;
el("talk").onclick = interact;
addEventListener("keydown", (e) => {
  if (el("panel").open || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === "Space") e.preventDefault();
  if (e.repeat || (e.code === "KeyF" && e.shiftKey)) return;
  if (e.code === "KeyM") return worldMap();
  if (e.code === "KeyH") return help();
  keys.add(e.code);
  cast(e.code);
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", resetInput);
function renderView() {
  const goal = objective(),
    h = height(pos.x, pos.z),
    up = goal.y - pos.y;
  animateWitch(
    time,
    walk,
    pos.y > h + 0.2,
    clamp(1 - (time - castAt) * 3),
    glide || !!lift,
  );
  if (climbing) {
    body.rotation.x = -0.41;
    hands[0].rotation.x = 2 + 0.7 * sin(walk);
    hands[1].rotation.x = 2 - 0.7 * sin(walk);
  }
  bubble.visible = ward > time;
  bubble.position.copy(pos);
  bubble.position.y += 1;
  const focus = pos.clone().add(V(0, 1.75, 0)),
    back = combat ? 12 : 8.8;
  const p = climbing ? min(pitch, -0.58) : pitch;
  camera.position
    .copy(focus)
    .add(V(-sin(yaw) * cos(p) * back, back * sin(p), cos(yaw) * cos(p) * back));
  camera.position.y = max(
    camera.position.y,
    height(camera.position.x, camera.position.z) + 0.9,
  );
  camera.lookAt(focus);
  sky.position.copy(camera.position);
  const a = atan2(goal.x - pos.x, pos.z - goal.z) - yaw,
    d = dist2(pos, goal),
    rel = atan2(sin(a), cos(a));
  const status = region.name + " · " + Math.round(pos.y) + " m";
  el("zone").textContent = status;
  el("height").textContent = "Skyreach   ✦   " + total() + " / 5";
  el("goal").textContent = lift
    ? "Riding the wind"
    : combat
      ? (skyMode ? region.boss : "Spell thieves") +
        " · " +
        enemies.reduce((n, e) => n + e.hp, 0) +
        " HP"
      : skyMode
        ? "Court of " + region.boss
        : !done("started")
          ? "Meet " + region.npc
          : !done("passes")
            ? "Reach the high pass"
            : done("stars")
              ? "Summit restored · M for map"
              : "Climb to the wind rings";
  el("hp").textContent = "♥".repeat(health) + "♡".repeat(6 - health);
  el("bearing").textContent = blocked
    ? "Hold Space or Climb to scale this slope"
    : climbing
      ? "▲ Climbing"
      : glide
        ? "✦ Gliding"
        : combat
          ? "Hold Bolt · Q shield"
          : d < 7
            ? "✦ " + (action()?.[0] || "Follow the trail")
            : (abs(rel) < 0.18 ? "↑ " : rel > 0 ? "→ " : "← ") +
              Math.round(d) +
              " m   ·   " +
              (up > 0 ? "+" : "") +
              Math.round(up) +
              " m elevation";
  const a1 = action();
  el("talk").hidden = !a1;
  if (a1) el("talk").textContent = "F · " + a1[0];
  el("note").hidden = notice <= time;
  for (const b of document.querySelectorAll("[data-code] b")) {
    const code = b.parentNode.dataset.code;
    b.textContent =
      cooldown[code] > time
        ? (cooldown[code] - time).toFixed(1)
        : code.replace("Key", "");
  }
  for (const r of realms) {
    r.person.rotation.y = atan2(pos.x - r.x, pos.z - r.camp.z);
    r.person.position.y = r.camp.y + 0.035 * sin(time * 3);
  }
  renderer.render(scene, camera);
}
function fit() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(min(devicePixelRatio, 1.45));
  renderer.setSize(innerWidth, innerHeight, false);
}
fit();
addEventListener("resize", fit);
travel(realms[logbook.camp]);
notify("Talk to your warden · F or tap");
let previous = performance.now();
function loop(t) {
  requestAnimationFrame(loop);
  let dt = min(0.08, (t - previous) / 1000);
  previous = t;
  if (document.hidden) return;
  if (!el("panel").open) {
    while (dt > 0 && !el("panel").open) {
      const step = min(dt, 1 / 90);
      time += step;
      move(step);
      dt -= step;
    }
    renderView();
  }
}
loop(previous);
