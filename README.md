# Dhaka Traffic Controller

A browser game about running Mohakhali, one very busy Dhaka junction. An AI officer plays when the page opens, and you can take over at any time.

**Play it here: https://dhaka-traffic-controller.vercel.app**

## Features

- Rickshaws, CNGs, cars, bikes, buses, pushcarts and ambulances, driving on the left
- A fire brigade that only crosses when both crossing roads are red
- A one-minute guided practice shift
- A traffic police officer with a whistle that breaks up arguments
- VIP road closures and monsoon rain
- Easy, Normal and Hard levels, each with its own best score
- A movie-poster opening screen with how to play
- Sergeant Moti bhai, witty Banglish commentary and end-of-shift ranks
- Sound effects and background music generated in the browser, with a volume slider
- Evening lighting and pedestrians, with sixteen different shopfronts under Bangla signs
- Shops that keep their own hours: shutters roll up in the morning, the biryani shop gets a lunch queue, neon signs glow at night, and shutters slam down during a michil
- Shopkeepers who come out to watch arguments, and awnings that drip in the rain
- An English and Bangla switch, in the header and on the opening screen
- Turning traffic with indicators, and a combo multiplier for keeping things calm
- Cows on the road, waterlogging, street hawkers and rickshaw union protests, with pop-up warnings
- Quick choices: Moti bhai's tea break, a VIP phone call, and a protest he can go and stop himself (press 1, 2 or 3; the road slows while you decide)
- A day that moves from morning to night on the junction clock, with traffic changing as it goes
- A daily challenge with the same traffic for everyone
- Fourteen bronze, silver and gold badges whose points unlock new looks for Moti bhai
- A leaderboard that tags every shift with its difficulty, for all levels together or one at a time
- A downloadable score card with your name on it
- A world leaderboard, once a database is connected (see below)
- Sharing that includes the game link, and a poster preview when the link is posted
- A phone layout with the road and signals on one screen, and vibration on Android

## How to play

| Control | Action |
|---|---|
| Tap a road, WASD or arrow keys | Switch that road's signal (W north, A west, S south, D east) |
| Space | Stop all roads |
| Q | Police whistle |
| T | Take over from Moti bhai, or hand the junction back |

Let crossing traffic clear the middle before switching. If city tension fills up, the junction jams. Queues, long waits and arguments push it up; it falls faster the fewer vehicles are held up, and emptying a busy road takes a chunk off.

## Run it

No build step and no dependencies. Open `index.html` in a browser, or serve the folder with any static server.

## World leaderboard

The game works without it. To switch it on in Vercel, add an Upstash for Redis database to the project (Storage tab) and redeploy. The functions in `api/` read `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or the `UPSTASH_REDIS_REST_` names), which the integration sets for you.

Only shifts played from the start can be posted. Each needs a one-time ticket, and impossible scores are refused. This stops casual cheating, not a determined one; delete unwanted entries in the Upstash console (keys start with `dtc:board:`).

## Files

- `index.html`: layout, game rules and the AI officer
- `lines.js`: commentary, officer moods and ranks
- `scene.js`: buildings, road, pedestrians, trees, overhead wires and lighting
- `shops.js`: the sixteen shopfronts
- `vehicles.js`: vehicle art
- `art.js`: officer, birds, exhaust and effects
- `turns.js`: turning vehicles and the combo streak
- `chaos.js`: cows, floods, hawkers, protests and choices
- `modes.js`: the passing day, daily challenge, pop-ups and score card
- `rewards.js`: badges, unlockable looks and the leaderboard
- `tutorial.js`: the guided practice shift
- `lang.js`: every word in Bangla, and the language switch
- `audio.js`: sound effects and music
- `online.js` and `api/`: the world leaderboard

The game idea was inspired by self-playing browser games such as [Cinderwatch](https://github.com/kevintngo/cinderwatch). The code here was written from scratch.
