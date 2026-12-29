// World anchors and props
const point = (name, x, z, color = 0xffca59) => ({
  name,
  x,
  z,
  y: height(x, z),
  color,
});
const iri = point("Iri & Pip", -11, 14),
  gate = point("Starwell", 0, -40),
  sites = [
    point("Nell’s wheel", 12, 0),
    point("Amber Grove", -44, -14),
    point("Violet Rise", 43, -24),
  ],
  names = ["Reedling", "Cinder Moth", "Mirror Kit", "Orren"],
  gifts = [
    "Reed Skip · dash farther across water",
    "Afterglow · dodging leaves a decoy",
    "True Sight · 18 second trails",
  ],
  memories = [
    "Nell counts the bridge planks. “I was the last child across. That beating was Iri’s hammer on the bell.”",
    "The upside-down lamps rise. The orchard workers had turned back for one child. “Go back together.”",
    "The child turned back for Pip. The lullaby was Iri singing to calm herself as the bridge broke.",
  ],
  clues = [
    [
      point("Print I", 7, 2),
      point("Print II", 1, 1),
      point("Print III", -5, 0),
    ],
    [-50, -44, -38].map((x, i) => point("Root " + (i + 1), x, -9)),
    ["Lantern", "Hand", "Child", "Fox"].map((n, i) =>
      point(n, [39, 47, 43, 51][i], [-21, -21, -17, -17][i]),
    ),
  ],
  stories = [
    "Nell’s last passenger",
    "A light for the latecomer",
    "Pip’s best impression",
  ],
  prizes = ["Boat charm", "Amber scarf", "Fox pin"],
  errands = [
    [
      point("Empty seat", 14, 1),
      point("Wet trail I", 2, 2),
      point("Wet trail II", -14, -3),
      point("Carved boat", -34, -7),
      sites[0],
    ],
    [
      point("South lamp", -6, 32),
      point("Path lamp", 0, 36),
      point("Last lamp", 6, 32),
    ],
    [iri],
  ],
  finished = [6, 4, 4],
  outcomes = {
    bell: "Iri rings once. The village waits for the echo. Pip barks. This time everyone laughs. They will gather each year to tell the story together.",
    lights:
      "Orren gives every doorstep a lantern. Iri waits until everyone has gone home before lighting hers. The bell stays quiet. Each family can choose its own morning.",
  };
function anchor(o) {
  return group(scene, o.x, o.y, o.z);
}
function solid(p, g, c, x, y, z, w, h = w, d = w) {
  return mesh(p, g, c, x, y, z, w, h, d);
}
function lantern(p, x, y, z) {
  const l = group(p, x, y, z);
  solid(l, tube, 0x7d3a34, 0, 0, 0, 0.27, 0.64);
  mesh(l, rock, 0xffde72, 0, 0, 0, 0.36, 0.28, 0.36, 0, 0, 0, false);
  solid(l, cone, 0x744331, 0, 0.4, 0, 0.38, 0.26);
  glow(l, 0, 0, 0, 0xffc557, 1.9, 0.65);
  return l;
}
function villager(o, c) {
  const p = anchor(o);
  solid(p, cone, c, 0, 0.84, 0, 0.56, 1.65);
  solid(p, round, 0xe8a978, 0, 1.65, 0, 0.35);
  solid(p, rock, 0xe3d5bc, 0, 1.85, -0.05, 0.4, 0.29, 0.38);
  for (const sign of [-1, 1]) {
    solid(p, round, 0x352339, 0.13 * sign, 1.65, 0.32, 0.045);
    solid(p, tube, c, sign * 0.37, 1.06, 0, 0.12, 0.62);
  }
  return p;
}
const elder = villager(iri, 0x457586),
  nell = villager(sites[0], 0xca613a),
  fox = group(elder, 1, 0.36, 0),
  bell = group(elder, -1, 2, 0),
  wheel = group(scene, 12, 1, -4);
