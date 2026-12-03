# Los Compas De Hierro GDL

Community training and operations platform for **Los Compas De Hierro GDL** in Guadalajara, Jalisco, Mexico.

## Features

- **Bilingual Interface (`ES` / `EN`)** with full Spanish and English support.
- **Activity Log & Hover Calendar**: Scheduled community activities with a live countdown timer and a dynamic current-month hover calendar.
- **Training & Community Sections**:
  - **Bosque Colomos Training** (Sunday sessions 10:00 am – 1:00 pm, Box Training, MMA Fights, Recreative Activities, Coaches roster, and interactive Google Map).
  - **MMA & Box · Club Kukulkan** (Sundays 1:00 pm – 4:00 pm + weekday sessions, Greco-Roman wrestling, boxing, MMA, and self-defense with interactive Google Map).
  - **Staff & Social Labor** (Coordinators, certified coaches & mentors, community support team, and social labor activities).
- **Authorized Admin Editing**: Logged-in authorized editors can customize section imagery, text, coaches, activity logs, and map target locations.
- **Assistant & WhatsApp Drawer**: Integrated Gemini AI community assistant (`/api/chat`) combined with a one-tap WhatsApp message composer.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, `@vis.gl/react-google-maps`
- **Backend**: Node.js (v22+), Express, `@google/genai`

## Prerequisites

- **Node.js** `>= 22.0.0`
- **npm** (or `bun`)

## Environment Variables

Copy `.env.example` to `.env` and fill in your own keys (never commit `.env` to GitHub):

```bash
cp .env.example .env
```

Required variables in `.env`:

- `GEMINI_API_KEY`: Server-side API key for the `/api/chat` assistant endpoint.
- `VITE_GOOGLE_MAPS_API_KEY`: Google Maps Platform API key for interactive location maps.
- `APP_URL`: Optional public deployment URL.

## Local Development & Production Build

```bash
# Install dependencies
npm install

# Start development server (Express + Vite on port 3000)
npm run dev

# Run TypeScript type check
npm run lint

# Build production frontend bundle into dist/
npm run build

# Start production server
npm start
```

## Cloud Sync Across AI Studio & Vercel

- `firebase-applet-config.json` is included in the repository so public visitors on Vercel automatically load all published images, logos, slides, schedules, and map locations from Firebase Firestore.
- To publish uploaded images from AI Studio or Vercel to the shared cloud database, open the operator profile modal, click **Sign in with Google** as `luis.delarosacosio@gmail.com`, and click **Sync Local Images to Cloud** (any new uploads while signed in sync automatically).
- If you sign in with Google directly on your Vercel domain, add your `*.vercel.app` domain under **Firebase Console → Authentication → Settings → Authorized domains**.

## Uploading to GitHub

From the project root directory, run:

```bash
git init
git add .
git commit -m "Initial commit: Los Compas De Hierro GDL"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
git push -u origin main
```
