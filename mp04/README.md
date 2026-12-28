# MP04: Bhopal Auto Wala

[Play on GitHub Pages](https://aishwaraytiwary.me/mp04/)

Drive a green-and-yellow auto along VIP Road at sunset. The game starts in Shift mode, with a passenger waving on the promenade about 34 m ahead. Brake next to the marker and press **E**. The gold line shows the route to the drop-off. Stop again and press **E** to collect the fare.

The city is a compact, hand-built interpretation of Bhopal. Its 40 road links connect VIP Road, Chowk Bazaar, New Market, Shyamla Hills, Arera Colony and MP Nagar. The geography, shop names, distances and fares are fictionalized for short sessions.

## Local play

Use a modern browser with WebGL 2 and hardware acceleration. From the extracted game directory, run `python3 -m http.server 3000` and visit [localhost:3000](http://localhost:3000/). All runtime dependencies are included. There is no build or npm install step. ES modules need HTTP, so opening the HTML file directly from disk can fail.

## Controls

| Control | Action |
| --- | --- |
| W / S or ↑ / ↓ | Accelerate, brake and reverse |
| A / D or ← / → | Steer |
| Space | Brake |
| E / F | Pick up a rider, drop off or service the auto |
| H | Horn |
| Hold Q / R | Signal left or right |
| C | Switch between chase, wide and driver views |
| M | Map, with selectable waypoints while off fare |
| Escape / P | Pause, view controls or reset the auto |

Phones and tablets have steering, accelerator, brake, reverse, camera and horn buttons. Tap the interaction prompt to serve a rider. Landscape provides a wider view. Select the mode panel to change to Free roam. Changing modes ends the current trip without payment.

Select the clock to set a time or test weather. Manual weather selection pauses automatic cycling until you turn it back on. During rain, braking takes longer and a wiper runs in driver view. Slow down over yellow and black speed breakers. Green crosses on the map mark CNG and repair stops. An empty tank or breakdown allows a slow crawl to service.

The first press or tap unlocks sound and starts the clock. Passenger speech uses the browser's available Hindi voices. Captions and chimes provide feedback when a voice is unavailable. The speaker button mutes the game. Separate voice and ambience switches are in the pause panel.

Cash, condition, fuel, rating, day, time, completed rides and neighborhood reputation are saved to this browser's local storage. A fresh visit starts at the lakefront without an active passenger.

## Implementation and checks

- `src/roads.js` defines the route graph, hill profile and points of interest. `src/sim.js` handles driving, payments, service and the clock.
- `src/city.js`, `src/art.js`, `src/vehicles.js`, `src/people.js` and `src/sky.js` build and animate the scene. The models, signs, asphalt, foliage, clouds and water are generated in code.
- `src/audio.js` mixes synthesized Web Audio effects with an original lakeside ambience generated using Sound, edited with short fades and encoded to MP3. `src/hud.js` provides maps, buttons and instruments.
- Run `node tests/smoke.mjs` with Node 24 for basic driving, fare, mode, clock, service and route connectivity checks. Node is optional for play.

Three.js r180 and RoundedBoxGeometry are distributed under the MIT license in `vendor/`. Barlow, Barlow Condensed, Rajdhani, Racing Sans One and Noto Sans Devanagari are locally bundled through Fontsource. Their licenses are in `assets/`.