solid(fox, rock, 0xf28237, 0, 0, 0, 0.36, 0.34, 0.55);
solid(fox, rock, 0xff9743, 0, 0.24, 0.34, 0.4);
solid(fox, diamond, 0xffd996, 0, 0.12, 0.66, 0.19);
solid(fox, rock, 0xef7326, 0.35, 0.15, -0.45, 0.25, 0.28, 0.5);
for (const s of [-1, 1]) {
  solid(fox, cone, 0xb85228, s * 0.22, 0.6, 0.32, 0.14, 0.4);
  solid(fox, round, 0x271430, s * 0.14, 0.3, 0.67, 0.046);
}
solid(bell, cyl(0.55), 0xb87732, 0, 0, 0, 0.38, 0.63);
solid(bell, round, 0xffd674, 0, -0.35, 0, 0.1);
for (let i = 0; i < 12; i++) {
  const a = (i * PI) / 6;
  mesh(wheel, box, 0x854329, 0, 0, 0, 0.11, 3.7, 0.2, 0, 0, a);
  mesh(
    wheel,
    box,
    0xc28349,
    1.83 * cos(a),
    1.83 * sin(a),
    0,
    0.42,
    1,
    1,
    0,
    0,
    a,
  );
}
function groundRing(o, col, r = 1.1) {
  return mesh(
    scene,
    new T.TorusGeometry(r, 0.055, 5, 40),
    col,
    o.x,
    o.y + 0.23,
    o.z,
    1,
    1,
    1,
    PI / 2,
    0,
    0,
    false,
  );
}
const cursor = groundRing(iri, 0xffed94),
  props = clues.map((row, i) =>
    row.map((o, j) => {
      const p = anchor(o);
      if (!i)
        for (let k = 0; k <= j; k++)
          mesh(
            p,
            new T.TorusGeometry(0.3 + 0.24 * k, 0.046, 5, 30),
            0x82edff,
            0,
            0.18,
            0,
            1,
            1,
            1,
            PI / 2,
            0,
            0,
            false,
          );
      if (i === 1) {
        for (const s of [-1, 1])
          solid(p, tube, 0x904d36, s * 1.45, 1, -3, 0.14, 3);
        lantern(p, 0, 1, -4);
      }
      if (i === 2) {
        solid(p, tube, 0x736185, 0, 0.47, 0, 0.6, 0.94);
        if (j === 0) lantern(p, 0, 1.4, 0);
        if (j === 1)
          for (let f = -2; f <= 2; f++)
            solid(
              p,
              tube,
              0xffde9a,
              f * 0.15,
              1.25,
              0,
              0.065,
              1 - 0.15 * abs(f),
            );
        if (j >= 2) {
          solid(p, rock, 0xffbd8c, 0, 1.4, 0, 0.4);
          if (j === 3)
            for (let s of [-1, 1])
              solid(p, cone, 0xd17345, s * 0.2, 1.84, 0, 0.15, 0.42);
        }
      }
      return p;
    }),
  );
const masks = [
  solid(body, diamond, 0x95e8ff, 0, 0.8, 0.57, 0.21, 0.1, 0.06),
  solid(body, tube, 0xffb02d, 0, 1.19, 0, 0.4, 0.19),
  solid(head, diamond, 0xff8442, 0.34, 0.55, -0.32, 0.14, 0.22, 0.1),
];
const lamps = errands[1].map((o) => lantern(scene, o.x, o.y + 1, o.z)),
  gathering = [-4, -2, 2, 4].map((d, i) =>
    villager(
      point("", iri.x + d, iri.z + 3),
      [0x5086a9, 0xbb4879, 0x866bcd, 0x349880][i],
    ),
  ),
  pathLights = Array.from({ length: 16 }, (_, i) =>
    lantern(scene, -44 + 2.75 * i, 5, -14 - 1.6 * i),
  ),
  skyTrail = Array.from({ length: 14 }, (_, i) =>
    groundRing(point("", sin(i * 0.52) * 6, 14 - i * 4), 0xffda70, 1.6),
  );
const cured = (i) => !!(state.healed & (1 << i)),
  ready = (i) => state.progress[i] === [3, 7, 3][i];
let lastFly = false,
  revealed = -1,
  held = false,
  shotStart = null;
