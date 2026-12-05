# Fit Line

Fit Line is a desk for one person who already has resume bullets and a job post. Required phrases live on the post, one per line. Overlap is how many of those phrases appear in the active bullets, divided by the phrase count, times 100, rounded to the nearest whole number. A tailored draft reorders bullets so matching ones come first. It does not invent an employer.

This is not a hiring screen. It does not rank applicants for an employer.

The public journal, pricing, and testimonials are the marketing site. They are not resume bullets and they are not searched when a draft is tailored.

Website: https://imrandev.bd

## Features

- **Required phrases.** One phrase per line on the job post. Overlap is how many phrases appear in active bullets, divided by the count, times 100, rounded.
- **Tailored draft.** Reorders bullets so matching ones come first. It does not invent an employer.
- **What counts.** A phrase is a case-insensitive substring. It counts once even if two bullets contain it. Inactive bullets stay out.
- **FIT_LINE job.** Files the score sentence and the ordered draft after the queue runs.
- **Single-person desk.** Not a hiring screen. It does not rank applicants for an employer.
- **Office.** Roles, audit, CSV, settings, and 
pm run jobs like the other desks. Staff cannot edit roles or delete users.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma, SQLite, bcryptjs, and jose (httpOnly JWT). No paid APIs.

## Setup

```bash
cd apps/resume-tailoring-agent
npm install
npx prisma db push
npx prisma db seed
npm run check
npm run dev
```

Copy `.env.example` to `.env` if you are starting clean. `JWT_SECRET` must be at least 32 characters. The database file is `prisma/dev.db`.

Process the queue from the shell:

```bash
npm run jobs
```

Or use **Run due jobs** at `/admin/jobs`. Both paths run `TAILOR_DRAFT`.

## Sign-in

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@fitline.test | Admin12345! |
| Staff | staff@fitline.test | Staff12345! |
| User | user@fitline.test | User12345! |

The seeded user is Sable Quinn. Six bullets name Brass Anchor Press, Kiln & Co. Ceramics, and Eastline Transit. One post, Operations editor at Field & Brass Quarterly, asks for six phrases. Four are found: production schedule, vendor invoices, style guide, and print run. reader letters and accessibility notes are missing. The fraction is 4/6. `round(4 / 6 * 100)` is 67. A ready draft stores that score and puts matching bullets first (stored order 1, 2, 3, 4, 6, then 5). A pending `TAILOR_DRAFT` job recomputes the same draft when you run the queue. `tailorEnabled` starts on.

## How overlap is counted

A required phrase is found when the bullet text contains it, ignoring letter case. The phrase counts once even if several bullets contain it. Inactive bullets are left out. The note on the post is not searched.

`score = round(found / phraseCount * 100)`

If the post has no phrases, the score stays 0. The screen, the notice, the job result, and the CSV use that function.

`tailorEnabled` set to false refuses a new draft and fails `TAILOR_DRAFT` jobs. Drafts already stored stay readable.

The ordered body copies `employer` and `roleTitle` from stored bullets. The posting company is labeled and is not written as a numbered employer.

## Permissions

Permissions are rows on each role. Admins pass every check so the register cannot lock itself out, and their role row still stores the full set. Staff have every permission except `users.delete` and `roles.write`. The save action also rejects those two keys on the STAFF role, and only an admin account can delete a user or save a role. Users have `line.read.own` and `line.write.own`.

## Routes

Public: `/`, `/method`, `/phrases`, `/samples`, `/about`, `/pricing`, `/journal`, `/journal/[slug]`, `/faq`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`, `/forbidden`, `/server-error`.

Desk: `/desk`, `/bullets`, `/bullets/new`, `/bullets/[id]`, `/posts`, `/posts/new`, `/posts/[id]`, `/overlap`, `/tailor`, `/drafts`, `/drafts/[id]`, `/notifications`, `/profile`, `/account`.

Register: `/admin` plus bullets, posts, drafts, jobs, users, roles, notices, messages, audit, journal, content, media, and settings. Draft CSV: `/api/line/export`.

Runtime errors render through `error.tsx`. There is no `/500` route.

## Contact

Imran Ahmed  
me@imrandev.bd  
https://github.com/imranbru99

## Honest gaps

- Plans are published prices only. There is no card checkout, and the desk does not lock features by plan.
- The media register stores paths such as `/media/navy-mark.svg`. It does not accept a binary upload.
- Notices stay in the app. No email is sent.
- One SQLite file. A new person starts with an empty desk.
- Overlap does not call a language model. It counts phrase substrings. A short phrase can sit inside a longer word.
- The draft does not rewrite prose. It reorders stored bullets and does not add employers, dates, or metrics.
- Changing email updates the row and leaves the existing session cookie until the next sign-in.
- Staff can edit non-admin users. Staff cannot open role editing and cannot delete users.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
