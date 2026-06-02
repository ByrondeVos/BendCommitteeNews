# Central Oregon Transportation Meetings

A website that aggregates **transportation-related public meeting information for Central Oregon (Bend area)** — agendas, schedules, and recordings — so advocates and the public can find it all in one place. The primary end-user is the program manager at Bend Bikes (a bike-safety advocacy nonprofit), who currently tracks this by hand. The core value is **timely ingestion + notification**: the gap between when an agenda is published and when a meeting happens is often short.

## Stack

- **Astro (TypeScript), static-first.** Chosen for cheap/free hosting, durability, mobile speed, and built-in RSS for later.
- **Hosting target: Replit** (deploy from local Claude Code on Windows). Bend Bikes may host as a fallback.
- **Phase 2+ scraper: Python**, run as a Replit Scheduled Deployment (cron). It will emit structured data the site reads — kept **cleanly separate** from the site via a data contract. Don't try to collapse the Astro + Python split; it's intentional.

## Data model

Committee/body data lives as a content collection of hand-editable markdown files so non-devs can maintain it:

- Files: `src/content/committees/*.md`
- Schema: `src/content.config.ts`

Each file is frontmatter + a short body paragraph. Key fields:

| field | notes |
|---|---|
| `name`, `acronym` | display name |
| `jurisdiction` | enum: City of Bend / Deschutes County / Redmond / Regional / Nonprofit · Advocacy |
| `type` | Government body / Advisory committee / Advocacy organization |
| `cadence`, `time` | human-readable, e.g. "1st & 3rd Wednesdays", "6:00 PM" |
| `schedule` | **optional** machine-readable recurrence (`weekday`, `weeks: [1..5]`, `startTime`). Set only when the exact pattern is known — it's what lets the site compute real calendar dates. |
| `agendaAhead`, `recordings` | availability notes |
| `links` | array of `{ label, url }` |
| `active` | `false` hides a body from the main listing (e.g. defunct committees) |

`src/lib/meetings.ts` turns `schedule` data into concrete dated occurrences (nth-weekday-of-month math, calendar window helpers).

## Dev

- `npm run dev` — local server on port 4321
- `npm run build` — static build to `dist/`
- A preview config for screenshot verification lives at `.claude/launch.json` (port 4322).

## Phase plan

1. **Phase 1 (done):** curated directory + recurring-schedule view of all the bodies.
2. **Phase 2:** Python scraper ingests actual meeting instances, agendas, and recordings from the (clunky, unreliable) city/county sites and listservs → emits structured data the site renders. Add **RSS**.
3. **Phase 3:** AI summaries of meetings (Claude API) + **email digests**.

Notifications: **RSS first, email later.**

## Principles

- **Keep the site buildable and editable even if a scraper breaks** — gov sites are unreliable, so the static site must never hard-depend on live scraping.
- **Low-maintenance is a hard requirement.** This is a civic side-project; it can't depend on one person manually updating it.
- When building Phase 2, the scraper's only job is to emit structured data; the site only renders it.
