# MAHIN Portfolio — Setup & Deployment Guide

## 1. Architecture Overview
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Framer Motion (`motion/react`), Lucide React
- **Backend**: Express (`server.ts`) serving Vite in dev / static `dist/` in production, `/api/inquiries` validation + rate limiting + SMTP email notifications, `/sitemap.xml`, and `/robots.txt`
- **Database & Auth**: Firebase Firestore (with hardened `firestore.rules`) & Firebase Authentication (Google Sign-In for `/admin`)

## 2. Environment Variables
Copy `.env.example` to `.env` or configure these variables in your hosting Secrets panel:
- `APP_URL`: Public canonical URL of your deployed site (for `sitemap.xml` and `robots.txt`)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`: Server-side SMTP email credentials for sending inquiry alerts
- `CONTACT_NOTIFY_EMAIL`: Destination email address for new inquiry alerts (defaults to `itzmahinbabu@gmail.com`)

> Never expose `SMTP_*` variables on the client. All email sending happens strictly inside `server.ts`.

## 3. Firebase Setup & Rules
1. Firebase configuration is stored in `firebase-applet-config.json`.
2. Security rules live in `firestore.rules`:
   - Public visitors can read `profile/main`, `settings/site`, and `published == true` documents in `projects` and `skills`.
   - Public visitors can submit new inquiries (`status == 'new'`), while reading, updating, or deleting inquiries is strictly restricted to verified admins.
   - Primary admin email (`itzmahinbabu@gmail.com`) and UIDs listed in `/admins/{uid}` have full admin access.
3. To add additional admins, sign in as the primary admin and add their Firebase UID in `/admins/{uid}` or Firebase Console.

## 4. Production Build & Hosting
```bash
npm install
npm run build
npm start
```
The Express server binds to `0.0.0.0:3000` (or `process.env.PORT`) and handles SPA routing for `/` and `/admin`.

## 5. Post-Deployment Verification Checklist
- [ ] Visit `/` and confirm hero centerpiece banner, showreel modal, and all portfolio sections load cleanly.
- [ ] Toggle `EN / বাংলা` in the navigation bar and verify instant bilingual switching across headings, buttons, form labels, and footer.
- [ ] Filter projects across all 6 category tabs (`All Projects`, `YouTube Videos`, `Reels & Shorts`, `Cinematic Videos`, `Motion Graphics`, `Commercial Videos`).
- [ ] Open `/admin` and sign in with `itzmahinbabu@gmail.com` via Google popup.
- [ ] Click **Seed Starter Content** in Overview if Firestore is empty, then customize your Hero Banner URL, Profile Photo, Showreel URL, WhatsApp number, and real video projects.
- [ ] Submit a test inquiry from the Contact form and verify it appears under `/admin` -> **Inquiries**.
