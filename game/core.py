"""Shared drawing tools, input, sounds and the per-round game interface."""

import math
import random
from math import sin, cos, pi, atan2
from pathlib import Path
from functools import lru_cache
from array import array
import pygame as pg

V = pg.Vector2
R = pg.Rect
W, H = 1000, 500
ROOT = Path(__file__).resolve().parent
BG, PANEL, LINE = "#0d1020", "#1b2139", "#333e61"
WHITE, FAINT, DARK = "#f5f8ff", "#abb9da", "#10152c"
ICE, MINT, GOLD, RED, LILAC, PINK = "#68dcff", "#73f7c5", "#ffda70", "#ff677e", "#b499ff", "#ff96da"
COLORS = [ICE, MINT, GOLD, RED, LILAC, PINK]
TAU = 2 * pi
dirs = [(1, 0), (0, 1), (-1, 0), (0, -1)]
rand = random.randint
choose = random.choice


def clamp(x, a, b):
    return max(a, min(x, b))


def unit(v):
    return v.normalize() if v.length_squared() else V(0, -1)


def vec(angle):
    return V(cos(angle), sin(angle))


def box(s, c, rect, r=8, b=0):
    return pg.draw.rect(s, c, R(rect), b, border_radius=r)


def dot(s, c, p, r, b=0):
    pg.draw.circle(s, c, (round(p[0]), round(p[1])), max(1, round(r)), b)


def line(s, c, a, b, w=2):
    pg.draw.line(s, c, a, b, w)


def poly(s, c, pts):
    pg.draw.polygon(s, c, pts)


@lru_cache(None)
def font(size, bold=True):
    name = "700Bold" if bold else "400Regular"
    return pg.font.Font(str(ROOT / "fonts" / f"SpaceGrotesk_{name}.ttf"), size)


def text(s, t, p, size=20, c=WHITE, align="center", bold=True):
    im = font(size, bold).render(str(t), True, c)
    rect = im.get_rect(**{align: (round(p[0]), round(p[1]))})
    s.blit(im, rect)
    return rect


def star(s, p, r, c=GOLD):
    poly(
        s, c, [V(p) + vec(i * pi / 5 - pi / 2) * r * (1 if i % 2 == 0 else 0.48) for i in range(10)]
    )


def target(s, p, r):
    for scale, col in [(1, WHITE), (0.8, RED), (0.57, WHITE), (0.34, RED), (0.13, GOLD)]:
        dot(s, col, p, r * scale)


def crosshair(s, p):
    dot(s, WHITE, p, 13, 2)
    for i in range(4):
        line(s, WHITE, p + vec(i * pi / 2) * 9, p + vec(i * pi / 2) * 18, 2)


def tile(s, c, rect, r=6):
    a = R(rect)
    box(s, pg.Color(c).lerp(DARK, 0.42), a, r)
    box(s, c, (a.x, a.y, a.w, a.h - 4), r)
    if a.w > 10:
        line(s, pg.Color(c).lerp(WHITE, 0.52), (a.x + 5, a.y + 2), (a.right - 6, a.y + 2))


