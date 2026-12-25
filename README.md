# Aayush Kumar, portfolio

One continuous film: night, sunset, morning, and night again. React 19, Three.js, GSAP ScrollTrigger and Lenis.

## Run it

```
npm install
npm run dev      # http://localhost:3000
npm run build    # writes dist/
npm run lint     # type check
```

No API keys are needed.

## Put it online

On Vercel, import the folder; `vercel.json` already handles page addresses such as `/work/mojito`.
On a host that cannot rewrite addresses (GitHub Pages, a plain file host), build with
`VITE_HASH_ROUTES=1 npx vite build --base ./` and upload `dist/`.
Each case and note gets its own small HTML file at build time (`pages.ts`), so a shared link shows that page's title and picture.
Pictures need a full address: Vercel supplies it, elsewhere build with `SITE_URL=https://your-domain npm run build`.

## Where things are

| To change | Edit |
| --- | --- |
| Projects, bio, prices, FAQ, notes | `src/data/portfolioData.ts` |
| Colours and title of each case page | `src/data/scenes.ts` |
| A chapter of the home page | `src/chapters/` |
| The river valley, sun and camera | `src/three/World.ts` |
| Bloom, sun shafts and film grain | `src/three/Post.ts` |
| Project objects beside the river screens | `src/three/Relics.ts`, built in `src/three/props.ts` |
| The closing scene | `src/chapters/Finale.tsx`, its letters `src/three/Letters.ts` |
| The portrait made of sparks | `src/three/Portrait.ts`, photo `public/media/portrait.webp` |
| The building blocks in "How a build moves" | `src/three/Forge.ts` |
| Objects over the service cards | `src/three/Showcase.ts` |
| Moving light behind case titles | `src/three/Aura.ts` |
| The chapter dial at the edge of the page | `src/ui/Dial.tsx` |
| Pictures shown when a case is shared | `public/media/og/` |
| The playable demos, also shown on their own case pages | `src/chapters/Lab.tsx`, `DEMOS` in `src/pages/Work.tsx` |
| Soundtrack (generated live, off by default) | `src/lib/score.ts` |
| The 3D object on a case page | `src/three/props.ts` |
| Colours, type and layout | `src/index.css` |

The five projects on the river, and their order, are the ids in `ON_THE_RIVER` in `portfolioData.ts`. Every other project goes behind "See more projects" by itself.

To add a project, add it to `PROJECTS`, give it colours in `SCENES`, and put its screen in `public/media/work/`.

3D scenes draw only while they are on screen and lower their own resolution on slow devices.
`tier()` in `src/lib/env.ts` picks lighter settings for phones and built-in laptop graphics.
With "reduce motion" switched on, the camera cuts instead of flying and entrances are skipped.

The sky's colours through the day are the `STOPS` in `src/three/World.ts`: night, sunset, rose, then a clear blue morning at the contact form. The flock over the sea is `addBirds()` in the same file; adding one to `world.cheer` sends it up past the sun, which the estimate and contact forms do when someone submits them.

On a computer, visitors can take hold of the sun in the opening scene and drag it: up brings daylight, down brings night. That lives in `src/chapters/Hero.tsx`.

The paper lanterns on the river are `addLanterns()` in `src/three/World.ts`. The objects beside the river screens spin when tapped or dragged.
