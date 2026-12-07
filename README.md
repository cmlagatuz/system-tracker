# Systems Tracker · Starapple Apps LLC

React (Vite) + Firebase Realtime Database + Firebase Auth. Hosted on Vercel.

## Structure
```
system-tracker/
├─ index.html
├─ package.json
├─ vite.config.js
├─ vercel.json              SPA rewrite + headers
├─ database.rules.json      paste into Firebase Realtime Database → Rules
├─ .env.example             copy to .env
└─ src/
   ├─ main.jsx              entry
   ├─ App.jsx               routes + auth gate
   ├─ config.js             company name + Firebase env config
   ├─ firebase.js           Firebase init
   ├─ schema.js             ALL form fields live here (edit to add fields)
   ├─ utils.js
   ├─ hooks/                useAuth, useSystems
   ├─ components/           Header, Brand, Login, Field, SystemCard, Badges, Toast
   ├─ pages/                Dashboard, SystemDetail, SystemForm
   └─ styles/               base.css, layout.css, components.css
```

## Setup
1. Firebase Console → create/reuse a project → add a **Web app**.
2. Build → **Realtime Database** → Create database.
3. Build → **Authentication** → enable **Email/Password** → add yourself under Users.
4. Copy your user's **UID**, replace both `PASTE_YOUR_USER_UID` in `database.rules.json`, then paste it into Realtime Database → Rules → Publish.
5. Local: `cp .env.example .env`, fill the values, then `npm install && npm run dev`.
6. Vercel: push to GitHub → Import project (Vite is auto-detected) → add the same 5 `VITE_FIREBASE_*` variables under Settings → Environment Variables → Deploy.
7. Firebase → Authentication → Settings → Authorized domains: add your Vercel domain.

## Notes
- Data lives at `/systems/{id}`. **Backup** in the header downloads everything as JSON.
- Never type passwords or env var values into the form. Store only where credentials are kept and variable names.
