// Playwright page.evaluate script. Use a fresh context with requestAnimationFrame stubbed before navigation.
// Step the actual movement and combat simulation at 90 Hz between camp visits.
() => {
  const results = [];
  function check(x, why) {
    if (!x) throw Error(why + " · " + region.name + " " + pos.toArray());
  }
  function tick() {
    time += 1 / 90;
    move(1 / 90);
  }
  function hike(dest) {
    yaw = atan2(dest.x - pos.x, pos.z - dest.z);
    keys.add("KeyW");
    keys.add("ShiftLeft");
    keys.add("Space");
    let wall = 0;
    for (let i = 0; i < 7000 && pos.z > dest.z + 0.2; i++) {
      tick();
      if (climbing) wall++;
    }
    resetInput();
    check(dist2(pos, dest) < 1, "failed route");
    return wall;
  }
  function win() {
    keys.add("KeyJ");
    for (let i = 0; i < 4000 && combat; i++) {
      cast("KeyQ");
      tick();
    }
    resetInput();
    check(!combat, "fight never ends");
    if (el("panel").open) el("panel").close();
  }
  for (const r of realms) {
    travel(r);
    interact();
    el("choices").firstChild.click();
    check(done("started"), "npc");
    let ascent = hike(r.pass);
    interact();
    check(combat, "pass");
    win();
    check(done("passes"), "lost pass");
    ascent += hike(r.peak);
    interact();
    for (let i = 0; i < 350; i++) tick();
    check(skyMode, "lift");
    interact();
    check(combat, "start");
    win();
    check(done("stars"), "lost boss");
    results.push([r.name, ascent, r.sky.y]);
  }
  const before = JSON.stringify(logbook);
  battleMenu();
  el("choices").firstChild.click();
  check(practice && combat, "battle menu");
  function steps(n) {
    for (let i = 0; i < n; i++) tick();
  }
  cast("Digit1");
  steps(45);
  check(energy === 1, "bolt");
  cast("Digit2");
  check(ward > time, "ward");
  cast("Digit3");
  check(dash > time, "dash");
  steps(22);
  cast("Digit4");
  const ready = cooldown.Digit4;
  steps(2);
  cast("Digit4");
  check(cooldown.Digit4 === ready, "cooldown");
  cast("Digit5");
  steps(55);
  check(enemies[0].frozen > time, "ice");
  cast("Digit6");
  steps(30);
  check(enemies[0].hp === 30, "spell damage");
  health = 2;
  cast("Digit7");
  check(health === 5, "heal");
  shoot(enemies[0].obj.position, pos, false);
  cast("Digit8");
  steps(1);
  check(!shots.some((s) => !s.friendly), "vortex");
  cast("Digit9");
  check(energy < 10 && !shots.length, "early nova");
  keys.add("Digit1");
  for (let i = 0; i < 500 && energy < 10; i++) tick();
  resetInput();
  check(energy === 10, "charge");
  cast("Digit9");
  check(energy === 0, "nova");
  steps(80);
  check(enemies[0].hp <= 15, "nova damage");
  win();
  check(el("topic").textContent === "Duel won", "practice");
  check(JSON.stringify(logbook) === before, "practice save");
  return results;
};
