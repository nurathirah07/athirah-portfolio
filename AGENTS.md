<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## State machines

Anything with more than two states is an explicit state machine, not a set of booleans. A machine is a transition table (`createMachine` in `src/lib/machine.ts`, `useMachine` in components): for each state, the events it accepts. Events not in the table are ignored, so callers don't guard against double clicks or stale replies themselves. To change behaviour, change the table; never set a phase directly.

| Machine | Where | States | Visible in the DOM as |
|---|---|---|---|
| Mira's conversation | `src/lib/miraMachine.ts` | welcome, asking, sending, sent, drafted, failed | `data-phase`, `data-step`, `data-ready` on `section[aria-labelledby=assistant-title]` |
| Mira's questions | `steps`, `nextStep`, `previousStep`, `withAnswer`, `withoutAnswer` in `src/data/assistant.ts` | greeting … summary | `data-step` (same section) |
| Page transition | `src/components/Curtain.tsx` | idle, covering, revealing | `data-phase` on the curtain |
| Phone and tablet menu | `src/components/Menu.tsx` | closed, opening, open, closing | `data-phase` on `#site-menu` |
| Project reel | `src/components/VideoBackdrop.tsx` | idle, loading, paused, playing, failed (or `still`: poster only) | `data-state` on the reel |
| Screens strip | `src/lib/railMachine.ts` | drifting, focused, dragging | `data-mode` on the strip; `data-focused` on the screen in focus |
| Copy buttons | `src/lib/copyMachine.ts`, used through `useCopy` (footer email, Mira's "Copy the details") | idle, copying, copied, failed | `data-copy` on the button |
| Admin editor | `src/lib/admin/activityMachine.ts` | idle (with a notice or none), busy: saving, moving or deleting | `data-phase`, `data-task` on the editor |
| Home hero background | `Scene` in `src/components/SceneBackground.tsx` | paused, running, still | `data-state` on its wrapper |

In browser tests, wait on these attributes (for Mira: `data-phase="asking"` and `data-ready="true"`) instead of sleeping or reading CSS classes.
`npm test` covers the pure machines (`src/lib/mira.test.ts`, `src/lib/machines.test.ts`); add a test when you change a table.

When the reduced-motion setting changes **what is on the page** (a still image instead of a video, buttons that only exist with motion on), read it with `usePrefersStill` (`src/lib/usePrefersStill.ts`), not Motion's `useReducedMotion`. The server can't know the setting, so Motion's hook makes the first paint differ from the server's HTML and React redraws that part (React error #418). Motion's hook is still right for animation values and effects.

## Visitor log

The live site logs visits for Admin → Visitors (see DESIGN.md section 2). It needs Vercel's Upstash settings ending in `KV_REST_API_URL` and `KV_REST_API_TOKEN`, under any prefix (this project's are `STORAGE_KV_REST_API_URL` and `STORAGE_KV_REST_API_TOKEN`); copy them into `.env.local` for the admin. Without them nothing is recorded.

The admin signs in wherever `ADMIN_PASSWORD` is set (at least 8 characters locally, 12 on the live site; without one the live site has no admin). On the live site only Admin → Visitors exists: the project editor and its save, delete and reorder actions need `npm run dev` (`editorEnabled` in `src/lib/admin/auth.ts`), because they write files. Sign-in allows 10 tries per 15 minutes per connection (`src/lib/admin/limit.ts`), and signing in marks that browser as the owner's so it isn't logged. `next start` also reads `.env.local`, so test "no password" with a too-short `ADMIN_PASSWORD` instead.

`/api/visit` only records in production builds and never on `localhost`, so test the tracker through the machine's network address with `navigator.webdriver` hidden and a normal user agent.

## Checks

- `npm test`: Mira's machines, question order and written replies, that every line she says has a recording, the smaller machines, and the visitor log's wording and sums. No browser needed; run it after any change to `src/lib/mira*`, `src/lib/machine.ts` or `src/data/assistant.ts`.
- `npm run voice`: records new or changed lines from `src/data/assistant.ts` in Mira's voice, with ElevenLabs (`voice` in that file; needs `ELEVENLABS_API_KEY` in `.env.local`; MP3s in `public/audio/mira`). It also runs before `npm run dev`, and only spends credits on new or changed lines; changing `voice` re-records all of them. A line without a recording is spoken in a fallback voice, and `npm test` fails.
- `npx tsc --noEmit -p .` and `npx eslint src scripts` must both be clean.

## Commits

Changes are committed automatically (`scripts/auto-commit.mjs`): by a Claude Code Stop hook after each turn (`.claude/settings.json`, generic "Auto-save" message), and by the admin after each save, delete or reorder (project list and uploads only). To give a change a meaningful message, commit it yourself before the turn ends; the hook then finds nothing left to commit.