function job(i) {
  const k = state.progress[i];
  if (ready(i) || revealed !== i) return sites[i];
  if (i === 1) return clues[i].find((o, j) => !(k & (1 << j)));
  return clues[i][k];
}
function targetStory() {
  if (!state.won) return null;
  if (battle) return battle.home;
  if (!state.accepted) return iri;
  const pin = state.pin;
  if (pin === 6 && state.charms !== 63) return null;
  if (
    pin >= 3 &&
    state.favors[pin - 3] > 0 &&
    state.favors[pin - 3] < finished[pin - 3]
  ) {
    const i = pin - 3;
    return i === 2 ? iri : errands[i][state.favors[i] - 1];
  }
  if (pin >= 0 && pin < 3 && !cured(pin)) return job(pin);
  if (state.healed !== 7)
    return [0, 1, 2]
      .filter((i) => !cured(i))
      .map(job)
      .sort((a, b) => distance(a) - distance(b))[0];
  if (!state.clapper) return iri;
  return state.ritual ? null : gate;
}
function syncQuest() {
  const o = targetStory();
  el("questType").textContent = battle
    ? "Spirit encounter"
    : !state.won
      ? "Prologue · Journal"
      : state.ritual
        ? "After the storm"
        : "The forgotten bell";
  if (!state.won) return;
  el("goal").textContent = battle ? names[battle.id] : o?.name || "Sun charms";
  el("step").textContent = battle
    ? "J Spark · Q Calm"
    : fly
      ? "Land with ↑ or Space"
      : !o
        ? "Guide · Find charms"
        : o === iri || o === gate
          ? "F · Speak or inspect"
          : clues[0].includes(o)
            ? "Bloom on the ripples"
            : clues[1].includes(o)
              ? "Dash north through posts"
              : clues[2].includes(o)
                ? "F · Touch the figure"
                : sites.some((p, i) => p === o && !ready(i))
                  ? "Guide near the site"
                  : "Guide · Follow the trail";
  el("count").textContent = battle
    ? "♥ " + battle.hp
    : bits(state.healed) + " / 3";
}
function record() {
  save();
  refresh();
  guideTo = 0;
}
function say(title, message, options = []) {
  panel("story");
  el("heading").textContent = title;
  const box = el("storyPanel");
  box.replaceChildren();
  const p = document.createElement("p");
  p.textContent = message;
  box.append(p);
  for (const [label, fn] of options) {
    const b = document.createElement("button");
    b.className = "outline";
    b.textContent = label;
    b.onclick = fn;
    box.append(b);
  }
  box.parentNode.scrollTop = 0;
}
function track(i) {
  state.pin = i;
  record();
  panel("");
  cd.r = 0;
  const o = nearest();
  if (o) {
    guideTo = now + 11;
    desiredYaw = atan2(o.x - pos.x, pos.z - o.z);
  }
  if (i === 5) toast("Meet Pip · Bloom → Windstep → Guide", 5);
  else if (i === 4) toast("Bloom at the three lamps on the south path", 5);
  else if (i === 3) toast("Inspect the ferry seat and follow the tracks", 5);
  else toast(o ? o.name : "No missing charms");
}
function journal() {
  const options = [];
  if (state.accepted && !battle) {
    sites.forEach((o, i) =>
      options.push([
        cured(i) ? "✓ " + gifts[i] : "Track · " + o.name,
        () => (cured(i) ? say(o.name, memories[i]) : track(i)),
      ]),
    );
    options.push(
      ["Follow story", () => track(-1)],
      ["Find sun charms", () => track(6)],
    );
    stories.forEach((s, i) => {
      if (!cured(i)) return;
      const n = state.favors[i];
      if (n === finished[i])
        options.push([
          (state.wear & (1 << i) ? "Remove " : "Wear ") + prizes[i],
          () => {
            state.wear ^= 1 << i;
            record();
            journal();
          },
        ]);
      else
        options.push([
          (n ? "Track " : "Accept ") + s,
          () => {
            state.favors[i] ||= 1;
            track(i);
          },
        ]);
    });
    if (state.ritual)
      for (const id of ["bell", "lights"])
        options.push([
          "Replay · " + (id === "bell" ? "One bell" : "Lanterns"),
          () => say("Remembrance", outcomes[id]),
        ]);
  }
  options.push(
    [
      state.gentle
        ? "Gentle · switch to Standard"
        : "Standard · switch to Gentle",
      () => {
        state.gentle = !state.gentle;
        save();
        journal();
      },
    ],
    [
      state.still ? "Enable motion" : "Reduce motion",
      () => {
        state.still = !state.still;
        save();
        journal();
      },
    ],
  );
  if (battle) options.push(["Leave encounter", leaveFight]);
  say(
    "Field journal",
    !state.won
      ? "Wake three crystals with Bloom, then light the Starwell. Your first flight will stir an old promise."
      : battle
        ? "Dodge the warning. Aim at the binding and use Spark during recovery. Bloom when it opens."
        : !state.accepted
          ? "A bronze feather fell. Follow Guide to Iri and the sleeping fox."
          : state.ritual
            ? outcomes[state.ritual]
            : state.clapper
              ? "Enter the dream on foot at Cloudkeep. Stages restored: " +
                state.stage +
                " / 3."
              : state.healed === 7
                ? "Pip has his own voice again. Speak to Iri."
                : "Follow Guide to any site. Reveal its clues with Guide nearby. Restore each sound by calming its spirit. Tap a gift for its memory.",
    options,
  );
}
function talk() {
  if (!state.accepted) {
    const accept = () => {
      state.accepted = true;
      state.pin = -1;
      record();
    };
    say(
      "A name in a hat",
      "Iri ⁠— Tell me your name again, little witch.\nYou — You stitched it inside my hat.\nIri — I remember doing the stitches.\nPip murmurs in his sleep. “One for the river. Two for the tree. Three for the child who came back for me.”",
      [
        [
          "What happened to Pip?",
          () => {
            accept();
            say(
              "Three lost sounds",
              "He dreams in other people’s voices. Find the missing beat, the orchard call and the lullaby. Use Guide beside each site.",
              [["Choose a route", journal]],
            );
          },
        ],
        [
          "Show me where to start",
          () => {
            accept();
            panel("map");
          },
        ],
      ],
    );
  } else if (state.ritual) say("Morning", outcomes[state.ritual]);
  else if (state.healed === 7) {
    state.clapper = true;
    state.pin = -1;
    record();
    say(
      "A promise without an ending",
      "Pip — We all came home. Somebody should tell the bird.\nIri — I asked Orren to keep the warning safe until we were ready. I forgot to say how he’d know. Take this clapper to the Starwell.",
    );
  } else
    say(
      "The bronze feather",
      bits(state.healed) === 2
        ? "Iri — I made the heron hide the storm. Now he’s taking the people who remember it."
        : state.healed
          ? "Pip opens his eyes. “Go back … together.”"
          : "Pip paddles in his sleep. One for the river, two for the tree …",
    );
}
function decide() {
  function confirm(id) {
    say(
      "Choose this morning?",
      id === "bell"
        ? "Every year the village will meet to remember together."
        : "Each family will choose a private moment. The bell will remain silent.",
      [
        [
          "Confirm",
          () => {
            if (state.stage !== 3 || state.ritual) return;
            state.ritual = id;
            record();
            say("Morning returns", outcomes[id]);
          },
        ],
        ["Back", decide],
      ],
    );
  }
  say(
    "Listen to Orren",
    "“How will I know when the children are ready?”\nYou — We can ask them.\nIri — You can ask me first.",
    [
      ["Ring the bell together", () => confirm("bell")],
      ["Give everyone a lantern", () => confirm("lights")],
    ],
  );
}
function advance(i) {
  if (++state.favors[i] === finished[i]) {
    state.wear |= 1 << i;
    state.pin = -1;
    say(
      prizes[i] + " earned",
      [
        "Nell — Dad carved this boat the morning after he carried Iri home.",
        "One lantern stays lit for whoever is still on the road.",
        "Pip adds a fourth spell. He sneezes.",
      ][i],
    );
  } else
    toast(
      "Next · " +
        (i === 2
          ? ["", "Bloom", "Windstep", "Guide"][state.favors[i]]
          : targetStory().name),
    );
  record();
}
function usable() {
  if (!state.won || battle) return;
  const list = [];
  function add(o, title, fn) {
    if (distance(o) < 2.8) list.push({ o, title, fn });
  }
  if (
    state.accepted &&
    state.pin === 3 &&
    state.favors[0] > 0 &&
    state.favors[0] < 6
  )
    add(targetStory(), "Inspect · " + targetStory().name, () => advance(0));
  if (!state.accepted || (state.healed === 7 && !state.clapper))
    add(iri, "Speak to Iri", talk);
  if (state.accepted) {
    if (state.ritual === "lights")
      errands[1].forEach((p, i) =>
        add(p, "Read lantern", () =>
          say(
            "A private morning",
            [
              "Nell remembers the first crossing in her own boat.",
              "Pip remembers a wet sleeve wrapped around him.",
              "Iri remembers the first night she could sleep.",
            ][i],
          ),
        ),
      );
    if (revealed === 2 && !ready(2))
      clues[2].forEach((o, i) =>
        add(o, o.name, () => {
          if (i === 3) return toast("Pip was the last passenger.");
          if (i !== state.progress[2]) return toast("Next · " + job(2).name);
          state.progress[2]++;
          record();
          toast(ready(2) ? "Return to Violet Rise" : "Next · " + job(2).name);
        }),
      );
    sites.forEach((o, i) =>
      add(
        o,
        cured(i)
          ? "Remember"
          : ready(i)
            ? "Meet " + names[i]
            : "Inspect " + o.name,
        () => {
          if (cured(i)) say(names[i], memories[i]);
          else if (ready(i)) invite(i);
          else
            say(
              o.name,
              [
                "Nell taps the railing. One, two … nothing. Cast Guide, then Bloom on the three ripple marks in order.",
                "Cast Guide. Stand by each glowing root. Face north between the posts and Windstep through.",
                "Guide reveals three poses. Touch the matching figures in order.",
              ][i],
            );
        },
      ),
    );
    add(gate, "Starwell", () =>
      !state.clapper
        ? toast("Return the sounds and speak to Iri.")
        : state.ritual
          ? say("Morning", outcomes[state.ritual])
          : state.stage === 3
            ? decide()
            : invite(3),
    );
    add(iri, "Iri & Pip", talk);
  }
  return list[0];
}
function use() {
  if (paused) return;
  if (battle) return;
  const action = usable();
  if (fly || pos.y > height(pos.x, pos.z) + 0.35)
    return toast("Land to interact");
  if (action) action.fn();
  else toast("Move closer · Guide points the way");
}
function magic(k) {
  if (!state.won) return false;
  if (battle) return counter(k);
  if (fly && state.pin === 5 && distance(iri) < 6) {
    toast("Land to practice");
    return true;
  }
  const o = targetStory();
  if (state.pin === 5 && distance(iri) < 6) {
    const goal = ["", "q", "e", "r"][state.favors[2]];
    if (k === goal) {
      advance(2);
      cd[k] = now + 1;
      ripple(0xffb669);
      return true;
    }
    toast("Pip wants " + { q: "Bloom", e: "Windstep", r: "Guide" }[goal]);
    return true;
  }
  if (k === "r" && state.ritual && !o && state.charms === 63) {
    desiredYaw = atan2(iri.x - pos.x, pos.z - iri.z);
    burst(iri.x, iri.y + 1, iri.z, 0xffd996, 40);
    toast("All memories home");
    return true;
  }
  if (k === "r" && state.accepted && state.pin < 3) {
    const i = sites.findIndex(
      (s, j) => !cured(j) && !ready(j) && distance(s) < 10,
    );
    if (i >= 0) {
      revealed = state.pin = i;
      record();
      cd.r = now + 1.35;
      const dest = job(i);
      guideTo = now + (cured(2) ? 18 : 11);
      desiredYaw =
        i === 1 && distance(dest) < 2
          ? 0
          : atan2(dest.x - pos.x, pos.z - dest.z);
      toast(
        [
          "Bloom · I → II → III",
          "Root circles · face north and Windstep",
          "Touch · Lantern → Hand → Child",
        ][i],
        5,
      );
      return true;
    }
  }
  if (fly && k === "q" && o && distance(o) < 4) {
    toast("Land first");
    return true;
  }
  if (k === "q" && !fly) {
    if (state.pin === 4 && o && distance(o) < 3) advance(1);
    else if (revealed === 0 && !ready(0)) {
      const j = clues[0].findIndex((p) => distance(p) < 2.8);
      if (j >= 0) {
        if (j === state.progress[0]) state.progress[0]++;
        record();
        toast(ready(0) ? "Return to Nell" : "Next · " + job(0).name);
      }
    }
  }
  return false;
}
function crossing(x, z) {
  if (revealed !== 1 || fly || battle || ready(1) || z <= -12 || pos.z > -12)
    return;
  const at = x + ((pos.x - x) * (z + 12)) / (z - pos.z);
  const i = clues[1].findIndex((o) => abs(o.x - at) < 1.5);
  if (i < 0 || state.progress[1] & (1 << i)) return;
  state.progress[1] |= 1 << i;
  record();
  toast(ready(1) ? "Return to Amber Grove" : "A lantern turns upright");
}
// Shared encounter clock. Stage rewards are committed before another warning starts.
const spirit = group(),
  copies = [group(), group()],
  bronzeWings = [];
