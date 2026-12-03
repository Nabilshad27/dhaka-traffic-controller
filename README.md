# Dhaka Traffic Controller

A browser game about running one very busy Dhaka junction. An AI officer plays when the page opens, and you can take over at any time.

## Features

- Rickshaws, CNGs, cars, bikes, buses, pushcarts and ambulances, driving on the left
- A fire brigade that only crosses when both crossing roads are red
- Four junctions (Para'r Mor, Farmgate, Shahbag, Mohakhali) with their own traffic, unlocked by scoring well
- A one-minute guided practice shift
- A traffic police officer with a whistle that breaks up arguments
- VIP road closures and monsoon rain
- Easy, Normal and Hard levels, each with its own best score
- A movie-poster opening screen with how to play
- Sergeant Moti bhai, witty Banglish commentary and end-of-shift ranks
- Sound effects and background music generated in the browser, with a volume slider
- Evening lighting, shopfronts with Bangla signs and pedestrians
- Turning traffic with indicators, and a combo multiplier for keeping things calm
- Cows on the road, waterlogging, street hawkers and rickshaw union protests, with pop-up warnings
- Quick choices: Moti bhai's tea break, a VIP phone call, and a protest he can go and stop himself (press 1, 2 or 3; the road slows while you decide)
- A day that moves from morning to night on the junction clock, with traffic changing as it goes
- A daily challenge with the same traffic for everyone
- Fourteen bronze, silver and gold badges whose points unlock new looks for Moti bhai
- A leaderboard of the ten best shifts on your device, for each level and the daily challenge
- A downloadable score card with your name on it

## How to play

| Control | Action |
|---|---|
| Tap a road, WASD or arrow keys | Switch that road's signal (W north, A west, S south, D east) |
| Space | Stop all roads |
| Q | Police whistle |
| T | Take over from Moti bhai, or hand the junction back |

Let crossing traffic clear the middle before switching. If city tension fills up, the junction jams.

## Run it

No build step and no dependencies. Open `index.html` in a browser, or serve the folder with any static server.

## Files

- `index.html`: layout, game rules and the AI officer
- `lines.js`: commentary, officer moods and ranks
- `scene.js`: buildings, road, pedestrians, trees, overhead wires and lighting
- `vehicles.js`: vehicle art
- `art.js`: officer, birds, exhaust and effects
- `turns.js`: turning vehicles and the combo streak
- `chaos.js`: cows, floods, hawkers, protests and choices
- `modes.js`: the passing day, daily challenge, pop-ups and score card
- `rewards.js`: badges, unlockable looks and the leaderboard
- `junctions.js`: the named junctions and how each one's traffic differs
- `tutorial.js`: the guided practice shift
- `audio.js`: sound effects and music

The game idea was inspired by self-playing browser games such as [Cinderwatch](https://github.com/kevintngo/cinderwatch). The code here was written from scratch.
