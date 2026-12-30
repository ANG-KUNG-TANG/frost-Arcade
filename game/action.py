"""Six action games. Positions and speeds use pixels and seconds."""

import pygame as pg
import math
import random
from math import sin
from math import cos
from math import atan2
from math import pi
from core import (
    Audio,
    GOLD,
    Game,
    H,
    ICE,
    LILAC,
    LINE,
    MINT,
    PINK,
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
    inside,
    line,
    poly,
    rand,
    snow,
    sprite,
    unit,
    vec,
)


class SnowClash(Game):
    def setup(self):
        self.p = V(500, 426)
        self.aim = V(500, 80)
        self.shots = []
        self.bots = [[V(165 + i * 335, 90 + i % 2 * 65), i, 0] for i in range(3)]
        self.cool = 0
        self.volley = 1.45

    def update(self, d, k):
        self.p += k.move.normalize() * 340 * d if k.move else V()
        self.p.x = clamp(self.p.x, 25, 975)
        self.p.y = clamp(self.p.y, 285, 472)
        self.aim = k.pos.copy()
        self.cool -= d
        self.volley -= d
        for pos, i, wait in self.bots:
            pos.x = 165 + 335 * i + 122 * sin(self.t * (1.1 + i * 0.2) + i)
            pos.y = 106 + 50 * cos(self.t * 1.5 + i * 2)
            self.bots[i][2] = max(0, wait - d)
        if (k.hold or k.action or pg.K_SPACE in k.held) and self.cool <= 0:
            self.shots.append((self.p.copy(), unit(self.aim - self.p) * 680, True))
            self.cool = 0.23
            Audio.play("shot")
        if self.volley <= 0:
            live = [b for b in self.bots if not b[2]]
            if live:
                src = choose(live)[0].copy()
                self.shots.append((src, unit(self.p - src) * (210 + 30 * self.stage + self.score * 6), False))
            self.volley = max(0.46, 1.02 - self.score * 0.045)
        for shot in self.shots[:]:
            pos, vel, mine = shot
            pos += vel * d
            if not inside(pos):
                self.shots.remove(shot)
            elif not mine and pos.distance_to(self.p) < 28:
                self.shots.remove(shot)
                self.hurt(pos)
            elif mine:
                for b in self.bots:
                    if not b[2] and pos.distance_to(b[0]) < 32:
                        self.shots.remove(shot)
                        b[2] = 0.8
                        self.point(1, pos)
                        if self.score >= 12:
                            self.end()
                        break
        self.status = "Hits  %d / 12" % self.score

    def draw(self, s):
        box(s, "#295681", (0, 252, W, 248), 0)
        for x in range(0, W, 48):
            line(s, ICE, (x, 252), (x + 26, 252), 3)
        for i in range(65):
            dot(s, "#88bada", ((i * 197 + 14 * self.t) % W, (i * 43 + self.t * 53) % H), 1 + i % 2)
        for pos, i, wait in self.bots:
            if not wait:
                sprite(s, "imp", pos, 4, RED)
            else:
                snow(s, pos, 17)
        if self.visible():
            sprite(s, "bear", self.p, 4, MINT)
        for p, v, mine in self.shots:
            if mine:
                snow(s, p, 10)
            else:
                dot(s, RED, p, 11)
                dot(s, PINK, p - V(2, 3), 5)
        self.hud(s)
        crosshair(s, self.aim)


