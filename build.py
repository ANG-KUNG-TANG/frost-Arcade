"""Rebuild the deployable public folder. Does not publish or upload anything."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
GAME = ROOT / "game"
WEB = ROOT / "web"
OUT = ROOT / "public"
sys.path.insert(0, str(GAME))
os.environ.update(SDL_VIDEODRIVER="dummy",SDL_AUDIODRIVER="dummy",PYGAME_HIDE_SUPPORT_PROMPT="1")
import pygame as pg
from core import sprite_image, MINT
from covers import cover
from catalog import GAMES, CATEGORIES

def build():
    pg.init()
    pg.display.set_mode((1,1))
    OUT.mkdir(exist_ok=True)
    art = OUT / 'art'
    art.mkdir(exist_ok=True)
    pg.image.save(sprite_image('bear',8,MINT), OUT/'icon.png')
    pg.image.save(sprite_image('imp',8,'#ff637a'),art/'imp.png')
    records = []
    for i, (_, name, goal, keys) in enumerate(GAMES):
        pg.image.save(cover(i),art / f'{i}.png')
        records.append(dict(name=name,category=CATEGORIES[i%5],goal=goal,keys=keys))
    (OUT/'catalog.js').write_text('const games = '+json.dumps(records,indent=2)+';\n', encoding='utf8')
    shutil.copytree(GAME/'fonts',OUT/'fonts',dirs_exist_ok=True)
    with tempfile.TemporaryDirectory() as work:
        src=Path(work)/'frost'
        src.mkdir()
        for name in ('action','arcade','catalog','core','puzzle','skill','strategy'):
            shutil.copy(GAME/(name+'.py'),src)
        shutil.copytree(GAME/'fonts',src/'fonts')
        shutil.copy(WEB/'main.py',src)
        subprocess.run([sys.executable,'-m','pygbag','--build','--no_opt',
                        '--icon',str(OUT/'icon.png'),'--template',str(WEB/'runtime.tmpl'),str(src)],check=True)
        shutil.copy(src/'build/web/index.html',OUT/'runtime.html')
        shutil.copy(src/'build/web/frost.apk',OUT/'games.zip')
    pg.quit()

if __name__=='__main__':
    build()
