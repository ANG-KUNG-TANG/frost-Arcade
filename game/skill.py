"""Paddle games, lane driving, precision shots and fishing."""

import pygame as pg
import math
import random
from math import sin
from core import (
    Audio,
    COLORS,
    DARK,
    GOLD,
    Game,
    H,
    ICE,
    LINE,
    MINT,
    PINK,
    R,
    RED,
    TAU,
    V,
    W,
    WHITE,
    box,
    choose,
    clamp,
    crosshair,
    dot,
    line,
    poly,
    rand,
    snow,
    sprite,
    target,
    text,
    tile,
    unit,
)


class Prism(Game):
    def setup(self):
        self.x = 500
        self.bricks = [
            (R(60 + i * 89, 58 + j * 30, 83, 24), COLORS[j]) for i in range(10) for j in range(4 + self.stage)
        ]
        self.serve()

    def serve(self):
        self.v = V(185, -355)
        self.p = V(self.x, 420)
        self.wait = True

    def update(self, d, k):
        if k.moved:
            self.x = k.pos.x
        self.x = clamp(self.x + k.move.x * 660 * d, 78, 922)
        self.status = "Space to serve" if self.wait else f"{len(self.bricks)} blocks"
        if self.wait:
            self.p.x = self.x
            if k.action:
                self.wait = False
            return
        prev = self.p.copy()
        self.p += self.v * d
        if self.p.x < 10 or self.p.x > 990:
            self.p.x = clamp(self.p.x, 10, 990)
            self.v.x *= -1
        if self.p.y < 10:
            self.p.y = 10
            self.v.y = abs(self.v.y)
        if self.p.y >= 438 and prev.y < 438 and abs(self.p.x - self.x) < 86:
            self.v = V((self.p.x - self.x) * 4.1, -355).normalize() * 435
            Audio.play()
        if self.p.y > 510:
            self.hurt()
            self.serve()
        for b in self.bricks:
            r = b[0].inflate(18, 18)
            if r.collidepoint(self.p):
                if prev.y < r.top or prev.y >= r.bottom:
                    self.v.y *= -1
                else:
                    self.v.x *= -1
                self.p = prev
                self.bricks.remove(b)
                self.point(1, r.center)
                if not self.bricks:
                    self.end()
                break

    def draw(self, s):
        for r, c in self.bricks:
            tile(s, c, r)
        tile(s, ICE, (self.x - 78, 448, 156, 19))
        dot(s, WHITE, self.p, 10)
        self.hud(s)


class Overdrive(Game):
    def setup(self):
        self.lane = 2
        self.obstacles = []
        self.cool = 0.45

    def update(self, d, k):
        self.lane = clamp(self.lane + k.arrow[0], 0, 4)
        self.cool -= d
        if self.cool <= 0:
            lanes = random.sample(range(5), 3)
            self.obstacles.append([-48, lanes])
            self.cool = max(0.73, 1.28 - 0.026 * self.score)
        for group in self.obstacles[:]:
            group[0] += d * (295 + self.stage * 38 + 9 * self.score)
            y, lanes = group
            if abs(y - 427) < 58 and self.lane in lanes:
                self.hurt((300 + 100 * self.lane, 427))
                self.obstacles.remove(group)
            elif y > 490:
                self.point()
                self.obstacles.remove(group)
        if self.score >= 20:
            self.end()
        self.status = f"{self.score} / 20 waves"

    def draw(self, s):
        box(s, DARK, (250, 0, 500, H), 0)
        for x in range(250, 751, 100):
            for y in range(-100, 501, 100):
                a = y + self.t * 310 % 100
                line(s, LINE if 250 < x < 750 else PINK, (x, a), (x, a + 53), 5)
        for y, lanes in self.obstacles:
            for i in lanes:
                sprite(s, "car", (300 + i * 100, y), 5, RED, 180)
        if self.visible():
            sprite(s, "car", (300 + self.lane * 100, 427), 5, MINT)
        self.hud(s)


class Rally(Game):
    def setup(self):
        self.y = self.bot = 250
        self.cpu = 0
        self.serve()

    def serve(self):
        self.p = V(500, 250)
        self.v = V(-419, choose([-1, 1]) * rand(95, 215))
        self.delay = 0.65

    def update(self, d, k):
        if k.moved:
            self.y = k.pos.y
        self.y = clamp(self.y + k.move.y * 530 * d, 63, 437)
        speed = (255 + 25 * self.stage if self.v.x > 0 else 120) * d
        self.bot = clamp(self.bot + clamp(self.p.y - self.bot, -speed, speed), 52, 448)
        self.delay -= d
        if self.delay > 0:
            return
        self.p += self.v * d
        if self.p.y < 11 or self.p.y > 489:
            self.p.y = clamp(self.p.y, 11, 489)
            self.v.y *= -1
        for x, y, sgn, reach in [(61, self.y, 1, 72), (939, self.bot, -1, 61)]:
            if -25 < (self.p.x - x) * sgn < 0 and self.v.x * sgn < 0 and abs(self.p.y - y) < reach:
                self.v.x = sgn * min(720, abs(self.v.x) + 28)
                self.v.y = clamp((self.p.y - y) * 7.2, -445, 445)
                Audio.play()
        if self.p.x < 0:
            self.cpu += 1
            self.serve()
        if self.p.x > W:
            self.point()
            self.serve()
        if max(self.score, self.cpu) >= 5:
            self.end(self.score == 5)

    def draw(self, s):
        for y in range(0, 500, 24):
            line(s, LINE, (500, y), (500, y + 13), 3)
        text(s, self.score, (421, 66), 54, MINT)
        text(s, self.cpu, (579, 66), 54, RED)
        tile(s, MINT, (30, self.y - 63, 20, 126))
        tile(s, RED, (950, self.bot - 52, 20, 104))
        snow(s, self.p, 12)


