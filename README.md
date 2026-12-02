# Raah — Skill Gap & Free Course Recommender

**Raah** is a lightweight, bilingual (English / हिंदी) career diagnostic and free learning roadmap generator built for students in under-resourced schools and community centers in India.

## Project Structure

```
/client
  /components      # Editorial UI views (Landing, PreSurvey, Wizard, Roadmap, Catalog, Admin)
  App.tsx          # Main React flow & language state
  i18n.ts          # English & Hindi Class-8-level copy
  index.css        # Warm print-zine styling & print/PDF styles
  types.ts         # Shared frontend TypeScript types
/server
  auth.ts          # Admin scrypt/HMAC Bearer authentication
  coursesData.ts   # 36 curated free courses across 4 tracks & 3 levels
  db.ts            # SQLite schema & connection (./data/raah.db)
  recommender.ts   # Hybrid rule-based + Gemini API roadmap engine with fallback
  routes.ts        # Express REST API routes
  seed.ts          # Auto-seeding & standalone CLI seed script
  types.ts         # Shared backend TypeScript types
server.ts          # Express + Vite dev/prod entry point (port 3000)
```

## Setup Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` (or configure secrets in your hosting panel):
   - `GEMINI_API_KEY`: Your Gemini API key for personalized roadmap copy. (If missing or offline, Raah automatically uses its rule-based roadmap fallback so students never get stuck.)
   - `ADMIN_PASSWORD`: Password for the `/admin` dashboard. (If left unset, visiting **Admin** lets you set a password on first run.)

3. **Seed the curated free courses database**
   The server automatically seeds 36 free courses on first startup, or you can run the seed script directly:
   ```bash
   npm run seed
   ```
   > **Link verification note:** External free course URLs and certificate policies change over time. Use the Admin Course Manager (`last_verified` column) to re-check links every 90 days.

4. **Run locally**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

5. **Production build & start**
   ```bash
   npm run build
   npm start
   ```

## Running a Student Pilot Test

Raah is designed for 10–30 student cohorts at a school computer lab or community center:

1. **Before starting**: Open the **Admin** view once and set your coordinator password (or verify `ADMIN_PASSWORD` is configured).
2. **Pre-session briefing (2 min)**: Explain to students that Raah asks for *no* phone number, email, or last name, and every recommended course is 100% free. Encourage them to switch to **हिंदी** if they prefer Hindi.
3. **Guided run (10 min)**:
   - Each student answers the 3 quick **Pre-Awareness** questions (`1–5` scale), optionally enters their first name, and completes the 5-step diagnostic wizard.
   - Ask students to tap **Save as PDF** (to print or save offline) or **Share on WhatsApp** to keep their 4-to-8-week plan.
4. **Post-session feedback (2 min)**: Have students complete the **Post-Awareness** survey and helpfulness rating at the bottom of their roadmap.
5. **Measure impact**: Open **Admin** to view completion rates, **Pre vs. Post Awareness** score gains (overall and per track), and export feedback comments to CSV.
