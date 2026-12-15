# DESIGN.md — Voice, Experience, Transitions & Interactions

> **Read this before any UI or copy work in this repo.** It sits alongside `AGENTS.md`, which still applies:
> state machines for anything with more than two states, the checks (`npx tsc --noEmit -p .`,
> `npx eslint src scripts`, `npm test`), and the commit rules.
>
> - **Look (colours, Manrope, glass/matte surfaces, layout): keep it as it is.** Section 1 records it so you don't drift.
> - **Reuse before you build.** Section 2 lists what already exists. Extend it; don't write a second cursor,
>   link, reveal, scroll helper or video player.
> - **References — copy the behaviour, never the content.** Never copy a reference's text, names, photos,
>   projects or code.
>
>   | Reference | What to take from it | Section |
>   |---|---|---|
>   | justkamalthings.com | **Language**: a personal, specific, lightly playful voice backed by proof | 3 |
>   | melon.studio | **Experience**: the work moves. Project videos everywhere, playing only when seen | 4 |
>   | inacionakiti.com (`?v=site`) | **Transitions**, especially its dashboard (`</>` code view): the page turns into a live blueprint | 5 |
>   | nurfitriazim.com | Navigation and hover patterns. Already built (section 8) | 8 |
>
> - Section 7 is the to-do list, in order.

Stack: Next.js 16 (App Router; read `node_modules/next/dist/docs/` as AGENTS.md says), Tailwind v4,
`motion/react` (Motion 14), Lenis.

---

## 1. Look — keep as is

**Colours** (`@theme` in `src/app/globals.css`): `ink #000f08` page · `cream #f3efdd` text ·
`gold #e0ca3c` accent, buttons, cursor · `spruce #136f63` cool glow, borders · `amethyst #3e2f5b` glows, marquee band ·
`flame #f34213` hover and small highlights (the `btn-gloss` hover, the progress bar end).

**Type:** Manrope for everything. Use `font-display` for headings and `font-accent` for small labels,
buttons and nav. `font-accent` is **sentence case** (no capitals, no wide tracking); labels are 13px or larger.

