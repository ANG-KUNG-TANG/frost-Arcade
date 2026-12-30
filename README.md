# GameHub

Choose **Frost Arcade** to browse 30 mini-games, **Wispvale** to explore a 3D world, or **Golden Empires** for turn-based strategy campaigns. Only the selected mode loads its engine.

Use the fullscreen icon or Shift+F while playing. If the browser blocks fullscreen, the game uses the available window. Select the GameHub logo in the arcade or the home icon in Wispvale to return.

Wispvale needs WebGL 2. Its field guide explains movement, spells and quests. Progress, arcade favorites and scores are local to the browser and site address. Saves from a standalone file or preview URL do not automatically transfer to production.

[Golden Empires](https://github.com/ANG-KUNG-TANG/Golden-Empire) runs from its own live deployment inside the player. The campaign artwork comes from its apps/web/public/assets/art/dynasties.webp. Use the fullscreen button while the frame has keyboard focus. Select **Open directly** to access existing standalone saves or if embedding is blocked. Some browsers separate embedded storage from standalone saves. The automated player test substitutes a fixture for the remote game.

## Wispvale · The Bell That Forgot Morning

Open Wispvale from the new featured game selector. Start the prologue, resume a save, or confirm Skip prologue twice for immediate flight. Standard and Gentle are available at the title or in the journal.

Use Guide (R) close to each landmark. Press F to interact on the ground, J or a short click to fire Spark during a spirit’s recovery, and Q to calm an exposed spirit. Open the journal with Tab or the book button. Track favors there and manage unlocked cosmetics. The map shows the active objective with a star.

The new story imports the original stones, charms, flight permission and location on first use. It saves to wispvale-journey-2 with a backup. Cloudkeep remains on its own save at last-post.html, accessible from the Wispvale title screen.

## Wispvale · The Last Post of Cloudkeep

Tap the quest card or press J to open your journal. Guide (R) points to the next objective. Cast Bloom (Q) by each crystal and return to the Starwell. Existing players who earned flight can begin directly with the lost couriers.

In the long dusk, fly within seven metres of a courier and cast Bloom. Echo the highlighted spells using the spell buttons or Q, E and R. Stay within ten metres. Each rescued bird follows you. Return to Briar Meadow for six timed counters against the Bellkeeper. A failed challenge can be retried with Bloom without losing completed rescues.

Choose Twin Bloom to gather charms within nine metres or Swift Flight for faster travel. Open the journal to replay the duel and change the ending. Restart adventure in the field guide erases the whole journey.

## Publish on Vercel

The existing project serves the checked-in public directory. Test the branch preview, then merge into main to publish using the linked GitHub integration. Keep the static preset (Other), empty build command and public output directory. Keep public/games.zip compressed.

## Preview locally on macOS

With Terminal in the extracted folder, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open [the local site](http://127.0.0.1:8000/). Press Control+C in Terminal to stop it. Opening index.html directly as a file will not run the game engine.

## Play Frost Arcade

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
