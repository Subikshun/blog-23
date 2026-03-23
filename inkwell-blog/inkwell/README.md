# ✦ Inkwell Blog

A beautiful, full-featured blog platform built with **Next.js 14** and **Supabase**.

## Features

- ✍️ Write stories with rich content
- 📷 Upload images and short videos
- ❤️ Like and comment on posts
- 🔍 Search and filter by tags
- 👤 User profiles with edit support
- 🔐 Authentication (sign up / sign in)
- 🚀 Deploy free on Netlify

---

## Quick Start

### 1. Clone & Install

```bash
cd inkwell
npm install
```

### 2. Set up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project (save your database password!)
3. Go to **SQL Editor** and paste the entire contents of `supabase/schema.sql` — click **Run**
4. Go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon/public key**

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Netlify (Free)

### Option A: Deploy via Netlify UI (Recommended)

1. Push your project to **GitHub**
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**
3. Connect your GitHub repo
4. Build settings are auto-detected from `netlify.toml`
5. Add environment variables in **Site settings → Environment variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Click **Deploy**

### Option B: Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify init
netlify env:set NEXT_PUBLIC_SUPABASE_URL your_url
netlify env:set NEXT_PUBLIC_SUPABASE_ANON_KEY your_key
netlify deploy --prod
```

---

## Project Structure

```
inkwell/
├── app/
│   ├── page.jsx              # Home feed with search & filters
│   ├── layout.jsx            # Root layout with Navbar
│   ├── globals.css           # All styles (editorial design system)
│   ├── auth/page.jsx         # Login & signup
│   ├── write/page.jsx        # Create new post
│   ├── post/[id]/page.jsx    # Post detail + likes + comments
│   └── profile/[id]/page.jsx # User profile
├── components/
│   ├── Navbar.jsx            # Sticky navigation
│   └── PostCard.jsx          # Post card for feed
├── lib/
│   └── supabase.js           # Supabase client
├── supabase/
│   └── schema.sql            # DB tables, RLS, triggers, storage
├── netlify.toml              # Netlify config
└── .env.example              # Environment variable template
```

---

## Supabase Storage Setup

The schema.sql creates the `media` storage bucket automatically. If you see storage errors:

1. Go to Supabase → **Storage**
2. Create a bucket named `media` and set it to **Public**
3. Add these policies under **Storage → Policies**:
   - SELECT: `true` (public read)
   - INSERT: `auth.role() = 'authenticated'`

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| Next.js 14 | React framework with App Router |
| Supabase | Auth, PostgreSQL DB, File Storage |
| Netlify | Free hosting |
| CSS Variables | Custom editorial design system |

---

## Adding More Features Later

- **Avatar upload** — use Supabase Storage with a `avatars` bucket
- **Follow system** — add a `follows` table
- **Rich text editor** — integrate Tiptap or Quill
- **Notifications** — use Supabase Realtime
- **Dark mode** — toggle CSS variables
