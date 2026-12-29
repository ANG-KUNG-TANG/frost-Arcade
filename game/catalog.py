"""The order here defines the library, categories and artwork IDs."""

import action
import arcade
import skill
import strategy
import puzzle

CATEGORIES = ["Action", "Arcade", "Skill", "Strategy", "Puzzle"]
GAMES = [
    (
        action.SnowClash,
        "Snow Clash",
        "Land 12 snowball hits. Dodge the red shots in your half.",
        "WASD or arrows to move  /  Aim with mouse  /  Hold click to throw",
    ),
    (
        arcade.Mooncat,
        "Mooncat",
        "Catch 12 falling stars. Avoid the red imps.",
        "A / D or left / right to move",
    ),
    (
        skill.Prism,
        "Prism Break",
        "Bounce the ball off your paddle to clear all 40 bricks.",
        "Move mouse or use left / right  /  Click or Space to serve",
    ),
    (
        strategy.Sprout,
        "Sprout Trail",
        "Collect 12 fruits without biting your tail or hitting a wall.",
        "WASD or arrows to steer  /  You start moving right",
    ),
    (
        puzzle.Pairs,
        "Pocket Pairs",
        "Find all 10 matching pairs. Fewer guesses earn more points.",
        "Click two cards to turn them over",
    ),
    (
        action.FrostKick,
        "Frost Kick",
        "Hit twice to freeze. A third hit rolls the foe into others.",
        "Left / right to face  /  Up to jump  /  Down to drop  /  Hold F or click to shoot",
    ),
    (
        arcade.CloudHop,
        "Cloud Hop",
        "Climb 150 meters by bouncing from cloud to cloud.",
        "A / D or left / right to steer  /  Jumping is automatic",
    ),
    (
        skill.Overdrive,
        "Overdrive",
        "Pass 20 waves of traffic. Find the two empty lanes.",
        "Tap A / D or left / right to change one lane",
    ),
    (
        strategy.Labyrinth,
        "Gem Maze",
        "Collect all three gems and reach the star at the bottom right.",
        "Hold WASD or arrows to walk  /  Dots mark your path",
    ),
    (
        puzzle.Lanterns,
        "Lights Outpost",
        "Turn off every light. Each switch flips its four neighbors too.",
        "Click a square to toggle it and its neighbors  /  Corners have only two",
    ),
    (
        action.StarPatrol,
        "Star Patrol",
        "Stop 20 raiders. Any that slip past cost you a life.",
        "WASD or arrows to fly  /  Hold Space or click to fire",
    ),
    (
        arcade.Jetwing,
        "Jetwing",
        "Fly through 12 gaps without touching the edges.",
        "Tap Space, Up or click to flap  /  Release to fall",
    ),
    (
        skill.Rally,
        "Ice Rally",
        "Defend the left goal. Beat the computer to five points.",
        "Move mouse or use up / down  /  Paddle edges angle the shot",
    ),
    (
        strategy.Cargo,
        "Crate Cove",
        "Push all three crates onto the green rings. You cannot pull.",
        "Tap WASD or arrows to move  /  U to undo  /  R to reset",
    ),
    (
        puzzle.Three,
        "Three in Line",
        "Make a row, column or diagonal of three before the CPU.",
        "You are X  /  Click an empty square to place your mark",
    ),
    (
        action.DriftBelt,
        "Drift Belt",
        "Break all the rocks. The ship and shots wrap around the edges.",
        "Left / right to turn  /  Up for thrust  /  Hold Space or click to fire",
    ),
    (
        arcade.Stack,
        "Sky Stack",
        "Stack 15 floors. Only the overlapping part stays.",
        "Space or click to drop  /  Close matches keep the full width",
    ),
    (
        skill.Putt,
        "Pocket Putt",
        "Sink three holes in nine shots. Bank off the walls.",
        "Click where you want the ball to stop  /  Farther clicks hit harder",
    ),
    (
        strategy.Crosswalk,
        "Frog Express",
        "Cross the road three times. Green strips are safe.",
        "Tap WASD or arrows to hop one square",
    ),
    (
        puzzle.MineGarden,
        "Mine Garden",
        "Reveal 83 safe cells. Numbers count mines in all 8 neighbors.",
        "Click to reveal  /  Right-click to flag or unflag  /  First reveal is safe",
    ),
    (
        action.Halo,
        "Halo Guard",
        "Intercept 18 incoming sparks with the curved shield.",
        "Move the mouse around the core or hold left / right to rotate",
    ),
    (
        arcade.EmberRun,
        "Ember Run",
        "Clear 15 barriers. Use two jumps for the tallest ones.",
        "Tap Space, Up or click to jump  /  Tap again for a double jump",
    ),
    (
        skill.Gallery,
        "Quick Draw",
        "Hit 20 targets in 25 seconds. Spare the red imps.",
        "Click a bullseye before its white timer runs out",
    ),
    (
        strategy.Tint,
        "Color Tide",
        "Flood the board from the top left in 19 turns or fewer.",
        "Click a color on the right  /  Dotted tiles change and absorb matching neighbors",
    ),
    (
        puzzle.Echo,
        "Echo Tiles",
        "Remember eight growing patterns. Wait for your turn.",
        "Watch the stars  /  Click the tiles in the same order",
    ),
    (
        action.Swarm,
        "Night Swarm",
        "Survive for 30 seconds. Your cat shoots the closest imp.",
        "WASD or arrows to move  /  Keep away from the edges",
    ),
    (
        arcade.Lander,
        "Lunar Ferry",
        "Land on green with side speed below 55 and descent below 65.",
        "Left / right to steer  /  Hold Up or Space for thrust  /  Watch your fuel",
    ),
    (
        skill.Hook,
        "Reel Rush",
        "Keep the fish in the green zone to reel in three in 32 seconds.",
        "Hold Space or mouse to lift the zone  /  Release to lower it",
    ),
    (
        strategy.Circuit,
        "Power Path",
        "Connect all 35 tiles to the star. Aligned ends carry power.",
        "Click to rotate clockwise  /  Right-click to rotate back",
    ),
    (
        puzzle.Merge,
        "Triple Shift",
        "Slide equal tiles together to double them. Reach 192.",
        "Tap WASD or arrows to slide  /  Each move adds a 3 or 6",
    ),
]
for i, (cls, *_) in enumerate(GAMES):
    cls.index = i
