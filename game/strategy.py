"""Grid games. Coordinates start in the top left and increase right and down."""

import pygame as pg
from core import (
    Audio,
    COLORS,
    DARK,
    FAINT,
    GOLD,
    Game,
    ICE,
    LINE,
    MINT,
    PINK,
    RED,
    V,
    W,
    WHITE,
    box,
    choose,
    clamp,
    dirs,
    dot,
    line,
    rand,
    sprite,
    star,
    text,
    tile,
)


def cells(w, h):
    return [(x, y) for y in range(h) for x in range(w)]


def add(p, q):
    return p[0] + q[0], p[1] + q[1]


def links(p, w, h):
    for v in dirs:
        x, y = add(p, v)
        if 0 <= x < w and 0 <= y < h:
            yield (x, y)


def board(s, x, y, w, h, n):
    box(s, DARK, (x - 5, y - 5, w * n + 10, h * n + 10), 10)
    for i, j in cells(w, h):
        box(s, "#202941" if (i + j) % 2 else "#242f4b", (x + n * i, y + n * j, n - 1, n - 1), 3)


class Sprout(Game):
    def setup(self):
        self.tail = [(10 - i, 7) for i in range(5)]
        self.facing = self.next = (1, 0)
        self.food = (16, 7)
        self.delay = 0.45

    def update(self, d, k):
        v = k.arrow
        if v != (0, 0) and add(v, self.facing) != (0, 0):
            self.next = v
        self.delay -= d
        if self.delay > 0:
            return
        self.facing = self.next
        self.delay = 0.165 - .015 * self.stage - 0.004 * self.score
        p = add(self.tail[0], self.next)
        if p in self.tail[:-1] or not (0 <= p[0] < 26 and 0 <= p[1] < 15):
            self.end(False)
            return
        self.tail.insert(0, p)
        if p == self.food:
            self.point()
            self.food = choose([a for a in cells(26, 15) if a not in self.tail])
            if self.score >= 12:
                self.end()
        else:
            self.tail.pop()
        self.status = f"{self.score} / 12 fruit"

    def draw(self, s):
        board(s, 110, 25, 26, 15, 30)
        for n, (i, j) in enumerate(self.tail):
            tile(s, WHITE if n == 0 else MINT, (111 + 30 * i, 26 + 30 * j, 28, 29), 8)
        i, j = self.tail[0]
        for sign in [-1, 1]:
            dot(
                s,
                DARK,
                V(125 + i * 30, 40 + j * 30)
                + V(self.facing) * 6
                + V(self.facing).rotate(90) * sign * 6,
                3,
            )
        x, y = self.food
        dot(s, RED, (125 + x * 30, 40 + y * 30), 12)
        dot(s, MINT, (130 + x * 30, 29 + y * 30), 5)