class Putt(Game):
    def setup(self):
        self.course = 0
        self.shots = 9 - self.stage
        self.load()

    def load(self):
        self.p = V(142, 360)
        self.hole = V(860, 120)
        self.v = V()
        self.aim = self.p.copy()
        self.walls = [[], [R(479, 170, 42, 300)], [R(365, 30, 40, 275), R(635, 207, 40, 263)]][
            self.course
        ]

    def update(self, d, k):
        self.aim = k.pos.copy()
        if not self.v:
            if not self.shots:
                self.end(False)
                return
            if k.click and self.aim.distance_to(self.p) > 5:
                v = self.aim - self.p
                self.v = unit(v) * min(980, math.sqrt(v.length() * 1020))
                self.shots -= 1
                Audio.play("shot")
        for _ in range(3):
            if not self.v:
                break
            for dim in [0, 1]:
                old = self.p[dim]
                self.p[dim] += self.v[dim] * d / 3
                if not 41 < self.p[dim] < (959, 459)[dim] or any(
                    r.inflate(21, 21).collidepoint(self.p) for r in self.walls
                ):
                    self.p[dim] = old
                    self.v[dim] *= -0.82
            self.v = unit(self.v) * max(0, self.v.length() - 510 * d / 3)
            if self.p.distance_to(self.hole) < 23:
                self.course += 1
                self.point(1, self.p)
                if self.course == 3:
                    self.score += self.shots
                    self.end()
                else:
                    self.load()
                break
        self.status = f"Hole {min(3,self.course+1)}   /   {self.shots} shots"

    def draw(self, s):
        box(s, "#17745f", (25, 25, 950, 450), 22)
        box(s, MINT, (25, 25, 950, 450), 22, 5)
        for w in self.walls:
            tile(s, GOLD, w)
        dot(s, DARK, self.hole, 22)
        line(s, WHITE, self.hole, self.hole - V(0, 68), 4)
        poly(s, RED, [(861, 52), (897, 64), (861, 76)])
        if not self.v:
            line(s, WHITE, self.p, self.aim, 2)
            crosshair(s, self.aim)
        snow(s, self.p, 11)


class Gallery(Game):
    def setup(self):
        self.balls = []
        self.cool = 0
        self.aim = V(500, 250)

    def update(self, d, k):
        self.cool -= d
        self.aim = k.pos.copy()
        if self.cool <= 0:
            self.balls.append([V(rand(62, 938), rand(70, 430)), 1.65 - .25 * self.stage, random.random() < 0.22])
            self.cool = random.uniform(0.38, 0.73)
        for a in self.balls[:]:
            a[1] -= d
            if a[1] <= 0:
                self.balls.remove(a)
        if k.click:
            for a in reversed(self.balls):
                if self.aim.distance_to(a[0]) < 39:
                    self.balls.remove(a)
                    if a[2]:
                        self.hurt(self.aim)
                    else:
                        self.point(1, self.aim)
                    break
        if self.score >= 20:
            self.end()
        if self.t >= 25:
            self.end(False)
        self.status = f"{self.score} / 20    {max(0,math.ceil(25-self.t))}s"

    def draw(self, s):
        for p, t, bad in self.balls:
            if bad:
                sprite(s, "imp", p, 6, RED)
            else:
                target(s, p, 37)
            pg.draw.arc(s, WHITE, (p.x - 43, p.y - 43, 86, 86), 0, TAU * t / 1.65, 3)
        crosshair(s, self.aim)
        self.hud(s)


class Hook(Game):
    def setup(self):
        self.y = 250
        self.v = 0
        self.fish = 250
        self.meter = 0

    def update(self, d, k):
        self.v += d * (-920 if k.hold or pg.K_SPACE in k.held else 690)
        self.v = clamp(self.v, -320, 320)
        self.y += self.v * d
        if not 88 < self.y < 412:
            self.y = clamp(self.y, 88, 412)
            self.v = 0
        self.fish = 250 + 126 * sin(self.t * 1.6) + 44 * sin(self.t * 3.8 + self.score)
        self.meter = clamp(
            self.meter + (d * 0.42 if abs(self.y - self.fish) < 72 else -d * 0.15), 0, 1
        )
        if self.meter >= 1:
            self.point(1, (500, self.fish))
            self.meter = 0
        if self.score >= 3:
            self.end()
        if self.t >= 32 - self.stage * 3:
            self.end(False)
        self.status = f"{self.score} / 3 fish    {max(0,math.ceil(32-self.stage*3-self.t))}s"

    def draw(self, s):
        for i in range(38):
            dot(s, LINE, ((i * 237) % W, (i * 97 - self.t * 38) % H), i % 12 + 3, 2)
        box(s, DARK, (411, 15, 178, 470), 24)
        box(s, "#266a67", (423, self.y - 72, 154, 144), 18)
        box(s, MINT, (423, self.y - 72, 154, 144), 18, 4)
        sprite(s, "fish", (500, self.fish), 6, GOLD)
        box(s, DARK, (634, 42, 36, 416), 16)
        box(s, MINT, (641, 450 - self.meter * 400, 22, self.meter * 400), 9)
        text(s, "REEL", (652, 23), 15, MINT)
        for i in range(3):
            sprite(s, "fish", (307, 176 + 75 * i), 4, GOLD if i < self.score else LINE)