**Keep it from looking templated (these were removed on purpose; don't bring them back):**
- No single highlighted word in a heading. Headings are one colour; emphasis comes from size and weight.
  (`RiseText` still accepts `accent`, but don't use it.)
- No eyebrow labels above headings, and no "(Label)" brackets. Add a label only when it names what follows
  (for example `Label` "Built with" above tags).
- Numbers only for real sequences: the Journey ("Chapter 1 of 3", "2 of 5"). Not on lists of skills,
  services, projects or menu links, and no big faded watermark numbers.
- No "A · B" meta lines: separate the parts (two spans with a gap or a small dot shape) or use a comma.
- No "→" typed after link text. Arrows are icons inside buttons (the SVG in `ViewButton`) or point a real
  direction (previous / next project, the strip's slide buttons).
- Gold marks what you can act on (buttons, links, focus, the current page), not decoration.

**Surfaces (reuse these classes):** `.glass` (glossy frosted glass: bright top rim, corner reflection,
glossy upper half; lighter blur on phones), `.glass-solid` (the same look without the see-through blur, for
cards that stack or move while scrolling, like the Work stack), `.glass-dark` (nav, menu button),
`.glass-hover` (gold rim + sheen sweep), `.matte` (cream paper panel), `.btn-gloss` (gold → flame on hover),
`.band-gloss`, `.chip` (every tag), `.tech-grid`, `.fade-bottom`, `.grain`.

**Shapes:** pill buttons and nav (`rounded-full`); cards `rounded-3xl` / `rounded-[1.75rem]` / `rounded-[2rem]`.

---

## 2. What already exists — reuse it

| Part | File | What it does / how to use it |
|---|---|---|
| Intro loader | `layout.tsx` + `.intro*` CSS | Beads + % counter, pure CSS. Only on the first page of a visit (`INTRO_ONCE` in the layout marks later full loads `data-intro="seen"`), gone 1.8s after the page arrives; `Hero` waits for it only then. Keep its look; don't lengthen it |
| Page transition | `components/Curtain.tsx` | A disc with a gold→flame rim grows from the click point, the route changes behind it, then the disc closes. State machine `idle → covering → revealing` (`data-phase`). Ease `[0.76,0,0.24,1]`, 0.45s each way (about 1s per page change) |
| Transition links | `components/TransitionLink.tsx` | **Every internal link must use this**, never plain `next/link`. It sends `curtain:go` with the click point |
| Smooth scroll | `components/SmoothScroll.tsx`, `lib/scroll.ts` | Lenis on mouse/trackpad only (off on touch and reduced motion). Jump with `scrollToY(y, duration)`; stop the page scrolling under a full-screen panel with `lockScroll(true/false)`. Never use `window.scrollTo` directly |
| Nav | `components/Nav.tsx` | Wide screens: glass pill with a sliding gold `layoutId="nav-pill"` and a "Let's talk" `btn-gloss`. Phones and tablets: the `Menu` button instead. Both: a gold→flame scroll progress bar and the header fading to a backdrop after 40px |
| Menu | `components/Menu.tsx` | Below `md`: a menu button (two lines → ✕) opens a full-screen panel as a circle growing from the button; Home / About / Work / Contact rise in, the current page is gold, pointing at one dims the others. Machine `closed → opening → open → closing` (`data-phase` on `#site-menu`); locks scroll, keeps focus inside, closes on Esc and on page change |
| Cursor | `components/Cursor.tsx` | Gold dot. Over `a, button` it grows to a ring; over `data-cursor="reveal"` it becomes an open ring; over `data-cursor-label="View"` it becomes a gold badge with that word. **Use the attributes; don't add listeners** |
| Icons | `components/Icon.tsx` | Line icons in the text colour (`external`, `check`, `edit`, `close`). **Use these instead of typing a symbol the font lacks** (↗ ✓ ✎ ✕ and the like): those make the browser search the device for another font, which delays the first paint and stutters on first use. Manrope (cut to Latin + arrows, `public/fonts/manrope-latin-v1.woff2`) has ← → ↓ · – — … © × |
| Magnetic | `components/Magnetic.tsx` | Wraps a button and pulls it toward the pointer (mouse only). `strength` defaults to 0.3 |
| Roll text | `components/RollText.tsx` + `.roll` CSS | The label rolls up on hover and its copy comes in gold (`roll-plain` keeps the colour). Use it on every text link and button label |
| Word rise | `components/RiseText.tsx` | Heading words rise from a mask when scrolled into view (stagger 0.07s, 0.85s). Don't use `accent` (see section 1) |
| Word rise on load | `components/SplitText.tsx` | Same effect, but on page load after the curtain (0.5s delay). For hero headings |
| Scroll-lit words | `components/ScrollWords.tsx` | Words light up one by one as the sentence scrolls through. For intro statements |
| Reveal | `components/Reveal.tsx` | Fade + rise 40px, once. For blocks and paragraphs |
| Project stack | `components/ProjectStack.tsx` | Sticky cards that slide over each other; cards underneath shrink and dim; collages spread apart on hover |
| Project card | `components/ProjectCard.tsx` | Glass card that lifts 6px, with a gold spotlight following the pointer and the device shots rising on hover. On desktop its tags slide up into view on hover or keyboard focus; phones always show them |
| Expertise list | `components/ExpertiseList.tsx` | A dark fill rises up the row from its bottom edge on hover (and `focus-within`); a project screenshot floats beside the cursor. Rows aren't links, so no arrow |
| Parallax gallery | `components/ParallaxGallery.tsx`, `lib/gallery.ts` | Home, between Featured projects and What I build: photos in 4 columns (2 on phones) that slide at different speeds while scrolling past. **The photos are whatever is in `public/images/gallery/`** (filename order; tall 2:3 photos look best), not project screenshots. Decorative, so no links. Hidden while the folder is empty. Half speed on phones, still with reduced motion |
| Marquee | `components/Marquee.tsx` | Tilted amethyst band, 32s loop, pauses on hover |
| Shots strip | `components/ShotRail.tsx`, `lib/railMachine.ts` | Machine `drifting / focused / dragging` (`data-mode`); send it events, never set the mode |
| Copy button | `lib/useCopy.ts`, `lib/copyMachine.ts` | **Every copy-to-clipboard button uses this.** `const [state, copy] = useCopy()`; show `state.name` (idle / copying / copied / failed) on the button and as `data-copy`. "Copied" lasts 2s, "failed" 4s; a second click restarts the wait. `copy()` resolves to `"failed"` when the browser blocks it, so offer a fallback (the footer opens the email app) |
| Footer | `components/Footer.tsx` | Glass CTA card: `RiseText` heading, Magnetic "Send a message", copy-email button (`useCopy`), roll links, "Back to top" via `scrollToY`. (The giant footer name was removed at Athirah's request; don't bring it back) |
| Curtain name | `components/Curtain.tsx` | The name shows in the middle while the screen is fully covered (driven by the disc's size, no extra state) |
| Dotted | `components/Dotted.tsx` | Draws a line of text (extra-bold) or a photo (halftone: denser where lighter) as thousands of fine stippled dots that part around the pointer and spring back. Fills its positioned parent, which may move (marquee, parallax). Used for the home hero's sliding name and the two echoes beside the portrait. Redraws only while dots are moving |
| Visitor log | `components/VisitTracker.tsx`, `app/api/visit/route.ts`, `lib/visits/*`, `app/admin/visitors/page.tsx` | Admin only (Visitors tab, also on the live site at `/admin` when `ADMIN_PASSWORD` is set there; the Projects tab stays on your computer): each visit to the live site with its approximate place, where it came from (`?ref=` tags win), device, pages in order with time on each, and the name given to Mira if they sent a brief. Stored in Upstash Redis (`…KV_REST_API_URL`/`…KV_REST_API_TOKEN`, any prefix) for 90 days; never IP addresses. Silent on localhost, for test robots, Do Not Track/GPC, and browsers marked `?me=1`. Events are appended, never rewritten (two can arrive together) |
| Reels | `components/VideoBackdrop.tsx` | The one video component (6.3). Machine `idle → loading → paused ⇄ playing`, plus `failed`; `data-state="still"` when it shows the poster only. Used by the `/work` cards, the project page's full-screen opening (`ProjectIntro`), the home cards (`mode="hover"`, filling the picture area) and the previous/next links. Never inside a `Browser` frame |

**House conventions to keep:**
- Reveal / hover ease: `[0.22, 1, 0.36, 1]`. Page-level ease (curtain, menu): `[0.76, 0, 0.24, 1]`.
- Springs: cursor `500/40`, nav pill `400/32`, magnetic `220/16`, floating preview `260/26`.
- Hover effects are for the mouse only (`e.pointerType === "mouse"`, `(hover: hover) and (pointer: fine)`).
  On phones, use `usePhone()` for gentler versions.
- Check `useReducedMotion()` / `prefers-reduced-motion` in every new effect (see section 10). Where it changes the markup itself
  (a still image instead of a video, controls that only exist with motion on), use `usePrefersStill()` instead, so the first
  paint matches the server's HTML (see AGENTS.md).
- Comments explain *what the visitor sees*, in plain sentences (as in the existing files).

---

## 3. Voice — how the site talks (reference: justkamalthings.com)

**What the reference does:** it sounds like one real person talking, not a company. Every claim comes with
proof ("receipts, not vibes"). Headings are short and confident, and the small text (buttons, labels, loading
lines, empty states) has personality. It's playful, but never vague.

**Athirah's voice, in four rules:**
1. **First person, plain words.** "I built", "I fixed", "I'm still learning". No "passionate", "leveraging",
   "cutting-edge", "innovative solutions", "seamless". If a sentence would fit on anyone's portfolio, rewrite it.
2. **Proof over adjectives.** Swap a quality for a fact the visitor can check: who uses it, what it replaced,
   how many screens, which stack, what broke and how it was fixed. Every number must be true. If there's no
   number, describe the real situation ("used by the shop staff every day") instead of making one up.
3. **Short and confident.** Headings are 2–6 words. Body paragraphs are 1–3 sentences. Say one idea, then stop.
4. **One smile per section, at most.** A light, honest line is welcome in small places: the loader, the
   404 page, the copy-email toast, empty states, the Curtain name, the footer sign-off. Never in project facts,
   and never at anyone's expense. No emoji in headings or body copy (they also clash with section 1). An emoji
   is fine inside Mira's chat replies if it fits the conversation.

**Where each kind of copy lives:** `src/data/site.ts` (tagline, statement, services, journey) and
`src/data/projects.json` (each project's `summary`, edited in the admin). Change copy there, never hard-coded in components.

**Project copy pattern** (`summary`, plus the optional new `story` lines, see 6.1):
- **Summary (one sentence):** what it is + who it's for + the one thing it does well.
- **Story (3 short lines, shown on the project page):** *The problem* → *What I built* → *What happened*
  (it went live, who uses it, what you'd do next). Facts only.

**Examples of the tone** (rewrites of existing lines, to adapt rather than paste as-is):

| Where | Now | In the voice |
|---|---|---|
| `site.statement` | I build web and mobile software for day-to-day business work, such as stock control, sales and repair tracking. | I build the software small businesses run on every day: the stock count, the till, the repair ticket. Then I make it pleasant to use. |
| `site.expertiseIntro` | The kinds of work I take on. | What I'm hired to build, and what I'd happily build again. |
| HQ Inventory summary | (write from facts) | Stock and point-of-sale for two shops, built during my internship and still running at the counter today. |
| Copy-email toast | Copied ✓ | Copied. Your move ✓ |
| 404 | (current) | This page wandered off. The rest of the site is right where I left it. |
| Curtain / loader | (name only) | Keep the name. The loader may add one small line under it, e.g. "Loading the good stuff". Never a percentage joke. |

**Don't:** fake metrics, buzzwords, "Hi, I'm a passionate…", emoji in headings, jokes inside project facts,
calling school or internship work "client work". Label it honestly (`kind`: Academic project, Internship, Personal).

---

## 4. Experience — the work moves (reference: melon.studio)

**What the reference does:** every project is shown as a short, silent video, not a still. Videos load only when
they're near the screen and play only while visible. On the home page each project is a large video panel that
bends slightly with scroll speed, with the project name set large across it. The rest of the page stays calm:
big type, lots of space and one thing at a time, so the moving work is what you notice.

**Rules for this site:**
- **Every project has a reel** (section 6). Wherever a project appears large, its reel plays in place of the
  still screenshot, with the screenshot as the poster.
- **Only what's visible moves.** At most 2 videos playing at once. Pause when off screen or the tab is hidden.
  Load the file only when it's within one screen of view.
- **Hover = preview.** On mouse devices, small project cards show the poster, and the reel starts when the
  pointer enters (with a 150ms fade) and pauses on leave. On phones, a card's reel plays while the card is in the
  middle 60% of the screen.
- **Scroll-velocity bend (desktop only, optional):** large project panels skew `skewY` between −2° and 2° and
  scale between 0.98 and 1, following scroll speed (`useVelocity(scrollY)` → `useSpring` 300/40). They settle when
  scrolling stops. Off on phones and with reduced motion.
- **Calm around the motion.** Don't add new decorative animation next to a playing video: no drifting glows or
  marquees in the same viewport.

---

## 5. Transitions (reference: inacionakiti.com, especially its dashboard)

**What the reference does:**
- **A floating dock** (bottom centre) switches the whole page between modes. Switching plays a transition that
  belongs to the page, rather than a plain reload.
- **The dashboard / code view (`</>`)**: the page dims and is overlaid with tall blueprint columns. Every section
  gets an outline with a code-style tag (element, height, how many elements). A glass panel slides in from the
  right with **live numbers measured in your browser** (largest paint, layout shift, page weight, frames per
  second, element count) and **the source code of the section under the pointer**. Leaving reverses it all.
- **Selected work** is a pinned full-screen stage: as you scroll, each project's media takes over the background
  (with a dot/halftone texture over it), the title changes and a small counter moves. Then the page releases.

For a developer portfolio this is the strongest idea of the three: it shows that you can build, not just that you can design. Build it like this:

### 5.1–5.2 The dock and the Code view: removed
Both were built (a `</>` dock button that turned the page into a live blueprint) and later removed at
Athirah's request, together with a light "Story" mode. Don't add a dock or mode switch back. What she
kept from that reference is the stippled dot style, now on the home hero (`Dotted`, section 2).

### 5.3 Pinned showcase (home "Featured projects", optional, after 7.1–7.5)
Replaces the 3-card grid on the home page only. `/work` keeps `ProjectStack`.
- The section is `h-[300svh]` (one screen per featured project), with a `sticky top-0 h-svh` stage inside.
- The stage background is the current project's reel (`VideoBackdrop`, section 6.3) under a **dot texture**: reuse
  `WorkBackdrop`'s 22px dot field, at full coverage and `opacity .35`, plus the usual ink vignette, so the text stays readable.
- As scroll passes each third: the old background fades and scales `1 → 1.04`, the new one fades in from
  `scale 1.08 → 1` (0.9s, ease `[0.22,1,0.36,1]`). The title changes with `RiseText`-style rising words, and the
  summary and tags with `Reveal`.
- Progress: a thin vertical bar on the left that fills per project (no "01 / 04" numbers; see section 1).
- The whole stage links to the project (`TransitionLink`, `data-cursor-label="View"`).
- Phones: no pinning. Each project is its own `h-[80svh]` panel with its reel playing while centred.

---

## 6. Project videos (reels)

You don't need to film anything. Reels are made from the screenshots already in the admin.

### 6.1 Data
Add to `Project` in `src/data/site.ts` and to `normalizeProject` (optional fields, so older entries still load):
```ts
video?: { mp4: string; webm?: string; poster: string };   // e.g. /videos/cozy-crumb.mp4
story?: { problem: string; built: string; outcome: string }; // section 3 project copy pattern
```
- The admin (`app/admin`) gets a **Video** field per project: upload an `.mp4`/`.webm` (≤ 8 MB) plus a poster,
  stored under `public/videos/`, the same way shots are stored under `images/work/uploads/`.
- Keep `scripts/auto-commit.mjs` behaviour (admin saves commit).

### 6.2 Making reels — `scripts/reel/`
`scripts/reel/make_reel.py` + `scripts/reel/stage.html` (already in the repo) build a **9-second, silent, seamlessly looping** reel:
two browser windows float over the site's dark green glow, and each 3-second beat shows a new pair of screens
panning gently down the page. Output: `public/videos/<slug>.mp4` (H.264, ~1 MB), `.webm` (VP9, ~0.8 MB) and
`-poster.webp` (the first frame).
```bash
pip install playwright && python -m playwright install chromium   # once
python scripts/reel/make_reel.py cozy-crumb                        # one project
python scripts/reel/make_reel.py cozy-crumb --shots 0,1,2,10,3,4   # choose the screenshots
python scripts/reel/make_reel.py --all                             # every website project
```
Then add the `video` entry for that project (admin or `projects.json`).

**To do in the generator:**
- **Phone layout** for `platform: "mobile"`: three phones instead of browser windows (reuse the `Phone` frame
  proportions from `DeviceFrames.tsx`). The script currently skips mobile-only projects.
- **"both"**: a browser window with a phone in front, like `ComboCollage`.
- Optionally port it to Node (`playwright` + `ffmpeg-static`) and add `npm run reels`.

**Better still, a live recording** (what the voice reference does: "recorded live, zero mockups"): when a project
runs locally (XAMPP/Tomcat/Laravel), a Playwright script can open it, scroll and click through a real flow (log in,
add to cart, check out) with `recordVideo`, then trim it to 8–12s with ffmpeg. Use the same output names, so it
drops straight in. Prefer this over the screenshot reel when it's possible.

**Reel rules:** 8–12s, silent, loop seamlessly, 1280×720 (≤ 1.5 MB mp4), no text burnt in (the site sets the
title over it), the first frame works as the poster, and no visitor or customer personal data on screen.

### 6.3 `VideoBackdrop` — the one video component
`components/VideoBackdrop.tsx`. **Use it everywhere a reel shows; never put a bare `<video>` in a page.**
- Markup: `<video muted loop playsInline preload="none" poster={poster} aria-hidden>` with `<source>` webm, then mp4.
  `object-cover`, fills its parent.
- State machine `idle → loading → playing ⇄ paused`, plus `failed` (`data-state`):
  - It loads when within one viewport (IntersectionObserver `rootMargin: "100% 0px"`), plays when ≥ 40% visible,
    and pauses when it leaves or when `document.hidden`.
  - A shared counter allows at most **2 playing** at once; the oldest pauses.
- **Poster only** (never load the video) when: `prefers-reduced-motion`, `navigator.connection.saveData`, or the
  project has no `video`. In that case, fall back to the first screenshot.
- Props: `video`, `fallback` (a `Shot`), `mode: "auto" | "hover"`, `dim` (0–1, default 0.45), `dots` (boolean: the
  halftone texture), `className`.
- Readability layers on top, always: `bg-ink/{dim}`, a vignette `radial-gradient(… transparent 35%, rgb(0 15 8/0.8))`,
  and a gradient to `ink` under any text. Text over video must keep ≥ 4.5:1 contrast. Check it at the brightest frame.

### 6.4 Where reels go (this replaces the plain backgrounds)
| Place | Now | With a reel |
|---|---|---|
| **/work: each `ProjectStack` card** | `glass-solid` card, text left, screenshot collage right | **Built as:** the reel fills the whole card and the kind, extra-bold title, summary, button and tags sit **in the middle** over a soft dark pool; the whole card opens the project. (Originally specified:) The **card's background becomes the reel** (`VideoBackdrop mode="auto" dim={0.55} dots`), full-bleed inside the rounded card, with an `ink` gradient from the left (`from-ink/95 via-ink/70 to-transparent` across the text column) so the text stays sharp. The collage on the right is **removed** for projects that have a reel (the reel already shows the screens) and kept for those that don't. Keep the stacking scale and dim. The card's dim overlay also dims the video as it's covered |
| **/work/[slug]: `ProjectIntro`** | Text beside a device | **The reel is the full-screen background** of the first screen (dim 0.5, a dark pool in the middle, fading into the page below), with everything **centred**: the title in very large extra-bold type, the summary in semibold, the facts and tools as glass chips. No device frame |
| **Home `ProjectCard` (small cards)** | Device shots rise on hover | `VideoBackdrop mode="hover"` filling the card's whole picture area (**not** inside a `Browser` frame: the reel already shows its own windows): poster at rest, plays on hover or focus. Phones: play while centred |
| **Home pinned showcase (5.3)** | — | Full-screen background with dots |
| **Neighbour links** (prev/next on project pages) | Thumbnail | Poster; on hover, the reel plays in the thumbnail |

---

## 7. To do, in order
1. ~~**6.1** `video` and `story` fields (+ admin upload) and reels for every project.~~ Done: all six have a reel.
   The admin edits both; a new upload must come with a poster.
2. ~~**6.3** `VideoBackdrop`.~~ Done.
3. ~~**6.4** Reels in the `/work` cards, the `ProjectIntro` stage and the home `ProjectCard` hover~~, plus the
   previous/next links. Done. The stage's blurred background uses the reel's poster (not a second playing video),
   so it doesn't count toward the 2-playing limit.
4. **3** Copy pass in `site.ts` and `projects.json` in the new voice. Started in Dec 2026 for a UI/UX frontend role:
   the role, hero line, statement, services and skills lead with UI/UX and frontend work, the projects run strongest
   first (the home page features the first three), and HQ Inventory, TurboPrint and BiteRight have `story` lines,
   shown on their project pages under "How it came together" (`StoryLines` in `app/work/[slug]/page.tsx`).
   **Still waiting for the facts the other projects' `story` lines need** (who uses each project, what happened after).
5. ~~**5.1–5.2** The dock and the Code view.~~ Built, then removed at Athirah's request (see 5.1–5.2).
6. ~~**6.2** Phone and "both" layouts in the generator.~~ Done. Still to do: live recordings where a project can run locally.
   The generator converts frames to the standard ("tv") colour range: without it some ffmpeg builds produce VP9
   Chrome can't decode and H.264 that Safari shows washed out.
7. **5.3** Pinned home showcase (optional). **4** Scroll-velocity bend (optional). Not started.

---

## 8. Built from the reference (nurfitriazim.com)

All six are done; section 2 says where each lives. Where the reference's details clashed with section 1,
the section 1 rules won:

- **3.1 Full-screen menu** (`Menu.tsx`) replaces the phone tab bar. Links have no "01–04" index; the footer
  row is ©, email, GitHub, LinkedIn.
- **3.2 Expertise rows**: the rising fill, without row numbers or an arrow (the rows aren't links).
- **3.3 Parallax gallery** (`ParallaxGallery.tsx`), now with photos from `public/images/gallery/` instead of project shots.
- **3.4 Footer giant name**: built, then removed at Athirah's request. The footer's bottom padding is `pb-8`.
- **3.5 Curtain name**: shown in sentence case (`font-display`), not tracked capitals.
- **3.6 Project card details**: the card's own tag chips slide up on hover, rather than a second "A · B · C" line.

## 9. Navigation rules (summary)
- Internal link → `TransitionLink` → Curtain. External links (`target="_blank"`, `mailto:`, resume) → plain `<a>` with `RollText`.
- Same-page link → the Curtain already scrolls to the top instead of transitioning. Keep that.
- Desktop: glass pill + "Let's talk". Below `md`: menu button + full-screen menu (`Menu.tsx`). There's no bottom tab bar.
- In-page jumps and "Back to top" → `scrollToY`.
- Each new page starts at the top (`SmoothScroll` handles this). Hero text uses `SplitText`, which waits 0.5s for the curtain to clear.

## 10. Accessibility and performance — every change must pass
- **Reduced motion:** no circle reveals (use fades), no parallax, no letter or word rising (show the text directly), no magnetic pull. `Curtain` already skips itself — keep it that way.
- **Touch:** no hover-only content. Anything revealed on hover must be visible or reachable by tap on phones.
- **Keyboard:** each hover effect has a `:focus-visible` / `group-focus-within` match. Gold focus ring (global `:focus-visible`).
- Animate only `transform`, `opacity` and `clip-path`. Use `will-change` only on elements that animate on scroll (as in `ProjectStack`).
- No `blur-*` on decorative glows: a soft `radial-gradient(closest-side, …, transparent)` with a middle stop looks the same and costs nothing. A blurred glow is redrawn by the graphics chip on every frame while the page scrolls (the footer's alone cost about 4 fps on desktop). Keep blur only where it shapes real content (a photo's blurred backdrop, Mira's orb).
- Nothing heavy in a `scroll` listener (no `elementFromPoint`, `getBoundingClientRect` or redraws): wait for the scrolling to pause, as `Cursor` and `Dotted` do.
- Images through `next/image` with real `sizes`. Gallery tiles are lazy.
- **Video:** only through `VideoBackdrop`; muted, `playsInline`, `preload="none"`, poster always set, at most 2 playing, paused off screen and in hidden tabs, poster only for reduced motion and Save-Data. A reel is never the only place information appears (it's `aria-hidden`; the text says what it shows).
- After each change, run `npx tsc --noEmit -p .` and `npx eslint src scripts`, and `npm test` if you touched `src/lib/machine.ts`.

## 11. Don't
- Don't change colours, fonts, surfaces or the overall layout.
- Don't write new versions of the cursor, links, reveal, roll text, magnetic or scroll helpers — extend the existing ones.
- Don't use booleans for multi-step UI (menu, transitions). Use `createMachine` / `useMachine`.
- Don't use `window.addEventListener("scroll")` for animation. Use Motion `useScroll`.
- Don't copy any reference site's text, names, photos, projects or code.
- Don't put a bare `<video>` in a page, autoplay with sound, or burn text into reels.
- Don't fake numbers in copy. Every number shown must be true.
