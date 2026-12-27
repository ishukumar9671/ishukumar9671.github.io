# ISHU SAINI — One Creator. Five Weapons.

A cinematic, single-page portfolio for **Ishu Saini** (web developer, video editor, short-form clipper, AI & automation builder). Pure HTML, CSS and vanilla JavaScript — no frameworks, no build step, no external CDN calls. Fonts, images and scripts are all local.

**Live site:** https://ishukumar9671.vercel.app/ · https://ishukumar9671.github.io/

---

## Run it locally

Either:

- **Double-click `index.html`** — it works straight from the file system, or
- Serve the folder (recommended, so fonts and clipboard behave exactly like production):

```powershell
cd portfolio
python -m http.server 8080
# open http://127.0.0.1:8080/
```

---

## What's inside

| File | What it does |
| --- | --- |
| `index.html` | All page markup: hero, services, selected work, Edit Lab, manifesto, process, Brief-o-Matic, footer, case-file modal, ISHU.AI chat widget. |
| `styles.css` | The whole design system: ink & vermilion palette, cinematic hero layers, every CSS mockup, responsive breakpoints, reduced-motion fallbacks. |
| `app.js` | All behaviour: preloader, custom cursor, particle "ink rain" canvas, scroll reveals, counters, mobile menu, Brief-o-Matic, case-file modal, ISHU.AI assistant. |
| `assets/` | Hero art, maple leaves, project images, the 1200×630 social cover and all local `.woff2` fonts. |
| `.nojekyll` | Tells GitHub Pages to serve the folder as-is. |
| `robots.txt`, `sitemap.xml` | Basic SEO for the live URL. |

### Page flow

1. **Preloader → Hero** — animated counter, split-letter title reveal, hooded character + maple leaves + live "ink rain" particle canvas. Toggles: `Graphics High/Lite` and `Ink rain` (top right). Click the seal for a particle burst.
2. **Ticker** — scrolling strip of services.
3. **01 // The Arsenal** — five service cards (Web Development, Video Editing, Short-Form Clipping, AI Services, Business Automations), each with a live CSS mockup and a **Put this in my brief ↗** button that pre-fills the Brief-o-Matic.
4. **02 // Selected Work** — eight case files: The Alien Court, ClipPulse AI, Kiara OS, CUTSCENE AI, Blocky Studio, Short-Form Edits, VANTA Motors and AETHER.STUDIO (the last two clearly labelled concept builds). Click any card for the full case-file modal.
5. **Side B // Edit Lab** — three phones showing real frames from recent vertical edits (supercar edit, one-colour real-estate reel, viral-style creator reel).
6. **Manifesto + stats band** — "one person, zero middlemen" positioning.
7. **03 // The Method** — five-step process with a scroll-lit timeline.
8. **04 // Start a project** — Instagram contact card + **Project Brief-o-Matic**: pick services / goal / timeline, type a name and an idea, and it writes a ready-to-send DM. One tap copies the brief and opens Instagram DM (`ig.me`).
9. **Footer** — giant "SAY HI ON INSTAGRAM" link, live IST clock, quick links.
10. **ISHU.AI** — a scripted, zero-backend pocket assistant (bottom-right) that answers questions about services, pricing, timelines and process, with a one-tap **DM Ishu** shortcut.

---

## Change the Instagram handle (or name)

Open `app.js` and edit the config block at the very top — that is the single source of truth for every `ig.me` and `instagram.com` link and every visible handle:

```js
var PROFILE = {
  name: 'Ishu Saini',
  handle: 'editor_ishukumar',
  dmBase: 'https://ig.me/m/',
  profileBase: 'https://www.instagram.com/'
};
```

The static links in `index.html` are only fallbacks for visitors with JavaScript disabled. Search and replace `editor_ishukumar` in `index.html` too if you want those to match.

**Email:** `bakhedex@gmail.com` appears as the secondary contact option (contact card, footer and the ISHU.AI answer). Search and replace `bakhedex@gmail.com` in `index.html` and `app.js` to change it.

