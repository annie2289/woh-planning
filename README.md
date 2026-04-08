# World of Hanifa — Planning HQ

A real-time team dashboard for tracking the World of Hanifa runway show. Built for Anifa, Yesmin, and Cailyn to collaborate on sample tracking, milestone progress, and show planning.

## What it does

- **Sample Tracker** — Track 33 looks through the full pipeline: Tech Pack → 1st Sample → 2nd Sample → Approved → Bulk → Shipped → Received
- **Image uploads** — Add photos of each look and every sample round
- **Cost tracking** — Fabric, manufacturing, and other costs per look
- **Comments** — Threaded discussion on each look (real-time)
- **Due dates** — Deadline tracking with overdue warnings
- **Flag system** — Flag looks that need attention
- **Phase milestones** — Stabilize → Build → Return progress tracking
- **Activity log** — See who changed what and when
- **PIN login** — Simple team authentication
- **Real-time sync** — Changes show up for everyone instantly

---

## Setup (15 minutes)

### Step 1: Create a Supabase project (free)

1. Go to [supabase.com](https://supabase.com) and sign up
2. Click **New Project**
3. Name it `woh-planning`
4. Set a database password (save this)
5. Choose a region close to you
6. Click **Create new project**

### Step 2: Set up the database

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New query**
3. Copy the entire contents of `supabase/schema.sql` and paste it in
4. Click **Run**
5. You should see "Success" — this creates all tables and seeds the data

### Step 3: Create a storage bucket for images

1. In Supabase dashboard, go to **Storage**
2. Click **New bucket**
3. Name it `look-images`
4. Check **Public bucket**
5. Click **Create bucket**
6. Click on the bucket → **Policies** → **New Policy**
7. Choose **For full customization**
8. Policy name: `Allow all`
9. Allowed operations: SELECT, INSERT, UPDATE, DELETE
10. Target roles: `anon`
11. Click **Review** → **Save policy**

### Step 4: Get your API keys

1. In Supabase dashboard, go to **Settings** → **API**
2. Copy **Project URL** (looks like `https://abc123.supabase.co`)
3. Copy **anon public** key (the long one)

### Step 5: Set up the app locally

```bash
# Clone or download this folder
cd woh-planning

# Create your environment file
cp .env.example .env

# Edit .env and paste in your Supabase URL and anon key
# VITE_SUPABASE_URL=https://your-project.supabase.co
# VITE_SUPABASE_ANON_KEY=your-anon-key

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open http://localhost:3000 — you should see the login screen.

### Step 6: Deploy (so the team can access it)

**Option A: Vercel (recommended, free)**

1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click **Import Project** → select your repo
4. Add environment variables:
   - `VITE_SUPABASE_URL` = your Supabase URL
   - `VITE_SUPABASE_ANON_KEY` = your anon key
5. Click **Deploy**
6. You'll get a URL like `woh-planning.vercel.app`
7. (Optional) Add a custom domain like `planning.hanifa.com`

**Option B: Netlify (also free)**

1. Push to GitHub
2. Go to [netlify.com](https://netlify.com) → **New site from Git**
3. Add the same environment variables
4. Deploy

---

## Default logins

| Name    | PIN  | Role   |
|---------|------|--------|
| Anifa   | 1111 | Admin  |
| Yesmin  | 2222 | Editor |
| Cailyn  | 3333 | Editor |

**Change these PINs immediately** after first login via Settings → Security.

---

## Tech stack

- **Frontend**: React + Vite
- **Backend**: Supabase (PostgreSQL + Realtime + Storage)
- **Hosting**: Vercel or Netlify
- **Cost**: Free tier covers everything for a 3-person team

---

## File structure

```
woh-planning/
├── index.html              # Entry HTML
├── package.json            # Dependencies
├── vite.config.js          # Build config
├── .env.example            # Environment template
├── supabase/
│   └── schema.sql          # Database schema + seed data
└── src/
    ├── main.jsx            # React entry
    ├── App.jsx             # App shell
    ├── lib/
    │   ├── supabase.js     # Supabase client
    │   ├── db.js           # All database queries
    │   └── tokens.js       # Design tokens & constants
    ├── components/
    │   ├── AuthContext.jsx  # Login state management
    │   ├── LoginPage.jsx   # PIN login screen
    │   └── UI.jsx          # Shared components
    └── pages/
        └── Dashboard.jsx   # Main dashboard (all tabs)
```