class FrostKick(Game):
    def setup(self):
        self.p = V(135, 464)
        self.vy = 0
        self.face = 1
        self.floor = 0
        self.foes = [
            [650, 0, -1, 0],
            [300, 1, 1, 0],
            [860, 1, -1, 0],
            [445, 2, 1, 0],
            [235, 3, -1, 0],
            [760, 3, 1, 0],
        ]
        self.shots = []
        self.cool = 0

    def y(self, f):
        return 464 - 126 * f

    def update(self, d, k):
        x = k.move.x
        if x:
            self.face = x
        self.p.x = clamp(self.p.x + x * 310 * d, 25, 975)
        if self.floor is not None:
            if (k.step(k.down)[1] == -1 or pg.K_SPACE in k.down) and self.floor < 3:
                self.vy = -680
                self.floor = None
            elif k.step(k.down)[1] == 1 and self.floor:
                self.p.y += 6
                self.floor = None
        if self.floor is None:
            last = self.p.y
            self.vy += 1450 * d
            self.p.y += self.vy * d
            for f in reversed(range(4)):
                if last <= self.y(f) <= self.p.y and self.vy > 0:
                    self.p.y = self.y(f)
                    self.floor = f
                    self.vy = 0
                    break
        self.cool -= d
        if (k.hold or k.click or pg.K_f in k.held) and self.cool <= 0:
            self.shots.append([self.p.copy(), self.face])
            self.cool = 0.21
            Audio.play("shot")
        for a in self.shots[:]:
            a[0].x += a[1] * 560 * d
            if not inside(a[0]):
                self.shots.remove(a)
                continue
            for b in self.foes:
                if a[0].distance_to((b[0], self.y(b[1]))) < 29 and b[3] < 3:
                    self.shots.remove(a)
                    b[3] += 1
                    if b[3] == 3:
                        b[2] = a[1]
                    break
        for b in self.foes[:]:
            x, f, sign, state = b
            y = self.y(f)
            if b not in self.foes:
                continue
            if state == 3:
                b[0] += sign * 650 * d
                for other in self.foes[:]:
                    if other is not b and other[1] == f and abs(other[0] - b[0]) < 37:
                        self.foes.remove(other)
                        self.point(1, (other[0], y))
                if not 0 < b[0] < W:
                    self.foes.remove(b)
                    self.point(1, (b[0], y))
            elif state < 2:
                b[0] += sign * (88 + self.stage * 16 if not state else 39) * d
                if not 26 < b[0] < 974:
                    b[2] *= -1
                if self.p.distance_to((x, y)) < 33:
                    self.hurt(self.p)
        if not self.foes:
            self.end()
        self.status = f"{len(self.foes)} left"

    def draw(self, s):
        for f in range(4):
            y = self.y(f) + 20
            box(s, "#34688d", (0, y, W, 14), 2)
            line(s, WHITE, (0, y), (W, y), 5)
        for x, f, sign, state in self.foes:
            p = (x, self.y(f))
            if state >= 2:
                snow(s, p, 22)
            else:
                sprite(s, "imp", p, 3, ICE if state else RED)
        if self.visible():
            sprite(s, "bear", self.p, 3, MINT)
        dot(s, GOLD, self.p + V(26 * self.face, 0), 4)
        for p, _ in self.shots:
            snow(s, p, 8)
        self.hud(s)


class StarPatrol(Game):
    def setup(self):
        self.p = V(500, 451)
        self.enemies = []
        self.lasers = []
        self.spawn = self.cool = 0

    def update(self, d, k):
        self.p.x = clamp(self.p.x + k.move.x * 430 * d, 25, 975)
        self.p.y = clamp(self.p.y + k.move.y * 340 * d, 240, 470)
        self.spawn -= d
        self.cool -= d
        if self.spawn <= 0:
            self.enemies.append(
                [V(rand(72, 928), -10), rand(80, 120) + self.stage * 20 + self.score * 2, random.random() * 6]
            )
            self.spawn = max(0.45, 1.03 - self.t * 0.012)
        if (pg.K_SPACE in k.held or k.hold or k.action) and self.cool <= 0:
            self.lasers.append(self.p.copy())
            self.cool = 0.145
            Audio.play("shot")
        for p in self.lasers[:]:
            p.y -= d * 660
            if p.y < 0:
                self.lasers.remove(p)
        for e in self.enemies[:]:
            p, speed, phase = e
            p.y += d * speed
            p.x = clamp(p.x + cos(self.t * 3 + phase) * 100 * d, 20, 980)
            for beam in self.lasers:
                if p.distance_to(beam) < 25:
                    self.lasers.remove(beam)
                    self.enemies.remove(e)
                    self.point(1, p)
                    if self.score >= 20:
                        self.end()
                    break
            else:
                if p.y > H or p.distance_to(self.p) < 37:
                    self.hurt(p)
                    self.enemies.remove(e)
        self.status = f"{self.score} / 20"

    def draw(self, s):
        for p, _, _ in self.enemies:
            sprite(s, "ship", p, 3, RED, 180)
        for p in self.lasers:
            line(s, MINT, p, p + V(0, 17), 6)
        if self.visible():
            sprite(s, "ship", self.p, 4, ICE)
        self.hud(s)


def rock(s, p, r, a=0):
    poly(s, "#9886b8", [p + vec(a + i * TAU / 9) * r * (1 if i % 2 else 0.87) for i in range(9)])
    dot(s, "#6b608e", p + vec(a) * r * 0.4, r * 0.24)
    dot(s, "#786394", p - vec(a) * r * 0.42, r * 0.18)


