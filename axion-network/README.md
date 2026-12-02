# Axion Referral & Architecture Network

Astro (SSR) + Tailwind CSS v4 + TypeScript + libSQL (Turso). Real accounts, server-side sessions, invite-only.

## Deploy on Vercel
Vercel functions have no persistent disk, so the database lives in Turso (SQLite-compatible, free tier available).

1. Create the database:
       turso db create axion
       turso db show axion --url          # TURSO_DATABASE_URL
       turso db tokens create axion       # TURSO_AUTH_TOKEN
   Pick a Turso region close to your Vercel function region.
2. Push this folder to a Git repo and import it in Vercel (framework preset: Astro).
3. Add environment variables in the Vercel project:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `SETUP_TOKEN` (any long random string)
4. Deploy, open `/setup`, enter the setup token and create the administrator. Then add facilities and invite users at `/app/admin`.

Tables are created automatically on the first request.

## Run locally
    npm install
    npm run dev        # uses ./data/axion.db, no setup token needed

## Other hosts
Any Node 20+ host: `npm run build && npm start`, or `docker build -t axion . && docker run -p 4321:4321 -v axion-data:/data axion`.
