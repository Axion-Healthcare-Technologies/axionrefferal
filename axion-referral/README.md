# Axion Referral
## Run locally
npm install && npm run dev   (without Turso settings it uses local.db)
## Connect Turso
turso db create axion-referral
turso db show axion-referral --url
turso db tokens create axion-referral
Put both values in .env (see .env.example) and in Vercel > Environment Variables. Tables are created on first run.
## Before real patient data
Verify facilities before approving accounts, rate-limit sign-in, add password reset and audit logs, and review privacy obligations.
