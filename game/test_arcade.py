"""Run with python -m unittest -v. No display or personal save file needed."""

import os

os.environ["SDL_VIDEODRIVER"] = "dummy"
os.environ["SDL_AUDIODRIVER"] = "dummy"
import random
import unittest
import tempfile
from pathlib import Path
import pygame as pg
from main import Hub, SIZE
from catalog import GAMES
from core import Controls, V, Audio
from strategy import Tint, Cargo, Labyrinth, links, Circuit
from puzzle import MineGarden, Pairs, Merge
from action import SnowClash, FrostKick
from skill import Putt


def setUpModule():
    pg.init()
    pg.display.set_mode(SIZE)
    Audio.init()


def tearDownModule():
    pg.quit()


def click(g, x, y):
    k = Controls()
    k.pos = V(x, y)
    k.click = True
    g.tick(1 / 60, k)


class ArcadeTest(unittest.TestCase):
    def setUp(self):
        random.seed(352)
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.save = Path(temp.name) / "scores.json"
        self.h = Hub(self.save)

    def test_library_and_rounds(self):
        self.assertEqual(len({cl for cl, *_ in GAMES}), 30)
        h = self.h
        for i, (cls, name, *_) in enumerate(GAMES):
            with self.subTest(game=name):
                h.page = i // 15
                h.pointer((100 + i % 5 * 212, 201 + i % 15 // 5 * 162), 1)
                self.assertIsInstance(h.game, cls)
                self.assertEqual(h.mode, "intro")
                h.pointer((588, 479), 1)
                self.assertEqual(h.mode, "play")
                h.key(pg.K_p)
                h.tick(0.02)
                self.assertEqual(h.game.t, 0)
                h.key(pg.K_p)
                for j in range(450):
                    if j % 20 == 0:
                        h.input.held.clear()
                        h.key(
                            random.choice([pg.K_SPACE, pg.K_UP, pg.K_LEFT, pg.K_RIGHT, pg.K_DOWN])
                        )
                        h.pointer(
                            (random.randint(52, 1040), random.randint(110, 600)),
                            random.choice([1, 0, 3]),
                        )
                    h.tick(1 / 60)
                    if j % 65 == 0:
                        h.draw()
                    if h.mode == "finish":
                        break
                h.draw()
                h.key(pg.K_r)
                self.assertEqual(h.game.t, 0)
                self.assertEqual(h.mode, "play")
                h.key(pg.K_ESCAPE)
                self.assertEqual(h.mode, "menu")

    def test_library_save(self):
        h = self.h
        h.pointer((205, 170), 1)
        self.assertEqual(h.favorites, {0})
        for i in range(1, 6):
            h.select(i)
            self.assertEqual(len(h.listing), 6)
            h.draw()
        h.select(6)
        self.assertEqual(h.listing, [0])
        h.pointer((111, 205), 1)
        h.key(pg.K_RETURN)
        h.game.score = 9
        h.game.end()
        h.tick(0.01)
        self.assertEqual(h.mode, "finish")
        h.draw()
        saved = Hub(self.save)
        self.assertEqual(saved.best, {0: 9})
        self.assertEqual(saved.favorites, {0})

    def test_snow_clash(self):
        g = SnowClash()
        k = Controls()
        k.hold = True
        # Predict each moving target and strafe to avoid its return fire.
        import math

        for n in range(2400):
            k.held = {pg.K_RIGHT if (n // 60) % 2 == 0 else pg.K_LEFT}
            target = next((bot for bot in g.bots if not bot[2]), g.bots[0])
            i = target[1]
            aim = target[0]
            for _ in range(4):
                t = g.t + aim.distance_to(g.p) / 680
                aim = V(
                    165 + 335 * i + 122 * math.sin(t * (1.1 + i * 0.2) + i),
                    106 + 50 * math.cos(t * 1.5 + i * 2),
                )
            k.pos = aim
            g.tick(1 / 60, k)
            if g.result is not None:
                break
        self.assertTrue(g.result)
        self.assertEqual(g.score, 12)

    def test_frost_kick(self):
        g = FrostKick()
        k = Controls()
        k.held = {pg.K_f}
        for _ in range(2600):
            k.down.clear()
            if g.floor is not None:
                foes = [b for b in g.foes if b[1] == g.floor and b[3] != 3]
                if not foes and g.floor < 3:
                    k.down.add(pg.K_UP)
                elif foes:
                    nearest = min(foes, key=lambda b: abs(b[0] - g.p.x))
                    gdir = pg.K_RIGHT if nearest[0] > g.p.x else pg.K_LEFT
                    k.held = {pg.K_f}
                    if (nearest[0] - g.p.x) * g.face < 0:
                        k.held.add(gdir)
            g.tick(1 / 60, k)
            if g.result is not None:
                break
        self.assertTrue(g.result)
        self.assertEqual(g.score, 6)

    def test_generated_boards(self):
        for _ in range(8):
            g = Labyrinth()
            seen = {g.p}
            todo = list(seen)
            while todo:
                for p in links(todo.pop(), 31, 17):
                    if p in g.open and p not in seen:
                        seen.add(p)
                        todo.append(p)
            self.assertTrue((g.gems | {(29, 15)}) <= seen)
            g = Tint()
            for turn in range(19):
                i = max(range(5), key=lambda v: len(g.grow(g.own, v)))
                click(g, 815, 94 + i * 78)
                if g.result is not None:
                    break
            self.assertTrue(g.result)
            g = Circuit()
            self.assertEqual(sum(map(len, g.grid.values())), 68)
            g = MineGarden()
            click(g, 421, 274)
            self.assertEqual(len(g.mines), 13)
            self.assertFalse(g.mines & g.safe)
            for x in range(12):
                for y in range(8):
                    if (x, y) not in g.mines:
                        click(g, 192 + x * 56, 54 + y * 56)
            self.assertTrue(g.result)

    def test_crate_solution(self):
        g = Cargo()
        k = Controls()
        for move in "ru lll uuu ddd rrrr uuu".replace(" ", ""):
            k.down = {dict(l=pg.K_LEFT, r=pg.K_RIGHT, u=pg.K_UP, d=pg.K_DOWN)[move]}
            g.tick(0.01, k)
        self.assertTrue(g.result, (g.p, g.crates))

    def test_putt_three_holes(self):
        g = Putt()
        for x, y in [(860, 120), (395, 90), (860, 120), (503, 367), (536, 126), (860, 120)]:
            click(g, x, y)
            for _ in range(200):
                if not g.v:
                    break
                g.tick(1 / 60, Controls())
        self.assertTrue(g.result, (g.p, g.course))

    def test_pairs_and_triples(self):
        g = Pairs()
        for val in range(10):
            for i, v in enumerate(g.deck):
                if v == val:
                    click(g, 276 + i % 5 * 112, 82 + i // 5 * 112)
        self.assertTrue(g.result)
        g = Merge()
        g.grid = {(n, 0): 3 for n in range(4)}
        self.assertEqual(g.slide((-1, 0)), ({(0, 0): 6, (1, 0): 6}, 12))


if __name__ == "__main__":
    unittest.main()
