# Frost Arcade · Web v1

One browser hub for 30 single-player games. Start with Snow Clash or Frost Kick. Pick a genre, search by title or tap a heart to collect favorites. Surprise me chooses from all 30 games.

## Publish on Vercel

The deployable site is already built. Keep the full contents of the public folder together.

1. Extract FrostArcade-Web-v1.zip. Open the extracted FrostArcade-Web folder.
2. Put its contents in your GitHub repository. At the repository root you should see vercel.json beside public, game and web. Keep public/games.zip compressed. Uploading only the outer ZIP will not publish the site.
3. In Vercel choose Add New → Project and import that repository. Use the directory containing vercel.json as the Root Directory.
4. Select Other for the framework. Leave the build command empty and use public as the output directory. The included vercel.json sets these defaults. No environment variables or database are needed.
5. Deploy. Open the resulting HTTPS URL and play a round of Snow Clash. Reload to check saved favorites.

If you push to a repository with an existing website, use a separate project or configure the arcade subfolder as its own Vercel root. No cloud project, account connection or deployment is included here.

## Preview locally on macOS

With Terminal in the extracted folder, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open [the local site](http://127.0.0.1:8000/). Press Control+C in Terminal to stop it. Opening index.html directly as a file will not run the game engine.

## Play

- The first game may take a few seconds to load. Players need a modern browser with WebAssembly and access to the Pygbag runtime at pygame-web.github.io. The library and game files are part of the site. The web version needs an internet connection.
- Use the controls listed below each game. Esc returns to the hub, P pauses, R restarts and M toggles sound. On touchscreens use the field and the control buttons. Rotate a phone sideways for a larger field. In Mine Garden, use Flag to switch between marking and revealing.
- Local storage keeps favorites, sound preference and high scores for this browser and website. A preview domain and a production domain have separate saves. Clearing site data removes those records. There is no login, cloud sync or multiplayer.
- If a connection fails, retry the download. Check that the network permits pygame-web.github.io and that public/games.zip is present if the menu appears but the games never start.

## Edit the source

- game/ contains the shared Python game classes, artwork and the original desktop launcher. See game/README.md for the game directory and offline desktop setup.
- public/index.html, public/style.css, public/scene.js and public/hub.js are the editable website. Changes here need no rebuild.
- web/main.py runs the Python game loop in the browser. web/runtime.tmpl is the Pygbag startup template. It unpacks the game bundle and runs the loop inside the game display.
- build.py packages the Python modules and regenerates public/games.zip, runtime.html, catalog.js, icons, covers and fonts. After changing the Python games, template or catalog, rebuild locally and commit the regenerated public files too. Vercel serves only the static output.
- The Space Grotesk font license is in public/fonts/OFL.txt. The illustrated covers and sprites come from the game code.

## Rebuild and test

Use Python 3.12 in the project root. The local build uses pygame-ce 2.5.9 and Pygbag 0.9.3. The web runtime loads its compatible Pygame wheel separately.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-build.txt
python build.py
(cd game && python -m unittest -v)
```

For optional Chromium browser checks, run

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

The browser test opens all 30 games, checks frames and inputs, verifies save data after a reload, and simulates touch controls. It does not attempt to finish every game.
