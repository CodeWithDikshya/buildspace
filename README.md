# BuildSpace

A learning platform where you take short coding courses, then use them in real projects. You earn XP, keep a daily streak and get a certificate when you finish a course.

Built with Next.js 16 (App Router), React 19, TypeScript, PostgreSQL, Drizzle ORM, Clerk, TanStack Query, Tailwind CSS 4 and Base UI.

## Features

- **Courses:** free preview of the first lesson, enrollment, progress and a lesson reader for text and YouTube videos
- **Projects:** six briefs with requirements. Submit a GitHub repo and see what other learners built
- **Certificates:** one per finished course, with a public link and a print view
- **Motivation:** XP, levels, daily streaks, ten achievements and a leaderboard
- **Works on phones:** full navigation, keyboard-friendly dialogs and reduced-motion support

## Run it

You need Node.js 22 or newer, a PostgreSQL database (such as [Neon](https://neon.tech)) and a [Clerk](https://clerk.com) app.

```bash
npm install
cp .env.example .env    # then fill in your keys
npm run db:push         # create or update the tables
npm run db:seed         # add the three starter courses
npm run dev             # http://localhost:3000
```

On Windows Command Prompt, use `copy` instead of `cp`.

To turn a YouTube channel's playlists into courses, set the two `YOUTUBE_` values and run `npm run fetch:youtube`. Only import channels you have permission to use.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Unit tests for levels, streaks, ranks, submissions, the GitHub check and content |
| `npm run lint` / `npm run typecheck` | Code checks, also run by GitHub Actions |
| `npm run db:push` | Apply the schema to the database |
| `npm run db:seed` | Add the starter courses. Safe to run again |
| `npm run db:studio` | Browse the database |

## Where things live

```
app/(dashboard)/     signed-in pages
app/api/             API routes, all wrapped by withUser() in lib/api.ts
app/certificates/    public certificate page
components/schema/   database tables
content/             courses, project briefs and landing page text
lib/gamification.ts  XP, streaks, achievements and course completion
lib/levels.ts        the same rules as plain functions, without the database
proxy.ts             sends signed-out visitors to sign in
```

## Decisions worth knowing

- **XP can't be collected twice.** Unique indexes on progress, certificates and submissions decide who gets paid. Points are added only by the request whose insert succeeds, so double-clicks and re-enrolling pay nothing.
- **Finishing a course is one transaction.** Completion, certificate and bonus all happen, or none do.
- **Locked lessons stay on the server.** Their text and video links aren't sent until you enroll.
- **Lesson text is never rendered as HTML**, so imported descriptions can't inject scripts.

## Deploy to Vercel

1. Push the repo to GitHub and import it on [vercel.com](https://vercel.com).
2. Add the variables from `.env.example`.
3. Run `npm run db:push` and `npm run db:seed` once against the production database.

## Known limits

- Days change at midnight UTC, which is 5:45 am in Nepal.
- A submission is checked for a public GitHub repo, but nobody reviews the code.
- The UI is light mode only.