class Labyrinth(Game):
    def setup(self):
        self.p = (1, 1)
        self.open = {self.p}
        stack = [self.p]
        while stack:
            a = stack[-1]
            opts = [(a[0] + x * 2, a[1] + y * 2) for x, y in dirs]
            opts = [b for b in opts if 0 < b[0] < 30 and 0 < b[1] < 16 and b not in self.open]
            if not opts:
                stack.pop()
                continue
            b = choose(opts)
            self.open.update([b, ((a[0] + b[0]) // 2, (a[1] + b[1]) // 2)])
            stack.append(b)
        self.gems = {(1, 15), (29, 1), (15, 7)}
        self.gems.update([(9, 9), (23, 11)][:self.stage])
        self.delay = 0
        self.trail = set()

    def update(self, d, k):
        self.delay -= d
        v = k.arrow
        if v == (0, 0) and self.delay <= 0:
            v = k.step(k.held)
        if v in dirs:
            self.delay = 0.095
            p = add(self.p, v)
            if p in self.open:
                self.trail.add(self.p)
                self.p = p
                if p in self.gems:
                    self.gems.remove(p)
                    self.point(100)
                if p == (29, 15) and not self.gems:
                    self.point(max(1, 300 - int(self.t)))
                    self.end()
        self.status = f"{len(self.gems)} gems left" if self.gems else "Exit open"

    def draw(self, s):
        for x, y in cells(31, 17):
            p = V(80 + 28 * x, 26 + 28 * y)
            if (x, y) not in self.open:
                tile(s, "#4862a4", (p.x - 14, p.y - 14, 28, 28), 4)
            elif (x, y) in self.trail:
                dot(s, FAINT, p, 3)
            if (x, y) in self.gems:
                sprite(s, "gem", p, 2, GOLD)
        star(s, (892, 446), 14, RED if self.gems else MINT)
        sprite(s, "bear", (80 + 28 * self.p[0], 26 + 28 * self.p[1]), 2, ICE)


class Cargo(Game):
    def setup(self):
        self.walls = {(x, y) for x, y in cells(11, 8) if x in (0, 10) or y in (0, 7)}
        self.walls.update([(5, 2), (5, 3), (5, 4), (2, 4), (8, 4)])
        self.p = (5, 6)
        self.crates = {(3, 3), (7, 3), (5, 5)}
        self.goals = {(3, 1), (7, 1), (2, 5)}
        if self.stage:
            # Reflect the entire solvable warehouse, including the player.
            def reflect(p):
                x, y = p
                return (10 - x, y) if self.stage == 1 else (x, 7 - y)
            self.p = reflect(self.p)
            self.walls, self.crates, self.goals = [set(map(reflect, a)) for a in (self.walls, self.crates, self.goals)]
        self.past = []

    def update(self, d, k):
        if pg.K_u in k.down and self.past:
            self.p, self.crates = self.past.pop()
        if k.arrow in dirs:
            q = add(self.p, k.arrow)
            z = add(q, k.arrow)
            if q in self.walls or (q in self.crates and z in self.crates | self.walls):
                return
            self.past.append((self.p, self.crates.copy()))
            if q in self.crates:
                self.crates.remove(q)
                self.crates.add(z)
                Audio.play("pick" if z in self.goals else "tap")
            self.p = q
            if self.goals == self.crates:
                self.score = max(1, 200 - len(self.past))
                self.end()
        self.status = f"{len(self.past)} moves"

    def draw(self, s):
        board(s, 181, 18, 11, 8, 58)
        for i, j in cells(11, 8):
            p = V(210 + i * 58, 47 + j * 58)
            if (i, j) in self.walls:
                tile(s, "#53629d", (p.x - 28, p.y - 28, 56, 56))
            if (i, j) in self.goals:
                dot(s, MINT, p, 19, 5)
            if (i, j) in self.crates:
                tile(s, MINT if (i, j) in self.goals else GOLD, (p.x - 24, p.y - 24, 48, 48))
                for a in [-1, 1]:
                    line(s, DARK, p + V(14, a * 14), p - V(14, a * 14), 4)
            if (i, j) == self.p:
                sprite(s, "bear", p, 3, PINK)


class Crosswalk(Game):
    def setup(self):
        self.p = (10, 9)
        self.start = 0
        self.cars = []
        for i in [1, 2, 3, 5, 6, 7, 8]:
            for n in range(4):
                self.cars.append([n * 275 + rand(0, 68), i, choose(COLORS)])

    def update(self, d, k):
        if k.arrow in dirs:
            x, y = add(self.p, k.arrow)
            self.p = (clamp(x, 0, 19), clamp(y, 0, 9))
            Audio.play()
        if self.p[1] == 0:
            self.point(1, (self.p[0] * 50 + 25, 25))
            self.p = (10, 9)
            if self.score >= 3:
                self.end()
        for car in self.cars:
            x, i, _ = car
            car[0] = (x + d * (124 + self.stage * 23 + 19 * (i % 4) + self.score * 25) * (-1) ** i + 50) % 1100 - 50
            if self.p[1] == i and abs(self.p[0] * 50 + 25 - car[0]) < 42 and not self.inv:
                self.hurt((car[0], i * 50 + 25))
                self.p = (10, 9)
        self.status = f"{self.score} / 3 trips"

    def draw(self, s):
        for y in range(10):
            if y in [0, 4, 9]:
                box(s, "#206960", (0, y * 50, W, 50), 0)
            else:
                for x in range(0, W, 60):
                    line(s, LINE, (x, y * 50), (x + 27, y * 50), 3)
        for x, i, c in self.cars:
            sprite(s, "car", (x, i * 50 + 25), 4, c, 90 if i % 2 else -90)
        if self.visible():
            sprite(s, "frog", (self.p[0] * 50 + 25, self.p[1] * 50 + 25), 3, MINT)
        for n in range(3):
            dot(s, RED if n < self.hp else DARK, (25 + n * 30, 25), 10)


class Tint(Game):
    def setup(self):
        self.left = 19 - self.stage
        # Reject boards for which our simple solver cannot find a winning route.
        while True:
            self.grid = {p: rand(0, 4) for p in cells(10, 10)}
            self.region()
            reach = self.own.copy()
            for _ in range(self.left):
                reach = max((self.grow(reach, i) for i in range(5)), key=len)
                if len(reach) == 100:
                    return

    def grow(self, reach, i):
        connected = reach.copy()
        stack = list(reach)
        while stack:
            for p in links(stack.pop(), 10, 10):
                if p not in connected and self.grid[p] == i:
                    connected.add(p)
                    stack.append(p)
        return connected

    def region(self):
        self.own = self.grow({(0, 0)}, self.grid[0, 0])

    def update(self, d, k):
        if k.click:
            for i in range(5):
                if k.pos.distance_to((815, 94 + i * 78)) < 33 and i != self.grid[0, 0]:
                    for p in self.own:
                        self.grid[p] = i
                    self.left -= 1
                    self.region()
                    self.score = len(self.own)
                    Audio.play()
                    if self.score == 100:
                        self.score += self.left * 10
                        self.end()
                    elif not self.left:
                        self.end(False)
        self.status = f"{self.left} turns"

    def draw(self, s):
        for (x, y), i in self.grid.items():
            p = (250 + x * 46, 43 + y * 46)
            tile(s, COLORS[i], (p[0] - 21, p[1] - 21, 43, 44))
            if (x, y) in self.own:
                dot(s, DARK, p, 5)
        for i in range(5):
            dot(s, COLORS[i], (815, 94 + i * 78), 29)
            if i == self.grid[0, 0]:
                dot(s, WHITE, (815, 94 + i * 78), 34, 3)
        text(s, f"{len(self.own)}%", (112, 250), 32)


class Circuit(Game):
    def setup(self):
        self.grid = {p: set() for p in cells(7, 5)}
        self.root = [(3, 2), (0, 2), (6, 4)][self.stage]
        seen = {self.root}
        # A spanning tree ensures at least one solution for each board.
        while len(seen) < 35:
            p, i, q = choose(
                [
                    (p, i, add(p, v))
                    for p in seen
                    for i, v in enumerate(dirs)
                    if add(p, v) in self.grid and add(p, v) not in seen
                ]
            )
            self.grid[p].add(i)
            self.grid[q].add((i + 2) % 4)
            seen.add(q)
        for p in self.grid:
            self.rotate(p, rand(0, 3))
        self.turns = 0
        self.flow()

    def rotate(self, p, n):
        self.grid[p] = {(i + n) % 4 for i in self.grid[p]}

    def flow(self):
        self.lit = {self.root}
        stack = [self.root]
        while stack:
            p = stack.pop()
            for i in self.grid[p]:
                q = add(p, dirs[i])
                if q not in self.lit and (i + 2) % 4 in self.grid.get(q, ()):
                    self.lit.add(q)
                    stack.append(q)
        self.status = f"{len(self.lit)} / 35 lit"

    def update(self, d, k):
        if k.click or k.right:
            q = self.cell(k, 185, 25, 7, 5, 90)
            if q:
                self.rotate(q, -1 if k.right else 1)
                self.turns += 1
                self.flow()
                Audio.play()
                if len(self.lit) == 35:
                    self.score = max(1, 300 - self.turns)
                    self.end()

    def draw(self, s):
        board(s, 185, 25, 7, 5, 90)
        for (x, y), paths in self.grid.items():
            p = V(230 + 90 * x, 70 + 90 * y)
            c = MINT if (x, y) in self.lit else "#7384ad"
            for i in paths:
                line(s, c, p, p + V(dirs[i]) * 44, 11)
            dot(s, c, p, 14)
            dot(s, DARK, p, 6)
            if (x, y) == self.root:
                star(s, p, 16, GOLD)
