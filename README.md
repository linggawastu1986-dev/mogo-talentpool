# MOGO — Move On. Game On.

Independent talent marketplace built with Next.js and Supabase.

## Setup

1. Use Node.js 22 or newer.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Run `npm install` and `npm run dev`.

This repository is an initial application baseline. Authentication, profile management, portfolio, services, rates, admin review, and inquiry workflows must be tested before production release. Never commit credentials or service-role keys.

## Deployment

The Vercel project uses the MOGO Supabase project through `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` environment variables.
