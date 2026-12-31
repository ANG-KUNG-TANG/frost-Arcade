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
  return results;
};
