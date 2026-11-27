# D2R Farm Marker

A personal, mobile-first **Diablo II: Resurrected** farming session tracker, run timer, and drop log synced across devices with **Supabase** and deployed on **Vercel**.

## Features
- **Session-based Run Tracking**: Pick Character, Zone (with Terror Zone toggle), and Player Count (`P1`–`P8`), then tap **`+1 Run`** (or press `Space` on desktop) with timestamp-anchored timers.
- **Screen Wake Lock**: Keep your mobile screen awake while farming.
- **Built-in D2R Item Search**: Instant autocomplete for all 33 Runes, Sunder Charms, 120+ Uniques (with aliases like `Shako`, `Griffs`, `SoJ`), Sets, Keys/Essences, and Bases — plus quick-tap chips for High Runes (`Pul`–`Zod`).
- **Screenshot Attachments**: Client-side WebP compression uploaded to a private Supabase Storage bucket (`drop-screenshots`).
- **History, Drop Log & Analytics**: Review past sessions, filter drops, track High Rune counts, and compare average run times per zone.

## Setup

### 1. Create a Supabase Project
1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql) to create all tables, indexes, RLS policies, and the private `drop-screenshots` bucket.
3. In **Authentication → Providers → Email**, disable **Confirm email** (optional, for instant login) and in **Authentication → Settings**, disable **Allow new users to sign up** after creating your personal account.
4. Create your single user in **Authentication → Users → Add user**.

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Run Locally

```bash
npm install
npm run dev
```

### 4. Deploy to Vercel
Push this repository to GitHub, import it into Vercel, and add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables.