# A small sprite sheet stored as rows of pixels. X is the accent color.
SPRITES = {
    "bear": [
        "...WWW...WWW...",
        "..WWWWW.WWWWW..",
        "..WXXWWWWWXXW..",
        "...WWWWWWWWW...",
        "..WWWWWWWWWWW..",
        "..WWDDWWWDDWW..",
        "..WWDDWWWDDWW..",
        "..WPPWDDDWPPW..",
        "...WWWWDWWWW...",
        "..XXXXXXXXXXX..",
        ".WWWXXXXXXWWWW.",
        ".WWWWWWWXXWWWW.",
        "..WWWWWWWWWWW..",
        "...BBB...BBB...",
    ],
    "cat": [
        "..DD.......DD..",
        "..DXD.....DXD..",
        "..DXXDDDDDXDD..",
        ".DDDDDDDDDDDDD.",
        ".DDXXDDDDDXXDD.",
        ".DDXXDDDDDXXDD.",
        ".DDDDDDPDDDDDD.",
        "..DDDDDDDDDDD..",
        "...PPPPYGPPP..D",
        "...DDDDDDDD..DD",
        "...DDDDDDDDDDD.",
        "...DDD...DDD...",
    ],
    "imp": [
        "..Y.......Y..",
        "..YY.....YY..",
        "..XXXXXXXXX..",
        ".XXXXXXXXXXX.",
        ".XDDXXXXXDDX.",
        "..XWDDXDDWX..",
        ".XXWWXXXWWXX.",
        "XXXXXXDXXXXXX",
        "XX.XXXXXXX.XX",
        "...XX...XX...",
        "..DDD...DDD..",
    ],
    "ship": [
        "......W......",
        ".....WWW.....",
        ".....WXW.....",
        "..X.WXXXW.X..",
        "..X.WXDXW.X..",
        ".XXWWDDDWWXX.",
        ".XWWWWWWWWWX.",
        "XXWWWWWWWWWXX",
        "XXW.XXWXX.WXX",
        "....Y...Y....",
        "....R...R....",
    ],
    "bird": [
        "....DDDDD....",
        "...DXXXXXDD..",
        "..DXXXXXWWD..",
        "..DXXXXXWDD..",
        "DDDDXXXXWWDDD",
        "DWWWDDXXXRRRD",
        ".DWWWWDXXDDDD",
        "..DDDDXWWWD..",
        "....DDDDDD...",
    ],
    "car": [
        "...WWWWW...",
        "..XXXXXXX..",
        ".DXXXXXXXD.",
        ".DXDDDDDXD.",
        "..XDDDDDX..",
        ".XXXXXXXXX.",
        ".XXWWXWWXX.",
        ".XXWWXWWXX.",
        ".XXXXXXXXX.",
        ".XXDDDDDXX.",
        ".DXXXXXXXD.",
        ".DXXXXXXXD.",
        "..RRXXXRR..",
        "..DD...DD..",
    ],
    "frog": [
        "..XXX...XXX..",
        ".XWWWX.XWWWX.",
        ".XWDWXXXWDWX.",
        ".XXXXXXXXXXX.",
        "..XDDDDDDDX..",
        "...XXXXXXX...",
        "XX.XWWWWWX.XX",
        ".XXXWWWWWXXX.",
        "..XX.....XX..",
    ],
    "fish": [
        ".....XX......",
        "....XXXXX...X",
        "..XXXXXXXX.XX",
        ".XWDWXXXXXXXX",
        "XXWDWXXXXXXWX",
        ".XXXXXXXXXXXX",
        "..WWWWWWWW.XX",
        "....XX......X",
    ],
    "gem": [
        "...WWWWW...",
        "..WXXXXXW..",
        ".WXXWWXXXW.",
        "WXXWWXXXXXW",
        ".WXXXXXXXW.",
        "..WXXXXXW..",
        "...WXXXW...",
        "....WXW....",
        ".....W.....",
    ],
}


@lru_cache(180)
def sprite_image(name, k, c):
    rows = SPRITES[name]
    im = pg.Surface((max(map(len, rows)) * k, len(rows) * k), pg.SRCALPHA)
    pal = dict(W=WHITE, X=c, D="#10132b", B="#9fbdeb", P=PINK, Y=GOLD, G=GOLD, R=RED)
    for y, row in enumerate(rows):
        for x, key in enumerate(row):
            if key != ".":
                pg.draw.rect(im, pal[key], (x * k, y * k, k, k))
    return im


def sprite(s, name, p, k=3, c=ICE, angle=0):
    im = sprite_image(name, k, c)
    if angle:
        im = pg.transform.rotate(im, angle)
    s.blit(im, im.get_rect(center=(round(p[0]), round(p[1]))))


def snow(s, p, r=12):
    dot(s, "#a9d8ff", p, r)
    dot(s, WHITE, (p[0] - r * 0.1, p[1] - r * 0.19), r * 0.82)


