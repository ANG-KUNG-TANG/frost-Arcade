const games = [
  {
    "name": "Snow Clash",
    "category": "Action",
    "goal": "Land 12 snowball hits. Dodge the red shots in your half.",
    "keys": "WASD or arrows to move  /  Aim with mouse  /  Hold click to throw"
  },
  {
    "name": "Mooncat",
    "category": "Arcade",
    "goal": "Catch 12 falling stars. Avoid the red imps.",
    "keys": "A / D or left / right to move"
  },
  {
    "name": "Prism Break",
    "category": "Skill",
    "goal": "Bounce the ball off your paddle to clear all 40 bricks.",
    "keys": "Move mouse or use left / right  /  Click or Space to serve"
  },
  {
    "name": "Sprout Trail",
    "category": "Strategy",
    "goal": "Collect 12 fruits without biting your tail or hitting a wall.",
    "keys": "WASD or arrows to steer  /  You start moving right"
  },
  {
    "name": "Pocket Pairs",
    "category": "Puzzle",
    "goal": "Find all 10 matching pairs. Fewer guesses earn more points.",
    "keys": "Click two cards to turn them over"
  },
  {
    "name": "Frost Kick",
    "category": "Action",
    "goal": "Hit twice to freeze. A third hit rolls the foe into others.",
    "keys": "Left / right to face  /  Up to jump  /  Down to drop  /  Hold F or click to shoot"
  },
  {
    "name": "Cloud Hop",
    "category": "Arcade",
    "goal": "Climb 150 meters by bouncing from cloud to cloud.",
    "keys": "A / D or left / right to steer  /  Jumping is automatic"
  },
  {
    "name": "Overdrive",
    "category": "Skill",
    "goal": "Pass 20 waves of traffic. Find the two empty lanes.",
    "keys": "Tap A / D or left / right to change one lane"
  },
  {
    "name": "Gem Maze",
    "category": "Strategy",
    "goal": "Collect all three gems and reach the star at the bottom right.",
    "keys": "Hold WASD or arrows to walk  /  Dots mark your path"
  },
  {
    "name": "Lights Outpost",
    "category": "Puzzle",
    "goal": "Turn off every light. Each switch flips its four neighbors too.",
    "keys": "Click a square to toggle it and its neighbors  /  Corners have only two"
  },
  {
    "name": "Star Patrol",
    "category": "Action",
    "goal": "Stop 20 raiders. Any that slip past cost you a life.",
    "keys": "WASD or arrows to fly  /  Hold Space or click to fire"
  },
  {
    "name": "Jetwing",
    "category": "Arcade",
    "goal": "Fly through 12 gaps without touching the edges.",
    "keys": "Tap Space, Up or click to flap  /  Release to fall"
  },
  {
    "name": "Ice Rally",
    "category": "Skill",
    "goal": "Defend the left goal. Beat the computer to five points.",
    "keys": "Move mouse or use up / down  /  Paddle edges angle the shot"
  },
  {
    "name": "Crate Cove",
    "category": "Strategy",
    "goal": "Push all three crates onto the green rings. You cannot pull.",
    "keys": "Tap WASD or arrows to move  /  U to undo  /  R to reset"
  },
  {
    "name": "Three in Line",
    "category": "Puzzle",
    "goal": "Make a row, column or diagonal of three before the CPU.",
    "keys": "You are X  /  Click an empty square to place your mark"
  },
  {
    "name": "Drift Belt",
    "category": "Action",
    "goal": "Break all the rocks. The ship and shots wrap around the edges.",
    "keys": "Left / right to turn  /  Up for thrust  /  Hold Space or click to fire"
  },
  {
    "name": "Sky Stack",
    "category": "Arcade",
    "goal": "Stack 15 floors. Only the overlapping part stays.",
    "keys": "Space or click to drop  /  Close matches keep the full width"
  },
  {
    "name": "Pocket Putt",
    "category": "Skill",
    "goal": "Sink three holes in nine shots. Bank off the walls.",
    "keys": "Click where you want the ball to stop  /  Farther clicks hit harder"
  },
  {
    "name": "Frog Express",
    "category": "Strategy",
    "goal": "Cross the road three times. Green strips are safe.",
    "keys": "Tap WASD or arrows to hop one square"
  },
  {
    "name": "Mine Garden",
    "category": "Puzzle",
    "goal": "Reveal 83 safe cells. Numbers count mines in all 8 neighbors.",
    "keys": "Click to reveal  /  Right-click to flag or unflag  /  First reveal is safe"
  },
  {
    "name": "Halo Guard",
    "category": "Action",
    "goal": "Intercept 18 incoming sparks with the curved shield.",
    "keys": "Move the mouse around the core or hold left / right to rotate"
  },
  {
    "name": "Ember Run",
    "category": "Arcade",
    "goal": "Clear 15 barriers. Use two jumps for the tallest ones.",
    "keys": "Tap Space, Up or click to jump  /  Tap again for a double jump"
  },
  {
    "name": "Quick Draw",
    "category": "Skill",
    "goal": "Hit 20 targets in 25 seconds. Spare the red imps.",
    "keys": "Click a bullseye before its white timer runs out"
  },
  {
    "name": "Color Tide",
    "category": "Strategy",
    "goal": "Flood the board from the top left in 19 turns or fewer.",
    "keys": "Click a color on the right  /  Dotted tiles change and absorb matching neighbors"
  },
  {
    "name": "Echo Tiles",
    "category": "Puzzle",
    "goal": "Remember eight growing patterns. Wait for your turn.",
    "keys": "Watch the stars  /  Click the tiles in the same order"
  },
  {
    "name": "Night Swarm",
    "category": "Action",
    "goal": "Survive for 30 seconds. Your cat shoots the closest imp.",
    "keys": "WASD or arrows to move  /  Keep away from the edges"
  },
  {
    "name": "Lunar Ferry",
    "category": "Arcade",
    "goal": "Land on green with side speed below 55 and descent below 65.",
    "keys": "Left / right to steer  /  Hold Up or Space for thrust  /  Watch your fuel"
  },
  {
    "name": "Reel Rush",
    "category": "Skill",
    "goal": "Keep the fish in the green zone to reel in three in 32 seconds.",
    "keys": "Hold Space or mouse to lift the zone  /  Release to lower it"
  },
  {
    "name": "Power Path",
    "category": "Strategy",
    "goal": "Connect all 35 tiles to the star. Aligned ends carry power.",
    "keys": "Click to rotate clockwise  /  Right-click to rotate back"
  },
  {
    "name": "Triple Shift",
    "category": "Puzzle",
    "goal": "Slide equal tiles together to double them. Reach 192.",
    "keys": "Tap WASD or arrows to slide  /  Each move adds a 3 or 6"
  }
];
