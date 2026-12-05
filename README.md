# Melobix Portfolio

Personal portfolio site. Five pages, each with its own visual theme — Melobix
black/orange, monochrome, warm earthy, glassmorphism and matrix — sharing one
navigation, one type system and one component set. The Services page includes
the CTRIQUEST™ AI evaluator, and a site-wide AI assistant helps visitors
navigate, ask questions, and run ideas through CTRIQUEST™.

**Stack:** React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · Wouter

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script            | What it does                       |
| ----------------- | ---------------------------------- |
| `npm run dev`     | Start the Vite dev server with HMR |
| `npm run build`   | Type-check and build to `dist/`    |
| `npm run preview` | Serve the production build locally |
| `npm run check`   | Type-check only                    |
| `npm run format`  | Format the codebase with Prettier  |

## Project structure

```
.
├── index.html            # Vite entry
├── netlify.toml          # Netlify build, functions, and SPA redirect
├── netlify/functions/    # Serverless AI endpoint (/api/ai)
├── public/               # Static assets served as-is (favicon, robots.txt)
└── src/
    ├── main.tsx          # React root
    ├── App.tsx           # Routes + per-route theme sync
    ├── index.css         # Tailwind, theme variables, animations
    ├── components/       # Layout, Navigation, Footer, AiAssistant, CtriquestEvaluator, ErrorBoundary
    ├── pages/            # Home, Projects, About, Services, Contact, NotFound
    ├── data/             # Site config, nav links, projects, services, pricing, CTRIQUEST copy
    ├── hooks/            # useDocumentTitle
    └── lib/              # themes.ts — route → theme mapping; ai.ts / ctriquest.ts — AI clients
```

## How theming works

Each route maps to a theme name in `src/lib/themes.ts`. On navigation the name
is written to `<html data-theme="…">`, and `src/index.css` defines a set of CSS
variables (`--bg`, `--card`, `--accent1…4`, `--text`, `--muted`, `--border`)
for every theme. Components only ever reference those variables, so a page can
change its entire look without touching component code.

## Scroll motion

All scroll effects run through one shared `requestAnimationFrame` loop
(`src/lib/scroll.ts`) and write CSS variables/transforms directly, so
scrolling never re-renders React. Every effect is disabled or frozen under
`prefers-reduced-motion`.

| Component        | Effect                                                          |
| ---------------- | --------------------------------------------------------------- |
| `Reveal`         | On-enter entrances: up, rise, flip, pop, zoom, clip wipes, scan |
| `SplitText`      | Word/char staggered reveal (mask, blur, flip)                   |
| `ScrubText`      | Words light up as the paragraph scrolls past (scroll-scrubbed)  |
| `Parallax`       | Depth layers (element- or page-scroll driven)                   |
| `ScrollExit`     | Hero lifts, fades, scales/blurs as it scrolls away              |
| `ScrollTrack`    | Oversized type band locked to scroll                            |
| `StackCards`     | Sticky stacking deck                                            |
| `ScrollTimeline` | Timeline spine that fills with scroll                           |
| `Marquee`        | `reactive` prop: speeds up / reverses / skews with velocity     |

Each page uses a mix that matches its theme:

- **Home (Melobix brand):** near-black canvas, burnt-orange accents, white headings, warm top-right parallax glow, hero exit, velocity marquee, 3D flip cards, staggered parallax grid, scrubbed CTA
- **Projects (monochrome):** character-mask hero, curtain-wipe cards (replay on filter), scroll-locked outlined type bands
- **About (earthy):** organic parallax, self-reading story, growing timeline, flip framework grid, springy skill chips
- **Services (glass):** frosted-focus cards, hero that mists over, sticky process deck, CTRIQUEST™ AI evaluator, fanned pricing
- **Contact (matrix):** CRT scan-in channels, form fields that "boot" in sequence, decoding headings

## Next-page portal

Every page ends with `NextPage` (mounted in `Layout`), a big card linking
to the next page in the nav order (Contact loops back to Home). It renders
in the **destination's** theme by setting `data-theme` on the card, which
scopes that theme's CSS variables. It also carries that page's signature
details: warm brand orbs and the MB blob, a fanned deck of project logos, the
portrait in a warm arch, frosted service chips, or live Matrix rain.
Clicking plays a circular wipe in the next theme (`src/lib/pageTransition.ts`)
before the route changes. Copy lives in `src/data/nextPage.ts`.

## AI assistant + CTRIQUEST™ evaluator

The site-wide **Melobix AI** popup (`src/components/AiAssistant.tsx`) helps
visitors navigate, answers questions about Melobix/services/projects, and
points them to CTRIQUEST™. The full **CTRIQUEST™ AI evaluator** lives on the
Services page at `/services#ctriquest` (`src/components/CtriquestEvaluator.tsx`).

Both call the Netlify Function at `/api/ai` (`netlify/functions/ai.mjs`). The
function prefers **Groq** when `GROQ_API_KEY` is set. In Netlify → Environment
variables, add `GROQ_API_KEY` with **Functions** scope, then redeploy. Optionally
set `GROQ_MODEL` (default: `openai/gpt-oss-20b`). This powers both chat and
CTRIQUEST; no frontend key or model training is needed. Keep keys server-side:
never use a `VITE_` prefix or commit real credentials.

Groq's free tier has request/token limits; it is not unlimited. If Groq fails
or hits its quota, the UI shows an error rather than silently switching to a
paid or different provider. When no Groq key is configured, the existing
OpenAI (`OPENAI_API_KEY`, optional `OPENAI_MODEL`) / Pollinations fallback
remains available. Because this is a real AI
model, idea text is sent to the provider to generate the report — do not paste
confidential material.

For local development with functions, run `netlify dev` (Vite proxies `/api`
to `http://localhost:8888`).

## Contact form

The form validates client-side and then either:

- POSTs JSON to `VITE_FORM_ENDPOINT` if it's set (see `.env.example`), or
- opens the visitor's mail client with a pre-filled message.

Pricing cards on `/services` link to `/contact?plan=…`, which pre-fills the message.

## Deploying

Deploy to **Netlify**. `netlify.toml` sets the build command (`npm run build`),
publish directory (`dist/`), functions directory (`netlify/functions/`), and
the SPA redirect (`/* /index.html 200`).
