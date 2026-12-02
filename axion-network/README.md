# Axion Referral & Architecture Network

Astro (SSR) + Tailwind CSS v4 + TypeScript + SQLite. Real accounts, server-side sessions, invite-only.

## Run
    npm install
    npm run dev            # http://localhost:4321
    npm run build && npm start

On first launch the app redirects to `/setup` to create the administrator. The admin then creates facilities and accounts at `/app/admin`.

## Deploy anywhere
- Any Node 20+ host: `npm run build && npm start`. Keep `DATABASE_PATH` on persistent storage and back it up.
- Docker: `docker build -t axion . && docker run -p 4321:4321 -v axion-data:/data axion`
- Serve over HTTPS. Only set `INSECURE_COOKIES=1` for plain-http testing.