function creature(p) {
  solid(p, rock, 0x543774, 0, 0, 0, 0.78, 0.84, 0.72);
  for (const s of [-1, 1]) {
    solid(p, cone, 0xffaf71, s * 0.4, 0.74, 0, 0.23, 0.64);
    mesh(
      p,
      round,
      0xfff8a9,
      s * 0.24,
      0.13,
      0.66,
      0.094,
      0.15,
      0.08,
      0,
      0,
      0,
      false,
    );
  }
}
creature(spirit);
copies.forEach(creature);
for (const s of [-1, 1]) {
  const w = group(spirit, s * 0.4, 0, 0);
  bronzeWings.push(w);
  for (let j = 0; j < 5; j++)
    mesh(
      w,
      diamond,
      j % 2 ? 0xffae5b : 0xffdf83,
      s * (0.75 + j * 0.24),
      0.3 - j * 0.13,
      0,
      0.49,
      1 - j * 0.1,
      0.15,
      0,
      0,
      -s * 0.8,
    );
}
const neck = group(spirit);
solid(neck, tube, 0xd18c47, 0, 1, 0, 0.23, 2);
solid(neck, rock, 0xf4c078, 0, 2, 0, 0.54);
mesh(neck, cone, 0xfd9232, 0, 2, 0.85, 0.24, 1.44, 0.24, PI / 2);
const field = groundRing(gate, 0xa4f7ff, 14),
  hazard = groundRing(gate, 0xff6749, 1),
  stripe = solid(scene, box, 0xf3494d, 0, 0, 0, 1.8, 0.13, 7),
  lines = [-1, 0, 1].map(() =>
    solid(scene, box, 0xff6946, 0, 0, 0, 3, 0.1, 10),
  ),
  bolt = solid(scene, diamond, 0xfcdb64, 0, 0, 0, 0.2),
  decoy = lantern(scene, 0, 0, 0);
