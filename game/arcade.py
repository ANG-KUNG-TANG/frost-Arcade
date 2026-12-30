"""Arcade games built around timing and movement."""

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
    H,
    ICE,
    LILAC,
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
    dot,
    inside,
    line,
    poly,
    rand,
    sprite,
    star,
    text,
    tile,
)


class Mooncat(Game):
    def setup(self):
        self.x = 500
        self.items = []
        self.drop = 0

    def update(self, d, k):
        self.x = clamp(self.x + k.move.x * 420 * d, 30, 970)
        self.drop -= d
        if self.drop <= 0:
            self.items.append((V(rand(35, 965), -10), random.random() < 0.24 + .05 * self.stage))
            self.drop = 0.92 - 0.028 * self.score
        for a in self.items[:]:
            p, fire = a
            p.y += (163 + 9 * self.score) * d
            if p.distance_to((self.x, 444)) < 35:
                self.items.remove(a)
                if fire:
                    self.hurt(p)
                else:
                    self.point(1, p)
                    if self.score >= 12:
                        self.end()
            elif p.y > 525:
                self.items.remove(a)
        self.status = f"{self.score} / 12 stars"

    def draw(self, s):
        box(s, DARK, (0, 465, W, 40), 0)
        line(s, LILAC, (0, 465), (W, 465), 5)
        if self.visible():
            sprite(s, "cat", (self.x, 443), 4, MINT)
        for p, fire in self.items:
            if fire:
                sprite(s, "imp", p, 3, RED)
            else:
                star(s, p, 19)
        self.hud(s)


class CloudHop(Game):
    def setup(self):
        self.p = V(500, 422)
        self.vy = -640
        self.pads = [[500, 445]]
        self.make(6)
        self.height = 0

    def make(self, n):
        for _ in range(n):
            x, y = self.pads[-1]
            self.pads.append(
                [clamp(x + choose([-1, 1]) * rand(100, 200), 90, 910), y - rand(77, 103)]
            )

    def update(self, d, k):
        self.p.x = clamp(self.p.x + k.move.x * 430 * d, 20, 980)
        old = self.p.y + 20
        self.vy += 1450 * d
        self.p.y += self.vy * d
        for x, y in self.pads:
            if self.vy > 0 and old <= y <= self.p.y + 20 and abs(self.p.x - x) < 83:
                self.vy = -640
                self.p.y = y - 20
                Audio.play("tap")
                break
        if self.p.y < 170:
            shift = 170 - self.p.y
            self.height += shift
            self.score = int(self.height / 10)
            self.p.y = 170
            for pad in self.pads:
                pad[1] += shift
            self.pads = [p for p in self.pads if p[1] < 520]
            if self.pads[-1][1] > 0:
                self.make(1)
        self.status = f"{self.score} / {150 + 50 * self.stage} m"
        if self.score >= 150 + 50 * self.stage:
            self.end()
        if self.p.y > 530:
            self.end(False)

    def draw(self, s):
        for x, y in self.pads:
            tile(s, ICE, (x - 70, y, 140, 18))
            for z in [-50, 0, 50]:
                dot(s, WHITE, (x + z, y + 5), 7)
        sprite(s, "bear", self.p, 3, PINK)


class Jetwing(Game):
    def setup(self):
        self.y = 245
        self.v = -180
        self.gates = []
        self.cool = 0.1

    def update(self, d, k):
        if k.action or k.arrow[1] < 0:
            self.v = -327
            Audio.play("tap")
        self.v += 1020 * d
        self.y += self.v * d
        self.cool -= d
        if self.cool <= 0:
            self.gates.append([1040, rand(145, 355), False])
            self.cool = 1.48 - .11 * self.stage
        if not 14 < self.y < 486:
            self.end(False)
        for a in self.gates[:]:
            a[0] -= d * (247 + self.score * 5)
            x, y, passed = a
            if abs(x - 235) < 51 and abs(y - self.y) > 80:
                self.end(False)
            if x < 184 and not passed:
                a[2] = True
                self.point(1, (235, self.y))
                if self.score >= 12:
                    self.end()
            if x < -45:
                self.gates.remove(a)
        self.status = f"{self.score} / 12 gates"

    def draw(self, s):
        for x, y, _ in self.gates:
            for top, h in [(0, y - 94), (y + 94, H - y - 94)]:
                tile(s, LILAC, (x - 33, top, 66, h))
            for b in [y - 107, y + 107]:
                tile(s, PINK, (x - 39, b - 11, 78, 22))
        sprite(s, "bird", (235, self.y), 4, GOLD, clamp(-self.v * 0.09, -40, 24))


