"""Frost Arcade launcher. Run with python main.py from any directory."""

import json
import pygame as pg
from pathlib import Path
from core import (
    Audio,
    BG,
    Controls,
    DARK,
    FAINT,
    GOLD,
    H,
    ICE,
    LILAC,
    LINE,
    MINT,
    PANEL,
    PINK,
    R,
    RED,
    V,
    W,
    WHITE,
    box,
    choose,
    clamp,
    dot,
    font,
    line,
    poly,
    sprite,
    sprite_image,
    text,
)
from catalog import GAMES, CATEGORIES
from covers import cover

SIZE = (1100, 720)
FIELD = R(50, 105, W, H)
SAVE = Path.home() / ".frost-arcade.json"
ACCENTS = [ICE, LILAC, GOLD, MINT, PINK]


def heart(s, p, on):
    x, y = p
    c = RED if on else WHITE
    dot(s, c, (x - 4, y - 2), 5)
    dot(s, c, (x + 4, y - 2), 5)
    poly(s, c, [(x - 9, y - 1), (x, y + 9), (x + 9, y - 1)])


class Hub:
    def __init__(self, path=SAVE):
        self.path = path
        self.screen = pg.Surface(SIZE)
        self.mouse = V(-5, -5)
        self.input = Controls()
        self.page = self.category = self.cursor = 0
        self.mode = "menu"
        self.game = None
        self.index = None
        self.clock = 0
        self.notice = ""
        self.favorites = set()
        self.best = {}
        self.keyboard = False
        try:
            data = json.loads(path.read_text("utf8"))
            self.favorites = {i for i in data["favorites"] if type(i) == int and 0 <= i < 30}
            self.best = {int(k): int(v) for k, v in data["best"].items()}
            Audio.enabled = bool(data.get("sound", True))
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            pass

    def save(self):
        try:
            tmp = self.path.with_suffix(".tmp")
            tmp.write_text(
                json.dumps(
                    dict(best=self.best, favorites=sorted(self.favorites), sound=Audio.enabled)
                ),
                "utf8",
            )
            tmp.replace(self.path)
        except OSError:
            self.notice = "Could not save. Scores are kept for this session."

    @property
    def listing(self):
        return [
            i
            for i in range(30)
            if self.category == 0
            or (self.category == 6 and i in self.favorites)
            or i % 5 + 1 == self.category
        ]

    @property
    def pages(self):
        return max(1, (len(self.listing) + 14) // 15)

    def select(self, n):
        self.category = n
        self.cursor = self.page = 0

    def turn(self, sign):
        self.page = (self.page + sign) % self.pages
        self.cursor = self.page * 15

    def favorite(self, i):
        self.favorites.symmetric_difference_update({i})
        self.page = min(self.page, self.pages - 1)
        self.cursor = max(0, min(self.cursor, len(self.listing) - 1))
        self.save()
        Audio.play("pick")

    def record_score(self):
        if self.game and self.game.score > self.best.get(self.index, 0):
            self.best[self.index] = self.game.score
            self.save()

    def open(self, i, mode="intro"):
        self.record_score()
        self.index = i
        self.game = GAMES[i][0]()
        self.input = Controls()
        self.input.pos = self.mouse - V(FIELD.topleft)
        self.mode = mode
        Audio.play()

    def menu(self):
        self.record_score()
        self.mode = "menu"
        self.game = None
        self.input = Controls()

    def pause(self):
        self.mode = "pause"
        self.input = Controls()

    def resume(self):
        self.mode = "play"
        self.input = Controls()
        self.input.pos = self.mouse - V(FIELD.topleft)

    def mute(self):
        Audio.enabled = not Audio.enabled
        self.save()
        Audio.play()

    def key(self, key):
        if key == pg.K_m:
            self.mute()
            return
        if self.mode == "menu":
            items = self.listing
            if key == pg.K_ESCAPE:
                if self.category:
                    self.select(0)
                else:
                    self.mode = "exit"
            elif key == pg.K_TAB:
                self.select((self.category + 1) % 7)
            elif key in (pg.K_PAGEUP, pg.K_PAGEDOWN):
                self.turn(1 if key == pg.K_PAGEDOWN else -1)
            elif items:
                if key in (pg.K_RETURN, pg.K_SPACE):
                    self.open(items[self.cursor])
                elif key == pg.K_f:
                    self.favorite(items[self.cursor])
                elif key == pg.K_s:
                    self.open(choose(items))
                elif key in [pg.K_UP, pg.K_DOWN, pg.K_LEFT, pg.K_RIGHT]:
                    delta = {pg.K_UP: -5, pg.K_DOWN: 5, pg.K_RIGHT: 1, pg.K_LEFT: -1}[key]
                    self.cursor = clamp(self.cursor + delta, 0, len(items) - 1)
                    self.page = self.cursor // 15
                    self.keyboard = True
            return
        if key == pg.K_ESCAPE:
            self.menu()
            return
        if key == pg.K_r:
            self.open(self.index, "play")
            return
        if self.mode == "play":
            if key == pg.K_p:
                self.pause()
            else:
                self.input.held.add(key)
                self.input.down.add(key)
        elif key in (pg.K_RETURN, pg.K_SPACE) or (key == pg.K_p and self.mode == "pause"):
            if self.mode == "finish":
                self.open(self.index, "play")
            else:
                self.resume()

    def tick(self, d):
        self.clock += d
        if self.mode == "play":
            self.game.tick(d, self.input)
            if self.game.result is not None:
                self.mode = "finish"
                self.best[self.index] = max(self.game.score, self.best.get(self.index, 0))
                self.save()
        self.input.clear()

    def button(self, rect, title, fn, filled=False, color=MINT, size=16):
        s = self.screen
        r = R(rect)
        over = r.collidepoint(self.mouse)
        box(s, color if filled else (LINE if over else PANEL), r, 11)
        if over:
            box(s, WHITE if filled else color, r, 11, 2)
        text(s, title, r.center, size, DARK if filled else WHITE)
        self.buttons.append((r, fn))

    def library(self):
        s = self.screen
        sprite(s, "bear", (55, 46), 4, MINT)
        text(s, "Frost Arcade", (101, 42), 35, WHITE, "midleft")
        box(s, "#1a3840", (343, 30, 94, 27), 13)
        text(s, "30 GAMES", (390, 43), 13, MINT)
        self.button((785, 23, 118, 42), "Sound on" if Audio.enabled else "Muted", self.mute)
        if self.listing:
            self.button(
                (915, 23, 159, 42), "Shuffle play", lambda: self.open(choose(self.listing)), True
            )
        x = 26
        for j, name in enumerate(["All games"] + CATEGORIES + ["Favorites"]):
            width = font(16).size(name)[0] + 34
            r = R(x, 88, width, 38)
            self.button(r, name, lambda j=j: self.select(j), self.category == j, ICE)
            x += width + 9
        items = self.listing
        label = f"{len(items)} games" if self.category else f"{len(self.favorites)} saved"
        if self.category and len(items) == 1:
            label = "1 game"
        text(s, label, (1072, 107), 16, FAINT, "midright")
        if not items:
            sprite(s, "bear", (550, 300), 8, PINK)
            text(s, "No favorites yet", (550, 405), 28)
            text(s, "Click a heart on any game to save it here.", (550, 450), 20, FAINT)
            self.button((454, 490, 192, 44), "Browse games", lambda: self.select(0), True)
        for j, i in enumerate(items[self.page * 15 : self.page * 15 + 15]):
            wide = len(items) <= 6
            cols = 3 if wide else 5
            width = 340 if wide else 200
            height = 230 if wide else 146
            x = 26 + (j % cols) * (width + (14 if wide else 12))
            y = 149 + (j // cols) * (244 if wide else 162)
            r = R(x, y, width, height)
            hover = r.collidepoint(self.mouse) and not self.keyboard
            if hover:
                self.cursor = self.page * 15 + j
            focus = hover or (self.keyboard and self.cursor == j + self.page * 15)
            color = ACCENTS[i % 5]
            if focus:
                box(s, color, r.inflate(6, 6), 17)
                self.tip = GAMES[i][2]
            box(s, PANEL, r, 14)
            art = cover(i)
            if wide:
                art = pg.transform.scale(art, (340, 170))
            s.blit(art, (x, y))
            dot(s, color, (x + 16, y + height - (30 if wide else 23)), 4)
            text(
                s,
                GAMES[i][1],
                (x + 29, y + height - (31 if wide else 24)),
                22 if wide else 18,
                WHITE,
                "midleft",
            )
            if wide:
                text(
                    s,
                    "Best  " + str(self.best.get(i, 0)),
                    (r.right - 14, r.bottom - 30),
                    15,
                    FAINT,
                    "midright",
                )
            fav = R(r.right - 37, y + 5, 32, 32)
            dot(s, LINE if fav.collidepoint(self.mouse) else DARK, fav.center, 14)
            heart(s, fav.center, i in self.favorites)
            self.buttons.extend(
                [(fav, lambda i=i: self.favorite(i)), (r, lambda i=i: self.open(i))]
            )
        line(s, PANEL, (26, 638), (1074, 638))
        text(
            s,
            self.notice
            or self.tip
            or "Select a game to see how to play.   /   Click a heart to save a favorite.",
            (28, 673),
            16,
            FAINT,
            "midleft",
        )
        if self.pages > 1:
            self.button((866, 652, 46, 43), "<", lambda: self.turn(-1), False, ICE, 24)
            text(s, f"{self.page+1}  /  {self.pages}", (970, 673), 19)
            self.button((1028, 652, 46, 43), ">", lambda: self.turn(1), False, ICE, 24)

    def playfield(self):
        s = self.screen
        i = self.index
        g = self.game
        _, title, goal, controls = GAMES[i]
        accent = ACCENTS[i % 5]
        self.button((49, 30, 94, 43), "<  Hub", self.menu)
        text(s, title, (164, 50), 29, WHITE, "midleft")
        text(s, g.status, (592, 52), 17, accent)
        for x, label, value in [
            (772, "SCORE", g.score),
            (875, "BEST", max(g.score, self.best.get(i, 0))),
        ]:
            text(s, label, (x, 33), 13, FAINT)
            text(s, value, (x, 60), 23)
        if self.mode == "play":
            self.button((949, 30, 102, 43), "Pause", self.pause)
        else:
            self.button(
                (949, 30, 102, 43),
                "Shuffle",
                lambda: self.open(
                    choose([n for n in self.listing if n != i] or [n for n in range(30) if n != i])
                ),
            )
        box(s, LINE, FIELD.inflate(6, 6), 5)
        g.paint(s.subsurface(FIELD))
        text(s, controls, (550, 639), 18, WHITE)
        text(
            s,
            "Esc   Hub      /      R   Restart      /      P   Pause      /      M   Sound",
            (550, 682),
            16,
            FAINT,
        )
        if self.mode == "play":
            return
        fade = pg.Surface(FIELD.size, pg.SRCALPHA)
        fade.fill((7, 10, 30, 173))
        s.blit(fade, FIELD)
        panel = R(181, 159, 738, 392)
        box(s, PANEL, panel, 24)
        box(s, LINE, panel, 24, 2)
        if self.mode == "intro":
            heading = title
            sub = goal
            cta = "Play"
        elif self.mode == "pause":
            heading = "Paused"
            sub = goal
            cta = "Resume"
        else:
            heading = "Draw" if g.result == "Draw" else ("You win!" if g.result else "Round over")
            sub = f"Score   {g.score}       /       Personal best   {self.best.get(i,0)}"
            cta = "Play again"
        s.blit(cover(i), (450, 181))
        text(s, heading, (550, 315), 35)
        text(s, sub, (550, 365), 19, accent)
        text(s, controls, (550, 405), 16, FAINT)
        self.button((367, 452, 150, 52), "Back to hub", self.menu)
        self.button((529, 452, 204, 52), cta, lambda: self.key(pg.K_RETURN), True, accent, 19)
        text(s, "Press Enter", (632, 523), 13, FAINT)

    def draw(self):
        self.screen.fill(BG)
        self.buttons = []
        self.tip = ""
        if self.mode == "menu":
            self.library()
        elif self.mode != "exit":
            self.playfield()
        return self.screen

    def pointer(self, pos, button=0):
        self.mouse = V(pos)
        self.keyboard = False
        self.input.pos = self.mouse - V(FIELD.topleft)
        if not button:
            self.input.moved = FIELD.collidepoint(pos)
            return
        if button == 1:
            self.draw()
            for rect, callback in self.buttons:
                if rect.collidepoint(pos):
                    callback()
                    return
        if self.mode == "play" and FIELD.collidepoint(pos):
            if button == 1:
                self.input.hold = self.input.click = True
            if button == 3:
                self.input.right = True
        elif self.mode == "menu" and button in (4, 5):
            self.turn(1 if button == 5 else -1)


def main():
    pg.mixer.pre_init(44100, -16, 1, 512)
    pg.init()
    Audio.init()
    window = pg.display.set_mode(SIZE, pg.RESIZABLE)
    pg.display.set_caption("Frost Arcade   /   30 games")
    pg.display.set_icon(sprite_image("bear", 4, MINT))
    hub = Hub()
    clock = pg.time.Clock()
    while hub.mode != "exit":
        dt = min(0.033, clock.tick(60) / 1000)
        view = R((0, 0), SIZE).fit(window.get_rect())
        for e in pg.event.get():
            if e.type == pg.QUIT:
                hub.mode = "exit"
                break
            if e.type == pg.WINDOWFOCUSLOST and hub.mode == "play":
                hub.pause()
            if e.type == pg.KEYDOWN and not getattr(e, "repeat", False):
                hub.key(e.key)
            if e.type == pg.KEYUP:
                hub.input.held.discard(e.key)
            if e.type in (pg.MOUSEMOTION, pg.MOUSEBUTTONDOWN):
                pos = (
                    (e.pos[0] - view.x) * 1100 / max(1, view.w),
                    (e.pos[1] - view.y) * 720 / max(1, view.h),
                )
                hub.pointer(pos, getattr(e, "button", 0))
            if e.type == pg.MOUSEBUTTONUP and e.button == 1:
                hub.input.hold = False
        hub.tick(dt)
        screen = hub.draw()
        if view.size != SIZE:
            screen = pg.transform.smoothscale(screen, view.size)
        window.fill(BG)
        window.blit(screen, view)
        pg.display.flip()
    hub.record_score()
    pg.quit()


if __name__ == "__main__":
    main()
