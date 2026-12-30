"""Browser entry point for the same game classes used on desktop."""
import asyncio
import json
import platform
import pygame as pg
from catalog import GAMES
from core import Audio, Controls, W, H

KEYS = {
    'left': pg.K_LEFT, 'right': pg.K_RIGHT, 'up': pg.K_UP, 'down': pg.K_DOWN,
    'space': pg.K_SPACE, 'f': pg.K_f, 'u': pg.K_u
}


async def browser_loop(host):
    pg.display.init()
    pg.font.init()
    screen = pg.display.set_mode((W, H))
    # A single browser audio context handles all effects on a user gesture.
    Audio.play = staticmethod(lambda name='tap': host.frostSound(name))
    clock = pg.time.Clock()
    session = None
    controls = Controls()
    host.frostReady()
    while True:
        dt = min(.033, clock.tick() / 1000)
        pg.event.pump()
        pg.event.clear()
        frame = host.frostInput()
        if frame:
            state = json.loads(str(frame))
            if session != state["session"]:
                session = state["session"]
                game = GAMES[state["index"]][0](state.get("stage", 0))
                controls = Controls()
            controls.clear()
            controls.held = {KEYS[key] for key in state["keys"]}
            controls.down = {KEYS[key] for key in state["press"]}
            controls.pos.update(*state["xy"])
            controls.hold, controls.click, controls.right, controls.moved = state["pointer"]
            game.tick(dt, controls)
            game.paint(screen)
            pg.display.flip()
            host.frostReport(json.dumps([session,game.score,game.status,game.result]))
        await asyncio.sleep(0)


async def main():
    host = platform.window.parent
    try:
        await browser_loop(host)
    except Exception as error:
        host.frostFail(str(error))
        raise


asyncio.run(main())