Other quick customisations:

- **Colours & fonts** — CSS custom properties at the top of `styles.css` (`--ink`, `--red`, `--gold`, `--paper`, `--font-display`, …).
- **Case files** — the `CASES` object inside `app.js` (titles, descriptions, bullet lists, stack tags, CTA service, modal visual).
- **Chat answers** — the `INTENTS` array inside the `ISHU.AI` section of `app.js` (each entry is a keyword regex + reply + quick-reply chips).
- **Copy / section text** — `index.html`, clearly commented per section.
- **Social share cover** — `assets/og-cover.jpg` (1200×630). If you change the domain, update `og:image`, `og:url`, `canonical`, `robots.txt` and `sitemap.xml`.

---

## Deploying

The site is deployed in two places:

| Host | URL | How it updates |
| --- | --- | --- |
| **Vercel** | https://ishukumar9671.vercel.app/ | Manual CLI deploy from this folder (see below). |
| **GitHub Pages** | https://ishukumar9671.github.io/ | Automatically on every push to `main`. |

> Custom domain `ishukumar.is-a-good.dev` is registered and attached to the Vercel project; it goes live once the is-a-good.dev pull request is merged.

### Vercel

Deployed from this folder with the Vercel CLI:

```powershell
cd E:\potfoliyo\portfolio
npx vercel@latest deploy --prod
```

Or connect the GitHub repo once in the Vercel dashboard (Project → Settings → Git) for automatic deploys on every push.

### GitHub Pages

Any change you push to `main` goes live at https://ishukumar9671.github.io/ in a minute or two:

```powershell
git add -A
git commit -m "Update copy"
git push
```

Because it is a static site, it also works on Netlify or Cloudflare Pages with zero configuration - just point them at this folder.

---

## Asset notes

- **Hero character & maple leaves** — cropped from a frame of the reference MP4 the client supplied, so the hero keeps that exact moody anime look. They are compressed as `assets/hero-figure.webp` and `assets/leaves-spray.jpg`.
- **The Alien Court** — `assets/projects/alien-court.jpg` is a real screenshot of the live build at `the-alien-court.vercel.app`.
- **Short-Form Edits & Edit Lab** — `assets/projects/edit-car.jpg`, `edit-onecolour.jpg` and `edit-viral.jpg` are real frames pulled from Ishu's recent edit files; `video-edit.jpg` is a collage of those three frames.
- **VANTA Motors images** — `vanta-hero.jpg` and `vanta-tunnel.jpg` are renders from the existing VANTA supercar concept project.
- **AETHER.STUDIO** — `aether.jpg` is a real screenshot of the earlier AETHER.STUDIO site.
- **CUTSCENE AI & Blocky Studio** — reproduced as live HTML/CSS mockups inside the page (not images), so they stay crisp at any size.
- **ClipPulse AI & Kiara OS** — reproduced as live HTML/CSS mockups inside the page (not images), so they stay crisp at any size.
- **Fonts** — Bebas Neue, Instrument Serif, Space Grotesk, JetBrains Mono and Yatra One (all SIL Open Font License), self-hosted in `assets/fonts/` for fast loading with no third-party requests.

No fabricated stats, testimonials or prices are used anywhere — the numbers in the stats band are honest facts about how the studio works (5 services, 1 direct line, 0 middlemen, 24/7 automations), and pricing is framed as a fixed per-project quote in DMs.

---

## Accessibility & performance
- Works without JavaScript for all core content and links.
- Full keyboard support: focus-visible states, `Esc` closes the menu, modal and assistant, the modal traps focus.
- `prefers-reduced-motion` disables the preloader, particles, smooth scrolling and entrance animations.
- Particle canvas pauses when the hero is off-screen or the tab is hidden, and uses fewer particles on small screens / low-power devices (or when "Lite" is selected).
- No cookies, no trackers, no analytics, no external requests.

---

Made from scratch with HTML, CSS & an unreasonable amount of chai.
