# cerita.sekartu

Landing page for an Indonesian personalised kids' product shop. Six products:
flash cards, custom storybooks, preset storybooks, language cards, story cards
and puzzle cards. The hero is an interactive isometric playroom built in
three.js; hovering a piece of furniture animates it and reveals where it goes.

## Copy rules

Site content is Indonesian, addressed to parents as "Ayah Ibu". Code, comments
and identifiers stay English. Three constraints the copy must not break:

- **No photo upload.** Personalisation is name, age and interests only. Never
  imply we take a picture of the child.
- **No human illustrator claim.** Stories and artwork are generated, not
  hand-drawn by staff. Phrase it as "dibuat oleh tim kami", never "digambar
  tangan oleh ilustrator".
- **No em dashes**, in content or comments. They read as an AI tell.

```bash
npm install
cp .env.example .env.local   # fill in ANTHROPIC_API_KEY + MONGODB_URI
npm run dev                  # http://localhost:3000
```

## The book builder

`/buat` is a two-step wizard. Step 1 collects the child and dresses up an SVG
paper doll (`components/Avatar.js`) that updates live; step 2 picks a story from
the bank in `lib/stories.js`. `POST /api/generate` then writes the book and
redirects to `/buku/[slug]`, which is shareable and re-readable.

**What we ask for, and what we don't.** Name, age band, appearance (as costume
choices), and two favourites. No photo, no full name, no date of birth, no
school, no address. The paper doll is the only likeness the product produces,
and it is assembled entirely from options the parent picked. `cleanChild()` in
the route rebuilds the profile from known-good option IDs, so nothing a client
sends reaches the model unvalidated.

### Story bank

Six presets in `lib/stories.js`, each a six-beat picture-book arc plus a twist
and a lesson. The twist is always kind — the scary thing turns out to be shy,
lost, or already inside the child. Adding a story means adding one object; the
route and the wizard pick it up with no other changes.

The model expands the six beats into ten pages. Beats rather than a full script
because prescriptive scaffolding measurably lowers output quality on current
models — state the shape and the ending, let it write.

### Generation

`claude-opus-5` via `messages.parse()` with a zod schema, so the response comes
back already validated as `{title, dedication, pages[], closing}` instead of
JSON we have to parse and hope about. Three things worth knowing before editing
`app/api/generate/route.js`:

- **Thinking is on by default on Opus 5**, and `max_tokens` caps thinking *plus*
  response text together. The 16000 here is sized well above the story itself;
  trimming it to "what the book needs" truncates mid-page.
- **Check `stop_reason` before reading content.** A refusal returns HTTP 200
  with empty or partial content, so indexing straight into the result breaks.
- **Assistant prefill would 400** on this model. Structured outputs replaced it.

### Caching

`cacheKey` is a SHA-256 of the normalised child profile plus preset plus model.
An identical request returns the stored book instead of generating a second
one — cheaper, and the parent gets the same story back rather than a subtly
different one on every reload. Change the profile at all and it regenerates.

MongoDB collection `books`, indexed on `slug` (unique), `cacheKey`, and
`createdAt`. The connection is cached on `globalThis` because Next re-evaluates
modules on every dev edit and a fresh `MongoClient` per reload leaks
connections.

### Share cards

`app/opengraph-image.js` and `app/buku/[slug]/opengraph-image.js` draw the
1200x630 previews. The book card is the one that matters: a parent shares the
book with family, not the landing page, so it leads with that child's own paper
doll and the book's title. The landing card is static and pre-rendered at build;
the book card is per-slug and rendered on demand.

Set `NEXT_PUBLIC_SITE_URL` in production. Open Graph needs absolute URLs, and
without it `metadataBase` falls back to localhost and every share previews
blank. Vercel infers it, so it can be left unset there.

**next/og is not a browser.** It is satori (JSX to SVG) then resvg (SVG to PNG),
and the split decides how `lib/og.js` is built. Four things cost real time to
find:

- **Satori drops any `<svg>` containing a function component**, silently and
  entirely, including sibling nodes that would otherwise be fine. `Avatar` is
  built that way (`<Body>`, `<Hair>`, `<Accessory>`), so every drawing is
  serialised with `renderToStaticMarkup` and passed to resvg as a data URI
  instead. That import has to be dynamic; a static one trips Next's App Router
  guard.
- **resvg does honour SVG filters**, so `#crayonWobble` survives that trip and
  the cards keep the real hand-drawn texture rather than a flat imitation.
- **No `var()`, no `mask-image`, no `inset` shorthand** in satori. Colours are
  literals that must track `globals.css`, `.wax` becomes plain overlapping
  radial washes, and an absolute box needs explicit width and height or it
  paints nothing.
