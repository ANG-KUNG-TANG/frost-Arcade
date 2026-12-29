# Frost Arcade

30 single-player games in one Python desktop app. Each card opens a short guide before the game starts. You need a keyboard and a mouse or trackpad. A few games, such as Pocket Putt, use a pointer as the primary control.

## Launch on macOS

1. Extract the ZIP. Keep the fonts and Python files together.
2. Install [Python 3](https://www.python.org/downloads/) if needed. Use Python 3.10 or newer. Python 3.12 is the tested version.
3. Open Terminal in the extracted FrostArcade folder. One shortcut is to type `cd ` including the space, drag the folder into Terminal and press Return.
4. Run `bash Play.command`. Run the same command next time.

The launcher creates a private .venv in this folder and installs pygame-ce on first use. The first setup requires an internet connection. All gameplay works offline.

## Other systems

- On Windows, install Python with the Python launcher and double-click Play.bat.
- On Linux, use `bash Play.command` with Python 3, pip and venv installed.
- To use a Python environment you already manage, run `python -m pip install -r requirements.txt`, then `python main.py`. Use a clean environment without the separate pygame package, which shares the same import name as pygame-ce.
- The default window is 1100 by 720. Drag its edges to resize it.

## Pick a game

Click a category to see six games and their best scores. Click a heart on a cover to add or remove a favorite. Shuffle play selects from the current list. The All games view has two pages. Use the bottom arrows or the mouse wheel to switch pages.

| Where | Control | Action |
| --- | --- | --- |
| Library | Arrow keys, then Enter | Select and open a card |
| Library | Tab | Cycle categories |
| Library | F or S | Favorite a selected game or shuffle the list |
| Library | Esc | Clear the filter, then exit |
| Game | Enter | Start, resume or play again |
| Game | Esc | Return to the library |
| Game | P | Pause or resume |
| Game | R | Restart immediately |
| Anywhere | M | Toggle sound effects |

Switching to another window pauses play. Favorites, high scores and the sound preference are kept locally in `~/.frost-arcade.json`. A saved score is a personal record. An unfinished round closes when you leave it.

## Start with snow

**Snow Clash** lets you move freely in the lower half with WASD. Aim slightly ahead of the running imps and hold the mouse button. Keep moving to dodge their shots.

**Frost Kick** is a platform challenge. Aim left or right, hold F to fire, jump up through platforms and press Down to drop. A second hit freezes an enemy and a third sends the snowball rolling. Line two enemies up for a chain hit.

## Game directory

### Action

- **Snow Clash** — Land 12 snowball hits. Dodge the red shots in your half. WASD or arrows to move  /  Aim with mouse  /  Hold click to throw.
- **Frost Kick** — Hit twice to freeze. A third hit rolls the foe into others. Left / right to face  /  Up to jump  /  Down to drop  /  Hold F or click to shoot.
- **Star Patrol** — Stop 20 raiders. Any that slip past cost you a life. WASD or arrows to fly  /  Hold Space or click to fire.
- **Drift Belt** — Break all the rocks. The ship and shots wrap around the edges. Left / right to turn  /  Up for thrust  /  Hold Space or click to fire.
- **Halo Guard** — Intercept 18 incoming sparks with the curved shield. Move the mouse around the core or hold left / right to rotate.
- **Night Swarm** — Survive for 30 seconds. Your cat shoots the closest imp. WASD or arrows to move  /  Keep away from the edges.

### Arcade

- **Mooncat** — Catch 12 falling stars. Avoid the red imps. A / D or left / right to move.
- **Cloud Hop** — Climb 150 meters by bouncing from cloud to cloud. A / D or left / right to steer  /  Jumping is automatic.
- **Jetwing** — Fly through 12 gaps without touching the edges. Tap Space, Up or click to flap  /  Release to fall.
- **Sky Stack** — Stack 15 floors. Only the overlapping part stays. Space or click to drop  /  Close matches keep the full width.
- **Ember Run** — Clear 15 barriers. Use two jumps for the tallest ones. Tap Space, Up or click to jump  /  Tap again for a double jump.
- **Lunar Ferry** — Land on green with side speed below 55 and descent below 65. Left / right to steer  /  Hold Up or Space for thrust  /  Watch your fuel.

### Skill

- **Prism Break** — Bounce the ball off your paddle to clear all 40 bricks. Move mouse or use left / right  /  Click or Space to serve.
- **Overdrive** — Pass 20 waves of traffic. Find the two empty lanes. Tap A / D or left / right to change one lane.
- **Ice Rally** — Defend the left goal. Beat the computer to five points. Move mouse or use up / down  /  Paddle edges angle the shot.
- **Pocket Putt** — Sink three holes in nine shots. Bank off the walls. Click where you want the ball to stop  /  Farther clicks hit harder.
- **Quick Draw** — Hit 20 targets in 25 seconds. Spare the red imps. Click a bullseye before its white timer runs out.
- **Reel Rush** — Keep the fish in the green zone to reel in three in 32 seconds. Hold Space or mouse to lift the zone  /  Release to lower it.

### Strategy

- **Sprout Trail** — Collect 12 fruits without biting your tail or hitting a wall. WASD or arrows to steer  /  You start moving right.
- **Gem Maze** — Collect all three gems and reach the star at the bottom right. Hold WASD or arrows to walk  /  Dots mark your path.
- **Crate Cove** — Push all three crates onto the green rings. You cannot pull. Tap WASD or arrows to move  /  U to undo  /  R to reset.
- **Frog Express** — Cross the road three times. Green strips are safe. Tap WASD or arrows to hop one square.
- **Color Tide** — Flood the board from the top left in 19 turns or fewer. Click a color on the right  /  Dotted tiles change and absorb matching neighbors.
- **Power Path** — Connect all 35 tiles to the star. Aligned ends carry power. Click to rotate clockwise  /  Right-click to rotate back.

### Puzzle

- **Pocket Pairs** — Find all 10 matching pairs. Fewer guesses earn more points. Click two cards to turn them over.
- **Lights Outpost** — Turn off every light. Each switch flips its four neighbors too. Click a square to toggle it and its neighbors  /  Corners have only two.
- **Three in Line** — Make a row, column or diagonal of three before the CPU. You are X  /  Click an empty square to place your mark.
- **Mine Garden** — Reveal 83 safe cells. Numbers count mines in all 8 neighbors. Click to reveal  /  Right-click to flag or unflag  /  First reveal is safe.
- **Echo Tiles** — Remember eight growing patterns. Wait for your turn. Watch the stars  /  Click the tiles in the same order.
- **Triple Shift** — Slide equal tiles together to double them. Reach 192. Tap WASD or arrows to slide  /  Each move adds a 3 or 6.

## Learn from the code

- Start at main.py for the event loop and menu. Hub.open creates a fresh game object. Hub.tick advances the current round. Hub.draw paints the screen.
- Open arcade.py and find Mooncat for a small example. Each game has setup, update and draw methods. Movement speed is multiplied by the frame duration in seconds.
- The five category modules contain six games each. catalog.py holds their titles, objectives and instructions.
- core.py handles keyboard and pointer state, drawing, sprites and short synthesized sound effects. covers.py draws the game cards.
- Run `python -m unittest -v` in the environment with pygame-ce installed. The tests use a temporary save location and virtual display. On macOS after launching once, run `.venv/bin/python -m unittest -v`.
- Space Grotesk is distributed under the SIL Open Font License. See fonts/OFL.txt.