@lru_cache(36)
def backdrop(i, w=W, h=H, stage=0):
    """Paint the sky once. No file or network access in the game loop."""
    s = pg.Surface((w, h))
    rng = random.Random(604 + i)
    sky = [
        "#155087",
        "#523a8a",
        "#143f59",
        "#165458",
        "#563568",
        "#27397f",
        "#853961",
        "#234277",
        "#135364",
        "#323d78",
        "#50398d",
        "#8e4b4b",
    ]
    base = pg.Color(sky[i % len(sky)])
    if stage:
        base = base.lerp('#117c8b' if stage == 1 else '#963b86', 0.64)
    for y in range(h):
        line(s, base.lerp("#111731", 0.74 - 0.70 * y / h), (0, y), (w, y), 1)
    for _ in range(w // 3):
        x, y = rng.randrange(w), rng.randrange(h)
        dot(s, base.lerp(WHITE, rng.uniform(0.15, 0.65)), (x, y), rng.choice([1, 1, 1, 2]))
    if i in (0, 1, 5, 6, 11, 21, 26, 27, 22):
        sun = (int(w * 0.78), int(h * 0.28))
        dot(s, pg.Color(WHITE).lerp(base, 0.23), sun, h * 0.14)
        if i in (1, 6, 21):
            dot(s, base.lerp(DARK, 0.54), (sun[0] + h * 0.05, sun[1] - h * 0.035), h * 0.124)
        for layer in range(3):
            for x in range(-h // 3, w + h // 2, h // 4):
                y = h * (0.42 + layer * 0.16 + rng.random() * 0.22)
                a = h * 0.54
                poly(
                    s,
                    base.lerp(DARK, 0.29 + layer * 0.24),
                    [(x - a, h + 20), (x, y), (x + a, h + 20)],
                )
                if layer == 0:
                    poly(
                        s,
                        base.lerp(WHITE, 0.38),
                        [
                            (x, y),
                            (x - a * 0.11, y + (h + 20 - y) * 0.11),
                            (x + 2, y + h * 0.044),
                            (x + a * 0.16, y + (h + 20 - y) * 0.16),
                        ],
                    )
    elif i % 3 == 2:
        for x in range(-w, 2 * w, w // 10):
            line(s, base.lerp(DARK, 0.23), (w // 2, h * 0.36), (x, h))
        for y in (0.55, 0.62, 0.72, 0.85, 0.99):
            line(s, base.lerp(DARK, 0.19), (0, h * y), (w, h * y))
    return s


class Audio:
    enabled = True
    sounds = {}

    @classmethod
    def init(cls):
        if not pg.mixer.get_init():
            return
        hz, fmt, channels = pg.mixer.get_init()
        if fmt != -16:
            return
        for key, fr, duration, sweep in [
            ("pick", 670, 0.085, 440),
            ("hit", 160, 0.18, -91),
            ("tap", 395, 0.045, 60),
            ("shot", 480, 0.09, -285),
            ("win", 530, 0.3, 770),
        ]:
            data = array("h")
            for n in range(int(hz * duration)):
                t = n / hz
                value = int(
                    3600 * sin(TAU * t * (fr + sweep * t / duration / 2)) * (1 - t / duration) ** 2
                )
                data.extend([value] * channels)
            cls.sounds[key] = pg.mixer.Sound(buffer=data)

    @classmethod
    def play(cls, key="tap"):
        if cls.enabled and key in cls.sounds:
            cls.sounds[key].play()


class Controls:
    def __init__(self):
        self.pos = V(500, 250)
        self.down = set()
        self.held = set()
        self.click = self.right = self.hold = False
        self.moved = False

    def clear(self):
        self.down.clear()
        self.click = self.right = self.moved = False

    def step(self, keys):
        return (
            int(bool(keys & {pg.K_d, pg.K_RIGHT})) - int(bool(keys & {pg.K_LEFT, pg.K_a})),
            int(bool(keys & {pg.K_s, pg.K_DOWN})) - int(bool(keys & {pg.K_w, pg.K_UP})),
        )

    @property
    def move(self):
        return V(self.step(self.held))

    @property
    def arrow(self):
        x, y = self.step(self.down)
        return (x, 0) if x else (0, y)

    @property
    def action(self):
        return self.click or pg.K_SPACE in self.down


class Game:
    def __init__(self, stage=0):
        self.stage = stage if stage in (0, 1, 2) else 0
        self.t = self.score = self.inv = 0
        self.hp = 3
        self.result = None
        self.status = ""
        self.fx = []
        self.setup()

    def tick(self, d, k):
        if self.result is not None:
            return
        self.t += d
        self.inv = max(0, self.inv - d)
        self.fx = [(p + v * d, v, a - d, c) for p, v, a, c in self.fx if a > d]
        self.update(d, k)

    def paint(self, s):
        s.blit(backdrop(self.index, stage=self.stage), (0, 0))
        self.draw(s)
        for p, v, a, c in self.fx:
            dot(s, c, p, a * 10)

    def burst(self, p, c=GOLD):
        self.fx.extend(
            (V(p), vec(random.random() * TAU) * rand(30, 165), random.uniform(0.16, 0.37), c)
            for _ in range(12)
        )

    def point(self, n=1, p=None):
        self.score += n
        if p is not None:
            self.burst(p)
        Audio.play("pick")

    def hurt(self, p=None):
        if self.inv > 0:
            return
        self.inv = 1.1
        if p is not None:
            self.burst(p, RED)
        self.hp -= 1
        Audio.play("hit")
        if self.hp <= 0:
            self.end(False)

    def end(self, win=True):
        if self.result is None:
            self.result = win
            Audio.play("win" if win else "hit")

    def visible(self):
        return not self.inv or int(self.inv * 12) % 2 == 0

    def hud(self, s, goal=""):
        box(s, DARK, (12, 10, 116, 34), 13)
        for i in range(3):
            dot(s, RED if i < self.hp else LINE, (38 + 31 * i, 27), 9)
        if goal:
            text(s, goal, (146, 26), 18)

    def cell(self, k, x, y, n, m, b):
        i, j = (int((k.pos.x - x) // b), int((k.pos.y - y) // b))
        if 0 <= i < n and 0 <= j < m:
            return i, j


def inside(p, pad=0):
    return -pad <= p.x <= W + pad and -pad <= p.y <= H + pad
