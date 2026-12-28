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
| Drag across the scene | Look around the auto in chase view |
| Mouse wheel | Zoom the chase camera |
| M | Map, with selectable waypoints while off fare |
| Escape / P | Pause, view controls or reset the auto |

Phones and tablets have steering, accelerator, brake, reverse, camera and horn buttons. Tap the interaction prompt to serve a rider. Landscape provides a wider view. Select the mode panel to change to Free roam. Changing modes ends the current trip without payment.

Select the clock to set a time or test weather. Manual weather selection pauses automatic cycling until you turn it back on. During rain, braking takes longer and a wiper runs in driver view. Slow down over yellow and black speed breakers. Green crosses on the map mark CNG and repair stops. An empty tank or breakdown allows a slow crawl to service.

The first press or tap unlocks sound and starts the clock. Passenger speech uses the browser's available Hindi voices. Captions and chimes provide feedback when a voice is unavailable. The speaker button mutes the game. Separate voice and ambience switches are in the pause panel.

Cash, condition, fuel, rating, day, time, completed rides and neighborhood reputation are saved to this browser's local storage. A fresh visit starts at the lakefront without an active passenger.

## Driving and camera

While stopped in chase view, drag to inspect the auto from either side. The camera eases back behind the vehicle when you drive. Press **C** twice from chase view for the handlebars, analogue speedometer, fare meter, mirrors and rain wiper. On a phone the mirrors are easiest to see in landscape.

The four-speed transmission shifts automatically. Higher speed limits the steering angle. Passenger weight affects acceleration, fuel use, suspension and braking. Each wheel samples speed breakers independently. Leave space to stop in monsoon rain. At 43.2 km/h the simulated auto takes roughly 8.3 m to stop hard on a dry level road and 13 m in the wet. These distances are tuning values for gameplay.

The game uses a simplified three-wheel model with assisted steering. Moving traffic responds to nearby vehicles, and contact with parked vehicles and kerbs can damage the auto. Weather and reflections cost more processing time. On slower devices, the renderer can reduce resolution, scenery distance and shadow refresh rate.

## Implementation and checks

- `src/roads.js` defines the routes, hills and points of interest. `src/sim.js` handles passengers, payments, service and time. `src/dynamics.js` calculates steering, gears, grip, wheel travel and body motion.
- `src/auto.js`, `src/cockpit.js` and `src/vehicles.js` build vehicles and instruments. `src/characters.js`, `src/walk.js` and `src/people.js` animate the people and traffic. Geometry and textures are shared between repeated characters.
- `src/city.js`, `src/art.js`, `src/shape.js`, `src/materials.js`, `src/monsoon.js` and `src/sky.js` provide the city, surfaces, lighting and weather. Five local WebP textures in `assets/textures/` were created with OpenAI image generation for this game. They supply the canopy, painted metal, road, plaster, fabrics, faces, storefronts and distant lakeshore. Text, instruments and signs are drawn in code.
- `src/audio.js` mixes synthesized Web Audio effects with an original lakeside ambience generated using Sound, edited with short fades and encoded to MP3. Engine and road sounds follow simulated RPM and tyre slip. `src/hud.js` provides maps, buttons and instruments.
- Run `npm test` with Node 24 to check fares, modes, service, road connectivity, resets, braking, hill travel, vehicle load, suspension and parked vehicle collisions. No package installation is needed. Node is optional for play.

Three.js r180 and RoundedBoxGeometry are distributed under the MIT license in `vendor/`. Barlow, Barlow Condensed, Rajdhani, Racing Sans One and Noto Sans Devanagari are locally bundled through Fontsource. Their licenses are in `assets/`.