const torches = [-1, 0, 1].map((i) => groundRing(gate, 0x79ffcd, 1.8));
function invite(i) {
  say(
    names[i],
    i === 3
      ? "“I was told to keep them safe.” Three trials await inside. Each completed stage is saved."
      : "Unbind the spirit with Spark during recovery, then Bloom nearby. Leave the circle or open the journal to retreat.",
    [
      [i === 3 ? "Enter the dream" : "Start encounter", () => startFight(i)],
      ["Stay outside", () => panel("")],
    ],
  );
}
function startFight(id) {
  const home = id === 3 ? gate : sites[id];
  battle = {
    id,
    home,
    hp: state.gentle ? 7 : 5,
    limit: state.gentle ? 7 : 5,
    shield: 0,
    next: 0,
    decoyAt: 0,
    until: 0,
  };
  fly = false;
  dashTime = vy = 0;
  cd.q = cd.r = cd.e = 0;
  panel("");
  record();
  roundStart();
}
function roundStart() {
  const b = battle;
  b.kind = b.id === 3 ? state.stage : b.id;
  b.power = b.id === 3 ? [0, 2, 0][b.kind] : [3, 4, 3][b.kind];
  pos.set(b.home.x, b.home.y, b.home.z + 3);
  pos.y = height(pos.x, pos.z);
  tilt = 0.48;
  yaw = 0;
  desiredYaw = null;
  dashTime = 0;
  warn();
}
function warn() {
  const b = battle,
    h = b.home;
  b.mark = point("", h.x, h.z - 1);
  b.hit = false;
  b.seen = false;
  b.hold = 0;
  b.shot = null;
  b.lane = floor(rand() * 3) - 1;
  b.aim = b.until > now ? decoy.position.clone() : pos.clone();
  b.until = 0;
  b.angle = atan2(b.aim.x - b.mark.x, b.aim.z - b.mark.z);
  if (b.kind === 2) b.mark = point("", h.x + b.lane * 4, h.z - 1);
  b.phase = "warn";
  b.left =
    (b.id === 3 ? (b.kind === 2 ? 10 : 1.5) : [1.1, 1.4, 1.5][b.kind]) *
    (state.gentle ? 1.5 : 1);
}
function leaveFight() {
  if (!battle) return;
  const o = battle.home;
  battle = null;
  held = false;
  pos.set(o.x, height(o.x, o.z + 2), o.z + 2);
  dashTime = vy = 0;
  panel("");
  record();
}
function hurt() {
  const b = battle;
  if (b.hit || b.shield > now) return;
  b.hit = true;
  if (dashTime > (state.gentle ? 0 : 0.09)) {
    if (cured(1) && b.id !== 3 && b.decoyAt <= now) {
      decoy.position.copy(pos);
      decoy.position.y += 1;
      b.until = now + 2;
      b.decoyAt = now + 8;
    }
    return;
  }
  b.shield = now + (state.gentle ? 2 : 1.2);
  b.hp--;
  sound(230, 0.22, 98);
  ripple(0xff6060);
  syncQuest();
  if (!b.hp) {
    const i = b.id;
    leaveFight();
    say("Catch your breath", "Your puzzles and completed stages are safe.", [
      ["Retry", () => startFight(i)],
      ["Return to trail", () => panel("")],
    ]);
  }
}
function revealHeart() {
  battle.phase = "open";
  battle.left = state.gentle ? 10 : 6;
  battle.shot = null;
  sound(600, 0.25, 1000);
}
function success() {
  const b = battle,
    i = b.id;
  burst(pos.x, pos.y + 1, pos.z, 0xffd782, 42);
  sound(530, 0.5, 1280);
  if (i === 3) {
    state.stage++;
    record();
    if (state.stage === 3) {
      leaveFight();
      say(
        "Orren bows",
        "The bronze wings fold. A frightened voice waits beneath the bell.",
        [["Listen", decide]],
      );
      return;
    }
    b.hp = min(b.hp + 1, b.limit);
    roundStart();
    syncQuest();
    return;
  }
  state.healed |= 1 << i;
  state.pin = revealed = -1;
  leaveFight();
  say(
    gifts[i],
    memories[i] +
      " " +
      [
        "",
        "Pip wakes at Iri’s door.",
        "A crack splits the bronze feather. Iri is ready to talk.",
        "Pip calls you home.",
      ][bits(state.healed)],
  );
}
function counter(k) {
  const b = battle;
  if (k === "r") {
    b.seen = true;
    desiredYaw = atan2(b.mark.x - pos.x, pos.z - b.mark.z);
    cd.r = now + 1.35;
    return true;
  }
  if (k === "q") {
    if (b.phase !== "open") toast("Expose the binding first");
    else if (distance(b.mark) > (state.gentle ? 6 : 5))
      toast("Move closer · " + Math.ceil(distance(b.mark)) + " m");
    else {
      cd.q = now + 1.1;
      success();
    }
    return true;
  }
  return false;
}
function aimed(b) {
  const d = distance(b.mark);
  return (
    b.phase === "rest" &&
    d <= 14 &&
    (b.kind !== 2 || b.seen) &&
    (d < 0.5 ||
      cos(atan2(b.mark.x - pos.x, pos.z - b.mark.z) - yaw) >
        cos(((state.gentle ? 75 : 50) * PI) / 180))
  );
}
function spark() {
  const b = battle;
  if (!b || paused || b.next > now || b.shot || !aimed(b)) return;
  b.next = now + 0.45;
  b.shot = pos.clone();
  b.shot.y += 1.3;
  sound(1200, 0.14, 520);
}
function fightTick(dt) {
  const b = battle,
    h = b.home,
    k = b.kind,
    final = b.id === 3,
    m = b.mark;
  if (distance(h) > 14) {
    leaveFight();
    return;
  }
  b.left -= dt;
  const dx = pos.x - m.x,
    dz = pos.z - m.z;
  if (b.shot) {
    const goal = V(m.x, m.y + 1.4, m.z),
      d = b.shot.distanceTo(goal);
    if (
      !final &&
      blocks.some(
        (o) =>
          hypot(b.shot.x - o.x, b.shot.z - o.z) < o.r &&
          b.shot.y < o.y + (o.h || 4),
      )
    ) {
      b.shot = null;
      return;
    }
    b.shot.lerp(goal, min(1, (28 * dt) / max(0.001, d)));
    if (d <= 28 * dt) {
      b.shot = null;
      if (--b.power <= 0) revealHeart();
    }
  }
  if (b.phase === "open") {
    if (b.left <= 0) {
      b.power = 1;
      warn();
    }
    return;
  }
  if (b.phase === "rest") {
    if (b.left <= 0 && !b.shot) warn();
    return;
  }
  if (final && k === 2) {
    b.hold = held && b.seen && distance(m) < 2 ? b.hold + dt : 0;
    if (b.hold >= 1.5) {
      success();
      return;
    }
    if (b.left <= 0) warn();
    return;
  }
  if (b.phase === "warn") {
    if (b.left > 0) return;
    if (final && k === 1) {
      if (abs(dx - b.lane * 4) > 1.9) {
        hurt();
        if (battle) warn();
        return;
      }
      b.phase = "rest";
      b.left = 6;
      b.power = 2;
      return;
    }
    b.phase = "attack";
    b.left = final ? 1.5 : [0.6, 3, 1.8][k];
    b.elapsed = 0;
  }
  b.elapsed += dt;
  if (final) {
    b.radius = 12 * max(0, b.left / 1.5);
    if (abs(distance(m) - b.radius) < 0.55 && dx < 1.8) {
      const hp = b.hp;
      hurt();
      if (!battle) return;
      if (b.hp < hp) {
        warn();
        return;
      }
    }
    if (b.left <= 0) revealHeart();
    return;
  }
  const line = dx * sin(b.angle) + dz * cos(b.angle),
    side = abs(dx * cos(b.angle) - dz * sin(b.angle));
  if (k === 1) {
    if (distance(b.aim) < 2.5) {
      if (dashTime > 0) {
        b.left = 0;
        if (dashTime > 0.09 || state.gentle) hurt();
      } else hurt();
    }
  } else if (
    side < (k === 0 ? 1 : 1.7) &&
    abs(line - b.elapsed * (k === 0 ? 11.66 : 5)) < 0.9
  )
    hurt();
  if (battle && b.left <= 0) {
    b.phase = "rest";
    b.left = [2.5, 2.8, 3][k];
  }
}
const friendly = sites.map((o, i) => {
  const p = anchor(o);
  creature(p);
  p.scale.setScalar(0.5);
  return p;
});
const ferryLights = Array.from({ length: 7 }, (_, i) =>
  lantern(scene, 10 - 5 * i, 2, river(10 - 5 * i)),
);
const gusts = Array.from({ length: 6 }, () =>
  mesh(scene, diamond, 0xd5faff, 0, 0, 0, 0.07, 0.45, 0.07, 0, 0, 0, false),
);
function worldFrame() {
  const b = battle,
    t = state.still ? 0 : now;
  el("fight").hidden = el("spark").hidden = !b;
  el("use").hidden = b ? !(b.id === 3 && b.kind === 2) : !state.won;
  const act = usable();
  friendly.forEach((p, i) => {
    p.visible = cured(i);
    p.position.set(
      sites[i].x + 1.65,
      sites[i].y + 0.9 + 0.2 * sin(t * 2),
      sites[i].z,
    );
  });
  ferryLights.forEach((p) => (p.visible = cured(0)));
  gusts.forEach((p, i) => {
    p.visible = cured(2);
    p.position.set(
      43 + 1.2 * sin(i + t),
      sites[2].y + ((i + t * 2) % 6),
      -24 + cos(i + t),
    );
  });
  if (state.won && fly !== lastFly) {
    lastFly = fly;
    syncQuest();
  }
  if (b) el("spark").style.color = aimed(b) ? "#78ffce" : "#cad1df";
  el("use").textContent = b
    ? "Hold F"
    : fly
      ? "Land first"
      : act
        ? "F · " + act.title
        : "F · Inspect";
  for (const obj of [
    stripe,
    hazard,
    bolt,
    decoy,
    ...lines,
    ...torches,
    ...copies,
  ])
    obj.visible = false;
  field.visible = spirit.visible = !!b;
  const target = nearest();
  cursor.visible = !!target && state.won;
  if (cursor.visible) cursor.position.set(target.x, target.y + 0.25, target.z);
  elder.visible = nell.visible = wheel.visible = state.won;
  for (const p of [elder, nell])
    p.rotation.y = atan2(pos.x - p.position.x, pos.z - p.position.z);
  fox.rotation.z = state.healed ? 0.06 * sin(t * 2) : 1.22;
  bell.rotation.z = state.ritual === "bell" ? 0.38 * sin(t * 3) : 0;
  if (cured(0)) wheel.rotation.z = -t * 0.6;
  gathering.forEach((g) => (g.visible = state.ritual === "bell"));
  lamps.forEach(
    (p, i) => (p.visible = state.ritual === "lights" || state.favors[1] > i),
  );
  pathLights.forEach((p) => (p.visible = cured(1)));
  skyTrail.forEach((p, i) => {
    p.visible = !!state.ritual;
    p.rotation.x = 0;
    p.position.y = 10.5 + height(p.position.x, p.position.z) + sin(t + i) * 0.3;
  });
  masks.forEach((p, i) => (p.visible = !!(state.wear & (1 << i))));
  props.forEach((row, i) =>
    row.forEach((p, j) => {
      p.visible = state.accepted && (i !== 0 || revealed === 0 || cured(0));
      if (i === 1) {
        const done = state.progress[1] & (1 << j);
        p.children[2].position.y = done ? 3 : 0.7;
        p.children[2].rotation.z = done ? 0 : PI;
      }
      if (i === 0)
        p.position.y = clues[i][j].y + (state.progress[0] > j ? 0.38 : 0);
    }),
  );
  if (!b) return;
  const m = b.mark,
    k = b.kind,
    final = b.id === 3;
  field.position.set(b.home.x, b.home.y + 0.1, b.home.z);
  spirit.position.set(m.x, m.y + 1.45 + 0.14 * sin(t * 3), m.z);
  spirit.rotation.y = atan2(pos.x - m.x, pos.z - m.z);
  bronzeWings.forEach((w, i) => {
    w.visible = final || k === 1;
    w.rotation.z = (i ? 1 : -1) * (0.4 * sin(t * 5) + state.stage * 0.2);
  });
  neck.visible = final;
  if (k === 2) {
    let j = 0;
    for (const lane of [-1, 0, 1]) {
      const x = b.home.x + lane * 4,
        y = height(x, m.z);
      const r = torches[lane + 1];
      r.visible = b.seen && lane === b.lane;
      r.position.set(x, y + 0.16, m.z);
      if (lane !== b.lane) {
        const p = copies[j++];
        p.visible = !b.seen;
        p.position.set(x, y + 1.4, m.z);
      }
    }
  }
  if (b.shot) {
    bolt.visible = true;
    bolt.position.copy(b.shot);
  }
  decoy.visible = now < b.until;
  const warn = b.phase === "warn",
    atk = b.phase === "attack";
  let msg = "";
  if (b.phase === "open") msg = "Bloom now · " + Math.ceil(distance(m)) + " m";
  else if (b.phase === "rest")
    msg =
      (k === 2 && !b.seen
        ? "Guide reveals the real kit"
        : aimed(b)
          ? "◎ Spark · J"
          : "Face spirit · R to aim") +
      " · " +
      b.power;
  else if (final && k === 2)
    msg = !b.seen
      ? "Guide · reveal the true echo"
      : distance(m) > 2
        ? "Enter the bright circle"
        : "Hold F · " + floor((b.hold / 1.5) * 100) + "%";
  else if (final && k === 1) {
    msg = "Stand in the clear lane · " + ["West", "Center", "East"][b.lane + 1];
    lines.forEach((line, i) => {
      line.visible = true;
      line.position.set(m.x + 4 * (i - 1), m.y + 0.26, m.z + 3);
      line.material = newLane[i - 1 === b.lane ? 1 : 0];
    });
  } else if (final || k === 1) {
    const p = final ? m : b.aim;
    hazard.visible = true;
    hazard.position.set(p.x, height(p.x, p.z) + 0.27, p.z);
    hazard.scale.setScalar(final ? (warn ? 12 : b.radius) : 2.5);
    msg = final ? "Dash through · or stand 3 m east" : "Leave the ash circle";
  } else {
    stripe.visible = true;
    stripe.rotation.y = b.angle;
    const d = warn ? 3.5 : b.elapsed * (k === 0 ? 11.66 : 5);
    stripe.scale.z = warn ? 7 : 1.1;
    stripe.position.set(
      m.x + d * sin(b.angle),
      m.y + 0.38,
      m.z + d * cos(b.angle),
    );
    if (atk && k === 0) {
      spirit.position.x = stripe.position.x;
      spirit.position.z = stripe.position.z;
    }
    msg = k === 2 ? "Guide, then sidestep" : "Sidestep the rush";
  }
  el("fight").textContent = msg + " · " + max(0, b.left).toFixed(1) + "s";
}
const newLane = [0xdb485c, 0x40ffd2].map(
  (color) =>
    new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.65 }),
);
el("quest").onclick = journal;
el("quest").setAttribute("title", "Journal · Tab");
el("exitFight").onclick = leaveFight;
el("book").onclick = journal;
el("spark").onclick = spark;
el("use").onpointerdown = (e) => {
  e.currentTarget.setPointerCapture(e.pointerId);
  held = true;
  if (!battle) use();
};
el("use").onlostpointercapture = () => (held = false);
el("view").onpointerup = (e) => {
  if (
    shotStart &&
    shotStart.id === e.pointerId &&
    performance.now() - shotStart.t <= 250 &&
    shotStart.d <= 6
  )
    spark();
  shotStart = null;
};
function begin(skip) {
  if (skip) {
    state.won = true;
    state.stones = 7;
    record();
  }
  el("welcome").hidden = true;
  el("hud").hidden = false;
  panel("");
  if (state.stage === 3 && !state.ritual) decide();
}
el("begin").textContent = existing ? "Continue journey" : "Start journey";
el("begin").onclick = () => begin(false);
el("skip").hidden = state.won;
el("skip").onclick = () => {
  if (!el("skip").dataset.confirm) {
    el("skip").dataset.confirm = "yes";
    el("skip").textContent = "Confirm · unlock flight and skip crystals";
  } else begin(true);
};
el("difficulty").onclick = () => {
  state.gentle = !state.gentle;
  el("difficulty").textContent = state.gentle ? "Gentle" : "Standard";
  save();
};
el("difficulty").textContent = state.gentle ? "Gentle" : "Standard";
