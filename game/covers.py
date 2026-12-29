"""Small hand-composed cover scenes for the library."""

import pygame as pg
from math import sin
from math import cos
from math import pi
from functools import lru_cache
from core import (
    COLORS,
    DARK,
    FAINT,
    GOLD,
    ICE,
    LILAC,
    LINE,
    MINT,
    PINK,
    RED,
    V,
    WHITE,
    backdrop,
    box,
    crosshair,
    dot,
    line,
    poly,
    snow,
    sprite,
    star,
    target,
    text,
    tile,
)
from puzzle import mark
from action import rock


@lru_cache(30)
def cover(i):
    s = backdrop(i, 200, 100).copy()
    p = V(100, 50)
    if i == 0:
        sprite(s, "bear", (72, 55), 6, MINT)
        for j in range(3):
            snow(s, (127 + j * 18, 64 - 11 * j), 5 + 4 * j)
    elif i == 1:
        sprite(s, "cat", (91, 64), 5, MINT)
        for x, y, r in [(42, 28, 13), (141, 68, 10), (109, 19, 14)]:
            star(s, (x, y), r)
    elif i == 2:
        for j in range(3):
            for n in range(4):
                if (j, n) in [(2, 2), (2, 1), (1, 2)]:
                    continue
                tile(s, COLORS[j], (32 + 34 * n, 12 + 17 * j, 31, 16), 4)
        tile(s, PINK, (54, 82, 74, 11))
        line(s, FAINT, (90, 80), (117, 53), 3)
        snow(s, (117, 53), 9)
    elif i == 3:
        for j, (x, y) in enumerate(
            [(40, 45), (40, 68), (63, 68), (86, 68), (86, 45), (86, 22), (109, 22), (132, 22)]
        ):
            tile(s, MINT if j < 7 else WHITE, (x - 11, y - 11, 23, 26), 7)
        for y in [17, 25]:
            dot(s, DARK, (135, y), 3)
        dot(s, RED, (140, 68), 13)
        dot(s, MINT, (146, 56), 5)
    elif i == 4:
        for j in range(2):
            tile(s, LILAC, (39 + 65 * j, 14 + 6 * j, 56, 71), 8)
            sprite(s, "gem", (66 + 65 * j, 47 + 6 * j), 4, MINT)
    elif i == 5:
        sprite(s, "imp", (137, 57), 5, RED)
        snow(s, (69, 55), 32)
        for n in range(3):
            line(s, ICE, (8, 45 + n * 11), (33, 45 + n * 11), 3)
    elif i == 6:
        for x, y in [(48, 85), (154, 57), (59, 27)]:
            tile(s, ICE, (x - 29, y, 58, 13))
        sprite(s, "bear", (94, 50), 3, PINK)
    elif i == 7:
        box(s, DARK, (43, 0, 114, 100), 0)
        for x in (43, 157):
            line(s, PINK, (x, 0), (x, 100), 3)
        for j in range(3):
            line(s, WHITE, (100, j * 40), (100, j * 40 + 16), 3)
        sprite(s, "car", (72, 64), 5, MINT)
        sprite(s, "car", (128, 34), 4, RED, 180)
    elif i == 8:
        for path in [
            [(18, 80), (18, 16), (77, 16), (77, 32)],
            [(43, 100), (43, 43), (57, 43)],
            [(68, 100), (68, 80), (144, 80), (144, 29)],
            [(108, 0), (108, 10), (180, 10)],
            [(165, 61), (165, 100)],
        ]:
            pg.draw.lines(s, "#8399ec", False, path, 10)
        sprite(s, "gem", p, 5, GOLD)
    elif i == 9:
        for n in range(3):
            for m in range(3):
                a = V(100 + 33 * (n - 1), 50 + 31 * (m - 1))
                tile(s, GOLD if m == 1 or n == 1 else LINE, (a.x - 14, a.y - 14, 28, 28))
                if m == 1 or n == 1:
                    star(s, a, 9, WHITE)
    elif i == 10:
        for x in (46, 154):
            sprite(s, "ship", (x, 26), 2, RED, 180)
            line(s, RED, (x, 43), (x, 65), 4)
        sprite(s, "ship", (100, 58), 6, ICE)
    elif i == 11:
        for x in (29, 148):
            tile(s, PINK, (x, 0, 23, 29 if x == 29 else 16))
            tile(s, LILAC, (x, 80 if x == 29 else 64, 23, 42))
        sprite(s, "bird", p, 6, GOLD, 12)
    elif i == 12:
        for x, y, c in [(33, 39, MINT), (150, 61, RED)]:
            tile(s, c, (x, y - 30, 15, 60))
        line(s, FAINT, (50, 32), (101, 56), 3)
        snow(s, (104, 57), 13)
    elif i == 13:
        for x, y, c in [(48, 50, GOLD), (94, 50, MINT), (94, 5, GOLD)]:
            tile(s, c, (x, y, 43, 43))
            for sign in [-1, 1]:
                line(s, DARK, (x + 9, y + 20 + sign * 11), (x + 33, y + 20 - sign * 11), 4)
        dot(s, MINT, (161, 72), 16, 4)
    elif i == 14:
        mark(s, V(63, 43), 1, 22)
        mark(s, V(135, 55), 2, 23)
    elif i == 15:
        rock(s, V(60, 59), 33, 0.2)
        rock(s, V(139, 27), 19, 2)
        sprite(s, "ship", (123, 70), 3, MINT, 72)
    elif i == 16:
        for j in range(5):
            tile(s, COLORS[j], (46 + 6 * j + (22 if j == 4 else 0), 78 - j * 17, 110 - 11 * j, 17))
    elif i == 17:
        pg.draw.ellipse(s, MINT, (20, 42, 160, 51))
        dot(s, DARK, (128, 63), 12)
        line(s, WHITE, (128, 63), (128, 11), 4)
        poly(s, RED, [(129, 11), (165, 21), (129, 32)])
        snow(s, (67, 68), 14)
    elif i == 18:
        for x in range(0, 200, 39):
            line(s, FAINT, (x, 74), (x + 22, 74), 5)
        sprite(s, "frog", p, 7, MINT)
    elif i in (19, 23, 29):
        for j in range(4):
            for m in range(2):
                a = V(44 + 37 * j, 32 + 37 * m)
                c = COLORS[(j + 2 * m) % 5]
                tile(s, c if i != 19 else "#6173ad", (a.x - 17, a.y - 17, 34, 34))
                if i == 29:
                    text(s, 3 * 2 ** (j + m), a, 17, DARK)
                if i == 19 and (j + m) % 3 == 0:
                    sprite(s, "imp", a, 2, RED)
                elif i == 19:
                    text(s, 1 + j % 2, a, 19)
                if i == 23 and j < 2:
                    dot(s, DARK, a, 5)
    elif i == 20:
        dot(s, LINE, p, 38, 4)
        pg.draw.arc(s, MINT, (60, 10, 80, 80), 0.02, 1.66, 8)
        sprite(s, "gem", p, 4, PINK)
        dot(s, RED, (153, 21), 10)
    elif i == 21:
        for j in range(3):
            tile(s, RED, (60 + j * 37, 83 - j * 13, 32, 55))
        sprite(s, "cat", (95, 38), 4, MINT, -10)
    elif i == 22:
        target(s, p, 42)
        crosshair(s, p + V(16, -7))
    elif i == 24:
        for j in range(4):
            a = V(78 + 44 * (j % 2), 29 + 44 * (j // 2))
            tile(s, COLORS[j], (a.x - 20, a.y - 20, 40, 40))
            if j == 2:
                star(s, a, 14, WHITE)
    elif i == 25:
        for j in range(6):
            sprite(s, "imp", p + V(68 * cos(j * pi / 3), 40 * sin(j * pi / 3)), 2, RED)
        sprite(s, "cat", p, 4, MINT)
    elif i == 26:
        sprite(s, "ship", (97, 40), 5, GOLD)
        tile(s, MINT, (47, 80, 102, 14))
        line(s, RED, (97, 67), (97, 77), 6)
    elif i == 27:
        for j in range(6):
            dot(s, ICE, (34 + 21 * j, 26 + (j * 23) % 54), 6, 1)
        sprite(s, "fish", p, 7, GOLD)
    elif i == 28:
        points = [(42, 75), (42, 27), (100, 27), (100, 74), (157, 74), (157, 26)]
        pg.draw.lines(s, MINT, False, points, 9)
        for a in points:
            dot(s, MINT, a, 12)
            dot(s, DARK, a, 6)
        star(s, (101, 27), 19)
    mask = pg.Surface(s.get_size(), pg.SRCALPHA)
    box(mask, WHITE, (0, 0, 200, 126), 14)
    mask.blit(s, (0, 0), special_flags=pg.BLEND_RGB_MULT)
    return mask
