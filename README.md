# Yuktaa Sri Addanki: portfolio

Personal site built for recruiters: a role-fit picker, interactive architecture diagrams for each project (pick a technology and a packet traces where it runs), a 3D skills mind map, and a contact form.

**Stack:** Next.js 16 (App Router, static generation) · TypeScript · Tailwind CSS 4 · Motion · Web Audio API · Upstash Redis · FormSubmit · Vercel · GitHub Actions + Playwright

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run build && npm run test:e2e
npm run build:preview  # static export to ./out (no API routes)
```

## Edit content

Everything on the page comes from `content/`:

| File | What it holds |
| --- | --- |
| `profile.ts` | Name, intro, photo, links (GitHub, LinkedIn, email, resume) |
| `roles.ts` | "Hiring for a role?" quick facts and role-by-role picks |
| `experience.ts` | Companies, roles, bullets, photos |
| `projects.ts` | Projects, trophies and their diagrams (nodes, edges, techs) |
| `research.ts` | Thesis (with results chart) and chest X-ray project |
| `community.ts` | Hackathons and open-source contributions |
| `skills.ts` | Skill groups for the mind map; "Used in" is computed from project techs |

**Diagram coordinates:** the canvas is 680 × 360 and each box is 124 × 48, so keep box centres between x = 70 and x = 610. A tech's `path` is the list of box ids a packet moves through; one id makes that box pulse.

**Files in `public/`:** `images/yuktaa.jpg` (portrait) and `Yuktaa_Sri_Addanki_Resume.pdf` (resume download). Replace either file to update it.

**Demo videos:** add `video: "/videos/airlock.mp4"` to a project and a "Watch it run" tab appears. Add `demo: "https://..."` for a live link, or `linkedinPost: "https://..."` for a LinkedIn write-up.

## Deploy

### Vercel (recommended)

1. Import this repo at vercel.com/new. No build settings needed.
2. Optional: add the Upstash Redis integration (free tier) for the visit counter. It sets `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`; redeploy afterwards.

### GitHub Pages

`.github/workflows/deploy.yml` builds a static copy and publishes it to https://yuktaablitz.github.io on every push to `main`. Turn it on once under **Settings → Pages → Source → GitHub Actions**. The visit counter is hidden there, since Pages serves static files only.

## Contact form

The form posts from the browser to [FormSubmit](https://formsubmit.co) at the email in `content/profile.ts`. It is free and needs no keys. The **first** message sends a one-time "Activate form" email to that address; click it once and every later message arrives normally.

## Music

The "Play music" button generates a soft lo-fi loop in the browser with the Web Audio API (`components/MusicPlayer.tsx`): no audio files, nothing licensed, and it only plays when a visitor turns it on.