class DriftBelt(Game):
    def setup(self):
        self.p = V(500, 250)
        self.v = V()
        self.a = -pi / 2
        self.rocks = [
            (V(x, y), vec(rand(0, 10)) * 93, 38)
            for x, y in [(100, 80), (895, 145), (275, 402), (843, 420), (520, 55)] + [(80, 285), (930, 330)][:self.stage]
        ]
        self.shots = []
        self.cool = 0

    def wrap(self, p):
        p.x %= W
        p.y %= H

    def update(self, d, k):
        self.a += k.move.x * 4.8 * d
        self.v = (self.v - vec(self.a) * min(0, k.move.y) * 470 * d) * (0.34**d)
        self.p += self.v * d
        self.wrap(self.p)
        self.cool -= d
        if self.cool <= 0 and (pg.K_SPACE in k.held or k.action or k.hold):
            self.shots.append([self.p.copy(), vec(self.a) * 535, 1.3])
            self.cool = 0.17
            Audio.play("shot")
        for shot in self.shots[:]:
            shot[0] += shot[1] * d
            self.wrap(shot[0])
            shot[2] -= d
            if shot[2] <= 0:
                self.shots.remove(shot)
        for a in self.rocks[:]:
            p, v, r = a
            p += v * d
            self.wrap(p)
            if self.p.distance_to(p) < r + 10 and not self.inv:
                self.hurt(self.p)
                self.p = V(500, 250)
                self.v = V()
            for shot in self.shots:
                if p.distance_to(shot[0]) < r + 4:
                    self.shots.remove(shot)
                    self.rocks.remove(a)
                    self.point(1, p)
                    if r > 20:
                        for sign in [-1, 1]:
                            self.rocks.append((p.copy(), v.rotate(58 * sign) * 1.54, 18))
                    break
        if not self.rocks:
            self.end()
        self.status = f"{len(self.rocks)} rocks"

    def draw(self, s):
        for p, v, r in self.rocks:
            rock(s, p, r, self.t)
        if self.visible():
            sprite(s, "ship", self.p, 3, MINT, -90 - math.degrees(self.a))
        for p, _, _ in self.shots:
            dot(s, GOLD, p, 4)
        self.hud(s)


class Halo(Game):
    center = V(500, 250)

    def setup(self):
        self.a = -pi / 2
        self.spawn = 0
        self.orbs = []

    def update(self, d, k):
        self.a += k.move.x * 5 * d
        if k.moved or k.hold:
            self.a = atan2(k.pos.y - 250, k.pos.x - 500)
        self.spawn -= d
        if self.spawn <= 0:
            self.orbs.append([random.random() * TAU, 250])
            self.spawn = max(0.78, 1.44 - self.score * 0.035)
        for o in self.orbs[:]:
            o[1] -= d * (91 + self.stage * 13 + self.score * 2)
            if o[1] <= 115:
                self.orbs.remove(o)
                if cos(self.a - o[0]) >= cos(0.64):
                    self.point(1, self.center + vec(o[0]) * 115)
                    if self.score >= 18:
                        self.end()
                else:
                    self.hurt(self.center)
        self.status = f"{self.score} / 18"

    def draw(self, s):
        for r in (115, 175, 230):
            dot(s, LINE, self.center, r, 2)
        dot(s, RED if self.inv else LILAC, self.center, 43 + sin(self.t * 4) * 3)
        sprite(s, "gem", self.center, 4, PINK)
        pts = [self.center + vec(self.a + i * 0.032) * 115 for i in range(-20, 21)]
        pg.draw.lines(s, MINT, False, pts, 12)
        for a, r in self.orbs:
            dot(s, RED, self.center + vec(a) * r, 13)
            dot(s, GOLD, self.center + vec(a) * r, 7)
        self.hud(s)


class Swarm(Game):
    def setup(self):
        self.p = V(500, 250)
        self.bugs = []
        self.shots = []
        self.spawn = self.cool = 0

    def update(self, d, k):
        if k.move:
            self.p += unit(k.move) * 260 * d
        self.p.update(clamp(self.p.x, 18, 982), clamp(self.p.y, 18, 482))
        self.spawn -= d
        self.cool -= d
        if self.spawn <= 0:
            for _ in range(2):
                p = choose([V(choose([0, W]), rand(0, H)), V(rand(0, W), choose([0, H]))])
                self.bugs.append(p)
            self.spawn = max(0.32, 1.1 - self.t * 0.024)
        if self.cool <= 0 and self.bugs:
            near = min(self.bugs, key=self.p.distance_to)
            self.shots.append((self.p.copy(), unit(near - self.p) * 530))
            self.cool = 0.305
        for shot in self.shots[:]:
            p, v = shot
            p += v * d
            if not inside(p):
                self.shots.remove(shot)
                continue
            for b in self.bugs:
                if p.distance_to(b) < 20:
                    self.bugs.remove(b)
                    self.shots.remove(shot)
                    self.point(1, p)
                    break
        for b in self.bugs[:]:
            b += unit(self.p - b) * d * (75 + self.t * 1.9)
            if b.distance_to(self.p) < 26:
                self.bugs.remove(b)
                self.hurt(b)
        self.status = f"Survive  {max(0,math.ceil(30+5*self.stage-self.t))}s"
        if self.t >= 30 + 5 * self.stage:
            self.end()

    def draw(self, s):
        for b in self.bugs:
            sprite(s, "imp", b, 2, RED)
        for p, _ in self.shots:
            dot(s, GOLD, p, 6)
        if self.visible():
            sprite(s, "cat", self.p, 3, MINT)
        self.hud(s)