- **Google Fonts must be coerced to woff.** Modern user agents get woff2, which
  satori cannot parse, so `fetchFont` sends an ancient UA string. Families with
  several subsets need the `/* latin */` block specifically; Gaegu ships Korean
  first, and that file has no Latin glyphs at all.

## The four hotspots

| Object          | Goes to        | On hover                                                       |
| --------------- | -------------- | -------------------------------------------------------------- |
| Bookshelf       | Storybooks     | shelf lifts, books fan out, one flies free and opens mid-air     |
| Easel           | Personalise    | board tips up, crayons hop in a wave, the drawn child waves back |
| Desk + chair    | Contact        | chair scoots out and swivels, pencils rattle, paper plane laps   |
| Toy cart        | Basket         | rolls forward, wheels spin, contents jostle                      |

Everything else loops on its own and ignores the pointer — train, ceiling
mobile, plant, teddy, block tower, rocking horse, toy chest lid — so the room
is already alive before anyone touches it, and the hovers read as a *response*.

## Layout

```
app/globals.css            crayon design system (palette, wax washes, cards)
app/opengraph-image.js     landing share card, static
app/buku/[slug]/
  opengraph-image.js       per-book share card, uses that child's paper doll
lib/og.js                  share-card toolkit (fonts, doodles, satori limits)
components/CrayonDefs.js   SVG filters + doodles
components/Stage.js        client wrapper, dynamic-imports the canvas
components/Sections.js     the 2D content below the fold
components/three/
  Scene.js                 canvas, isometric camera rig, lights
  parts.js                 palette, paper-grain texture, Box/Cyl/Ball helpers
  Room.js                  floor, walls, window, rug, bunting
  Hotspots.js              the four interactive pieces
  Ambient.js               everything that loops on its own
```

## Notes for whoever picks this up

**The crayon look is two techniques.** In CSS, `feTurbulence` +
`feDisplacementMap` (`#crayonWobble` / `#crayonEdge`) knock strokes off their
mathematically-perfect path, and `.wax` masks its colour washes with coarse
fractal noise so coverage is patchy instead of a smooth linear ramp. Linear
gradients read as "tech"; overlapping soft radial washes read as wax on paper.
In 3D the equivalent is the canvas-generated grain in `parts.js`, wired in as
`bumpMap` on every material — without it, `MeshStandardMaterial` looks like
injection-moulded plastic.

**Don't make the mask tile.** An earlier version used a 340px repeating mask
with `baseFrequency='0.012 0.5'`. The 40× vertical bias turned into scan lines
and the tile seamed visibly. One large non-repeating mask, roughly isotropic.

**`<Canvas flat>` is load-bearing.** R3F defaults to ACES Filmic tone mapping,
which is built for photographic HDR and deliberately desaturates and rolls off
highlights — on flat pastel art it just greys everything out. `flat` switches
it to `NoToneMapping`. Because nothing compresses highlights any more, the
light intensities in `Scene.js` are roughly half what they would otherwise be;
if you raise them, expect clipping on the near-white surfaces.

**Contrast lives in the key-to-fill ratio, not the total.** Flooding the scene
with ambient light is what made it look bland. Low ambient + low hemisphere +
a strong directional key is what gives the shapes their form. Related: the two
biggest surfaces (floor, walls) carry the *least* chroma, because at ~75%
brightness a saturated peach wall turns tan and a saturated wood floor reads as
dark timber that swallows the toys standing on it.

**The camera fit has no breakpoints.** `min(width/17, height/23)` binds on
width for a phone (room fills the screen) and on height for a desktop. The
vertical offset is derived back from CSS pixels — a fixed *world-unit* drop
looks completely different at different zoom levels.

**Lights live inside the dropped group** in `Scene.js`, so moving the room down
the page can never walk it out of the shadow camera's frustum.

### Adding GLTF props

The room is entirely procedural — no `.glb` files are checked in, because
there were no licensed assets available to ship. If you want to swap in a
modelled prop, drop it in `public/models/` and it slots straight into the
scene graph next to the procedural pieces:

```jsx
import { useGLTF } from '@react-three/drei';

function Prop({ url, ...props }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} {...props} />;
}
// <Prop url="/models/rocking-horse.glb" position={[-3.9, 0, 3.6]} />
```

`useGLTF` suspends, and the scene is already wrapped in `<Suspense>`, so no
other changes are needed. Call `useGLTF.preload(url)` if you want it fetched
before first paint.

## Accessibility

`prefers-reduced-motion` is honoured: `idle()` in `parts.js` freezes every
ambient loop and the camera parallax, while pointer-driven hover animations —
which the user asked for — still run. CSS transitions collapse to ~0ms.
