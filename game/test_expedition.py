"""Arcade stages must work without a browser or a sound device."""
import os
import random
import unittest

os.environ.setdefault("SDL_VIDEODRIVER", "dummy")
os.environ.setdefault("SDL_AUDIODRIVER", "dummy")
import pygame as pg
from catalog import GAMES
from core import Audio, Controls, H, W, font


class Expedition(unittest.TestCase):
    def test_all_ninety_stages(self):
        # Earlier test modules can close SDL, invalidating cached native objects.
        font.cache_clear()
        Audio.sounds.clear()
        pg.display.init()
        pg.font.init()
        surface = pg.display.set_mode((W, H))
        self.assertEqual(len(GAMES), 30)
        for i, (cls, name, *_) in enumerate(GAMES):
            for stage in range(3):
                with self.subTest(game=name, stage=stage):
                    random.seed(i * 3 + stage)
                    g, controls = cls(stage), Controls()
                    self.assertEqual(g.stage, stage)
                    self.assertIsNone(g.result)
                    for frame in range(120):
                        controls.clear()
                        controls.held = {pg.K_RIGHT} if frame < 15 else set()
                        if frame == 15:
                            controls.click = True
                            controls.down = {pg.K_SPACE}
                        g.tick(1/60, controls)
                        if frame in (0, 15, 119):
                            g.paint(surface)
                    self.assertGreater(g.t, 0)

    def test_difficulty_rules(self):
        for stage in range(3):
            self.assertEqual(len(GAMES[2][0](stage).bricks), 40 + 10 * stage)
            self.assertEqual(len(GAMES[8][0](stage).gems), 3 + stage)
            self.assertEqual(GAMES[17][0](stage).shots, 9 - stage)
            self.assertEqual(GAMES[26][0](stage).fuel, 9 - stage)