class Stack(Game):
    def setup(self):
        self.tower = [(350 + 20 * self.stage, 300 - 40 * self.stage)]
        self.x = 0
        self.sign = 1

    def update(self, d, k):
        x, w = self.tower[-1]
        self.x += self.sign * (315 + self.score * 22) * d
        if self.x < 0 or self.x + w > W:
            self.sign *= -1
            self.x = clamp(self.x, 0, W - w)
        if k.action:
            overlap = w - abs(x - self.x)
            if overlap <= 0:
                self.end(False)
                return
            if abs(x - self.x) < 11:
                overlap = w
                self.x = x
            left = max(x, self.x)
            self.tower.append((left, overlap))
            self.point(1, (left + overlap / 2, 439 - self.score * 26))
            self.sign = choose([1, -1])
            self.x = 0 if self.sign == 1 else W - overlap
            if self.score >= 15:
                self.end()
        self.status = f"{self.score} / 15 floors"

    def draw(self, s):
        for i, (x, w) in enumerate(self.tower):
            tile(s, COLORS[i % 6], (x, 462 - i * 26, max(1, w), 26))
        h = 462 - 26 * len(self.tower)
        tile(s, WHITE, (self.x, h, max(1, self.tower[-1][1]), 26))
        for x in (self.tower[-1][0], sum(self.tower[-1])):
            line(s, FAINT, (x, h - 24), (x, h + 22), 1)


class EmberRun(Game):
    def setup(self):
        self.y = 400
        self.v = 0
        self.jumps = 2
        self.cool = 0.5
        self.hazards = []

    def update(self, d, k):
        if (k.action or k.arrow[1] < 0) and self.jumps:
            self.v = -650
            self.jumps -= 1
            Audio.play("tap")
        self.v += 1810 * d
        self.y = min(400, self.y + self.v * d)
        if self.y >= 400:
            self.v = 0
            self.jumps = 2
        self.cool -= d
        if self.cool <= 0:
            self.hazards.append([1050, choose([48, 78, 118]), choose([43, 70, 96])])
            self.cool = random.uniform(1.1, 1.65)
        for a in self.hazards[:]:
            a[0] -= (352 + self.stage * 45 + self.score * 11) * d
            x, h, w = a
            if x - 15 < 152 < x + w + 15 and self.y + 16 > 420 - h:
                self.hurt((152, self.y))
                self.hazards.remove(a)
            elif x + w < 127:
                self.hazards.remove(a)
                self.point()
        if self.score >= 15:
            self.end()
        self.status = f"{self.score} / 15 cleared"

    def draw(self, s):
        box(s, DARK, (0, 420, W, 80), 0)
        for i in range(0, 1040, 40):
            x = (i - self.t * 350) % 1040 - 20
            line(s, RED, (x, 420), (x + 32, 420), 5)
        for x, h, w in self.hazards:
            tile(s, RED, (x, 420 - h, w, h))
            for j in range(int(h // 22)):
                line(s, GOLD, (x + 8, 431 - h + j * 22), (x + w - 8, 431 - h + j * 22), 3)
        if self.visible():
            sprite(s, "cat", (152, self.y), 4, MINT, 0 if self.jumps else -self.t * 530 % 360)
        for i in range(2):
            dot(s, MINT if self.jumps > i else LINE, (139 + 20 * i, self.y - 40), 5)
        self.hud(s)


class Lander(Game):
    def setup(self):
        self.p = V(195, 74)
        self.v = V(43, 0)
        self.fuel = 9 - self.stage
        self.thrust = False

    def update(self, d, k):
        self.thrust = (k.move.y < 0 or pg.K_SPACE in k.held) and self.fuel > 0
        self.v.y += d * (78 - 171 * self.thrust)
        self.v.x += d * k.move.x * 108 if self.fuel > 0 else 0
        self.fuel = max(0, self.fuel - d * (self.thrust + abs(k.move.x) * 0.27))
        self.p += self.v * d
        if self.p.y >= 431:
            win = 677 <= self.p.x <= 853 and abs(self.v.x) < 55 and self.v.y < 65
            if win:
                self.score = 100 + int(self.fuel * 10)
            self.end(win)
        elif not inside(self.p):
            self.end(False)
        self.status = f"Fuel {self.fuel:.1f}"

    def draw(self, s):
        box(s, DARK, (0, 453, W, 47), 0)
        tile(s, MINT, (657, 451, 216, 18))
        text(s, "LAND HERE", (765, 484), 16, MINT)
        sprite(s, "ship", self.p, 4, GOLD)
        if self.thrust:
            poly(s, RED, [self.p + V(-9, 17), self.p + V(9, 17), self.p + V(0, 47)])
        box(s, DARK, (601, 14, 385, 44))
        for x, t, v, cap in [(699, "SIDE", self.v.x, 55), (890, "DOWN", self.v.y, 65)]:
            text(
                s, f"{t}   {math.ceil(abs(v))} / {cap}", (x, 36), 18, MINT if abs(v) < cap else RED
            )
