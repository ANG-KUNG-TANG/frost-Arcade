"""Memory, deduction, number and board games."""

import pygame as pg
import math
import random
from core import (
    Audio,
    COLORS,
    DARK,
    FAINT,
    GOLD,
    Game,
    LILAC,
    LINE,
    MINT,
    PANEL,
    PINK,
    RED,
    SPRITES,
    V,
    WHITE,
    box,
    choose,
    dirs,
    dot,
    line,
    poly,
    rand,
    sprite,
    star,
    text,
    tile,
)
from strategy import cells, links


class Pairs(Game):
    def setup(self):
        self.deck = list(range(10)) * 2
        random.shuffle(self.deck)
        self.open = []
        self.found = set()
        self.timer = self.moves = 0

    def update(self, d, k):
        if len(self.open) == 2:
            self.timer -= d
            if self.timer <= 0:
                self.open = []
            return
        if k.click:
            cell = self.cell(k, 220, 26, 5, 4, 112)
            if not cell:
                return
            i = cell[0] + cell[1] * 5
            if i in self.open or i in self.found:
                return
            self.open.append(i)
            Audio.play()
            if len(self.open) == 2:
                self.moves += 1
                a, b = self.open
                if self.deck[a] == self.deck[b]:
                    self.point(10)
                    self.found.update(self.open)
                    self.open = []
                    if len(self.found) == 20:
                        self.score += max(0, 50 - self.moves)
                        self.end()
                else:
                    self.timer = 0.76 - self.stage * .17
        self.status = f"{len(self.found)//2} / 10 pairs"

    def draw(self, s):
        for i, v in enumerate(self.deck):
            p = V(276 + i % 5 * 112, 82 + i // 5 * 112)
            shown = i in self.open or i in self.found
            tile(
                s,
                ("#295364" if i in self.found else LINE) if shown else "#6154bd",
                (p.x - 51, p.y - 51, 102, 102),
                15,
            )
            if shown:
                if v == 9:
                    star(s, p, 29, GOLD)
                else:
                    sprite(s, list(SPRITES)[v], p, 4, COLORS[v % 6])
            else:
                text(s, "?", p, 42, LILAC)


class Lanterns(Game):
    def setup(self):
        self.on = set()
        self.moves = 0
        while not self.on:
            for p in random.sample(cells(5, 5), 6 + 3 * self.stage):
                self.toggle(p)

    def toggle(self, p):
        self.on.symmetric_difference_update({p, *links(p, 5, 5)})

    def update(self, d, k):
        if k.click:
            q = self.cell(k, 275, 25, 5, 5, 90)
            if q:
                self.toggle(q)
                self.moves += 1
                Audio.play()
                if not self.on:
                    self.score = max(1, 100 - self.moves)
                    self.end()
        self.status = f"{self.moves} moves"

    def draw(self, s):
        for x, y in cells(5, 5):
            bright = (x, y) in self.on
            p = V(320 + 90 * x, 70 + 90 * y)
            tile(s, GOLD if bright else LINE, (p.x - 41, p.y - 41, 82, 82), 18)
            if bright:
                star(s, p, 22, WHITE)
            else:
                dot(s, DARK, p, 10)


def mark(s, p, i, r=36):
    if i == 1:
        for a in (1, -1):
            line(s, MINT, p + V(r, r * a), p - V(r, r * a), 11)
    elif i == 2:
        dot(s, PINK, p, r + 4, 10)


class Three(Game):
    lines = (
        [[0, 4, 8], [2, 4, 6]]
        + [[i, i + 3, i + 6] for i in range(3)]
        + [[i, i + 1, i + 2] for i in (0, 3, 6)]
    )

    def setup(self):
        self.board = [0] * 9
        self.delay = 0
        self.status = "You play X"

    def find(self, v):
        for group in self.lines:
            a = [self.board[i] for i in group]
            if a.count(v) == 2 and 0 in a:
                return group[a.index(0)]

    def place(self, i, v):
        self.board[i] = v
        Audio.play()
        if any(all(self.board[j] == v for j in row) for row in self.lines):
            self.score = 100 if v == 1 else 0
            self.end(v == 1)
        elif 0 not in self.board:
            self.score = 50
            self.status = "Draw"
            self.result = "Draw"

    def update(self, d, k):
        if self.delay > 0:
            self.delay = max(0, self.delay - d)
            if not self.delay:
                i = self.find(2)
                if i is None and random.random() < (0.86, .94, 1)[self.stage]:
                    i = self.find(1)
                if i is None:
                    i = choose([j for j, x in enumerate(self.board) if not x])
                self.place(i, 2)
                self.status = "Your turn"
        elif k.click:
            p = self.cell(k, 275, 25, 3, 3, 150)
            if p:
                i = p[1] * 3 + p[0]
                if self.board[i]:
                    return
                self.status = "CPU moves"
                self.place(i, 1)
                self.delay = 0.42

    def draw(self, s):
        for i, v in enumerate(self.board):
            p = V(350 + i % 3 * 150, 100 + i // 3 * 150)
            tile(s, PANEL, (p.x - 70, p.y - 70, 140, 140), 18)
            mark(s, p, v)
        text(s, "YOU", (136, 171), 20, MINT)
        mark(s, V(136, 250), 1)
        text(s, "CPU", (864, 171), 20, PINK)
        mark(s, V(864, 250), 2)


class MineGarden(Game):
    def setup(self):
        self.mines = set()
        self.flags = set()
        self.safe = set()

    def around(self, p):
        return {
            (p[0] + x, p[1] + y)
            for x in (-1, 0, 1)
            for y in (-1, 0, 1)
            if (x or y) and 0 <= p[0] + x < 12 and 0 <= p[1] + y < 8
        }

    def update(self, d, k):
        p = self.cell(k, 164, 26, 12, 8, 56)
        if p and p not in self.safe:
            if k.right:
                self.flags.symmetric_difference_update({p})
                Audio.play()
            elif k.click and p not in self.flags:
                if not self.mines:
                    self.mines = set(
                        random.sample(sorted(set(cells(12, 8)) - self.around(p) - {p}), 13 + self.stage * 3)
                    )
                if p in self.mines:
                    self.end(False)
                    return
                stack = [p]
                while stack:
                    q = stack.pop()
                    if q in self.safe or q in self.flags:
                        continue
                    self.safe.add(q)
                    near = self.around(q)
                    if not near & self.mines:
                        stack.extend(near - self.safe)
                Audio.play()
                self.score = len(self.safe)
                if self.score == 83 - self.stage * 3:
                    self.end()
        self.status = f"{len(self.flags)} / {13 + 3 * self.stage} flags"

    def draw(self, s):
        for x, y in cells(12, 8):
            p = V(192 + x * 56, 54 + y * 56)
            q = (x, y)
            if q in self.safe:
                box(s, DARK, (p.x - 26, p.y - 26, 52, 52))
                n = len(self.around(q) & self.mines)
                if n:
                    text(s, n, p, 25, COLORS[(n - 1) % 6])
            else:
                tile(s, "#47568c", (p.x - 26, p.y - 26, 52, 52))
                if q in self.mines and self.result is False:
                    sprite(s, "imp", p, 3, RED)
                elif q in self.flags:
                    line(s, WHITE, p - V(7, 14), p + V(-7, 15), 3)
                    poly(s, RED, [p - V(7, 15), p + V(15, -8), p + V(-7, 0)])


class Echo(Game):
    def setup(self):
        self.seq = []
        self.start()

    def start(self):
        self.seq.append(rand(0, 3))
        self.at = 0
        self.clock = -0.65
        self.flash = -1
        self.status = "Watch"

    def update(self, d, k):
        self.clock += d
        n = int(self.clock / 0.68)
        if self.clock < 0:
            return
        if n < len(self.seq):
            self.flash = self.seq[n] if self.clock % 0.68 < 0.48 else -1
            return
        self.status = "Your turn"
        if self.clock >= getattr(self, "until", 0):
            self.flash = -1
        if k.click:
            p = self.cell(k, 280, 30, 2, 2, 220)
            if p:
                i = p[0] + 2 * p[1]
                if i != self.seq[self.at]:
                    self.end(False)
                    return
                self.at += 1
                self.flash = i
                self.until = self.clock + 0.18
                Audio.play()
                if self.at == len(self.seq):
                    self.point()
                    if self.score >= 8 + self.stage:
                        self.end()
                    else:
                        self.start()

    def draw(self, s):
        text(s, self.status, (132, 226), 24)
        text(s, f"{len(self.seq)} / {8 + self.stage}", (132, 267), 20, FAINT)
        for i in range(4):
            p = V(390 + i % 2 * 220, 140 + i // 2 * 220)
            c = COLORS[i]
            tile(
                s,
                c if self.flash == i else pg.Color(c).lerp(DARK, 0.63),
                (p.x - 103, p.y - 103, 206, 206),
                28,
            )
            if self.flash == i:
                star(s, p, 56, WHITE)
            else:
                text(s, i + 1, p, 34, c)


class Merge(Game):
    def setup(self):
        self.grid = {}
        self.spawn()
        self.spawn()

    def spawn(self):
        self.grid[choose([p for p in cells(4, 4) if p not in self.grid])] = choose([3, 3, 3, 6])

    def slide(self, v):
        new = {}
        gain = 0
        for i in range(4):
            row = [(j, i) if v[0] else (i, j) for j in range(4)]
            if 1 in v:
                row.reverse()
            nums = [self.grid[p] for p in row if p in self.grid]
            for p in row:
                if not nums:
                    break
                x = nums.pop(0)
                if nums and nums[0] == x:
                    x += nums.pop(0)
                    gain += x
                new[p] = x
        return new, gain

    def update(self, d, k):
        if k.arrow in dirs:
            grid, gain = self.slide(k.arrow)
            if grid != self.grid:
                self.grid = grid
                self.score += gain
                self.spawn()
                Audio.play("pick" if gain else "tap")
                if max(self.grid.values()) >= 192 * (2 ** self.stage):
                    self.end()
                elif all(self.slide(v)[0] == self.grid for v in dirs):
                    self.end(False)
        self.status = f"Largest  {max(self.grid.values())}"

    def draw(self, s):
        for x, y in cells(4, 4):
            v = self.grid.get((x, y))
            p = V(332 + x * 112, 82 + y * 112)
            tile(
                s,
                COLORS[int(math.log2(v / 3)) % 6] if v else PANEL,
                (p.x - 52, p.y - 52, 104, 104),
                15,
            )
            if v:
                text(s, v, p, 36, DARK)
