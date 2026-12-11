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

### Deploying to GitHub Pages
> **Important:** GitHub Pages cannot run unbuilt `.tsx` source files directly from the root branch. Use the included GitHub Actions workflow instead:
1. Push your repository to GitHub (`main` or `master` branch).
2. Open your repository **Settings -> Pages**.
3. Under **Build and deployment -> Source**, select **GitHub Actions**.
4. The workflow in `.github/workflows/deploy-pages.yml` will automatically build `dist/` with the correct repository base path and publish the site.
5. For `/admin` Google Sign-In on your `.github.io` URL, add your domain (e.g. `<username>.github.io`) in **Firebase Console -> Authentication -> Settings -> Authorized domains**.

### Deploying to Vercel (via GitHub)
1. Import your GitHub repository in Vercel (`vercel.json` is preconfigured for Vite + SPA routing).
2. Add your deployed `.vercel.app` domain to **Firebase Console -> Authentication -> Settings -> Authorized domains** for `/admin` Google Sign-In.

## 5. Post-Deployment Verification Checklist
- [ ] Visit `/` and confirm hero centerpiece banner, inline Latest Project video, and all portfolio sections load cleanly.
- [ ] Toggle `EN / বাংলা` in the navigation bar and verify instant bilingual switching across headings, buttons, form labels, and footer.
- [ ] Open `/admin` and sign in with `itzmahinbabu@gmail.com` via Google popup.
- [ ] Submit a test inquiry from the Contact form and verify it appears under `/admin` -> **Inquiries**.

