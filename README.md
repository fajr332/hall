# Hall (حلّ)

An Arabic, right-to-left platform that shows real-life problems from many fields, so innovators, students and hackathon participants can find inspiration for their next project.

**Live demo:** https://hall-delta.vercel.app

> Hall is at an early stage. It starts with a few clearly labeled sample problems and is waiting for real ones from the community.

## Why

Starting a project or joining a hackathon usually begins with one hard question: which problem is actually worth solving? Hall puts real problems in one place, and lets people who have a problem share it so someone can think of a solution.

## Features

- Browse, search and filter problems by category, sorted by newest or most shared
- "I face this problem too" reactions (with undo) and a "this inspired me" reaction
- A personal list of saved problems, stored on the visitor's device
- Share a problem without an account, with an optional private contact method (phone, email or X)
- Offer a solution to a problem's owner; the request goes to the admin only, who connects the two sides
- Reporting and suggestions forms
- Fully Arabic, right-to-left interface with a retro-computer window design, responsive on mobile

## Tech stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS plus custom CSS
- **Forms and validation:** React Hook Form, Zod
- **Database:** Supabase (PostgreSQL)
- **Hosting:** Vercel

## Privacy and security

- Contact details live in a separate table and are never returned to visitors
- Row Level Security is enabled on all tables with no public policies; every read and write goes through server code
- Rate limiting per action, using a salted SHA-256 hash of the visitor's IP (the raw IP is not stored)
- Hidden honeypot field, minimum form fill time, same-origin check and request size limits
- Links, emails and phone numbers are blocked in public text
- A problem is hidden automatically after repeated reports

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the values:

   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY`
   - `RATE_LIMIT_SALT`
   - `CRON_SECRET` (only needed for the keep-alive job on Vercel)

3. Create a Supabase project and apply the schema in `supabase/schema.sql`.

4. Run the development server:

   ```bash
   npm run dev
   ```

Useful checks:

```bash
npm run typecheck
npm run lint
```

Never commit `.env.local` or share the Supabase secret key.

## Roadmap

- Admin dashboard with private login
- Meaningful scroll animations
- Better Arabic search (normalizing letter variants)
- Visitor analytics

## Author

Built by Fajr.