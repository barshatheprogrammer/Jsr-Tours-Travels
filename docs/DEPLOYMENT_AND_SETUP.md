# JSR Tours and Travels — Deployment, Integration & Testing Guide

## 1. Database Migration (Supabase / PostgreSQL)
1. Create a Supabase project and open the **SQL Editor**.
2. Execute the complete schema in `supabase/schema.sql`. It creates all 20 relational tables (`users`, `administrators`, `destinations`, `tour_packages`, `package_itineraries`, `customers`, `enquiries`, `bookings`, `vehicles`, `reviews`, `coupons`, `payments`, `newsletter_subscribers`, `callback_requests`, `chat_sessions`, `blog_posts`, `gallery_images`, `notifications`, `website_settings`, `audit_logs`), indexes, and Row-Level Security (RLS) policies.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to your environment variables.
   - *Note:* In local development without Supabase credentials, the platform automatically uses `.data/jsr-db.json` so every form, CRUD action, and admin dashboard feature works immediately.

## 2. Environment Variables & Third-Party API Setup
Copy `.env.example` to `.env.local` (or configure in Vercel Project Settings -> Environment Variables):
- **Admin Security:** Set `ADMIN_SESSION_SECRET` (32+ random hex bytes), `ADMIN_BOOTSTRAP_EMAIL`, and `ADMIN_BOOTSTRAP_PASSWORD`.
- **Weather Widget (`OPENWEATHER_API_KEY`):** Enables live destination temperature & short-term forecast. When unset, the UI honestly states live weather is unconfigured instead of showing simulated temperatures.
- **Currency Converter (`EXCHANGE_RATE_API_KEY`):** Enables live indicative exchange rates for INR, USD, EUR, GBP, AED, THB, SGD, BTN, NPR.
- **Distance Calculator (`GOOGLE_MAPS_SERVER_API_KEY`):** Enables live Distance Matrix road distance & duration; otherwise generates verified Google Maps Directions links.
- **AI Planner & Chatbot (`OPENAI_API_KEY`):** Enhances JSR Travel Assistant and 24/7 FAQ bot; falls back cleanly to verified destination templates & KB entries when unset.
- **WhatsApp Business Cloud API (`WHATSAPP_BUSINESS_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCESS_TOKEN`):** Enables server-side automated template confirmations alongside client-side `wa.me/917679829350` click-to-chat.
- **EmailJS (`NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`, `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`):** Primary client-side enquiry notification channel (`service_x7jze4d`, `template_da1rlhi`) sending directly to `jsrbrother4@gmail.com`. Never place any EmailJS Private Key in `NEXT_PUBLIC_*` variables.
  - **Domain Restrictions:** In the EmailJS Dashboard -> Account -> Security / Allowed Domains, allow `https://jsrtoursandtravels.com`, `https://www.jsrtoursandtravels.com`, and `http://localhost:3000` (for local testing).
  - **CAPTCHA & Spam Protection:** Enable Cloudflare Turnstile (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`) or EmailJS reCAPTCHA v2/Turnstile in template settings. Built-in honeypot (`websiteTrap`), interaction timing check, duplicate-submission fingerprinting, and request throttling are active by default.
  - **Account Limits:** EmailJS Free tier allows 200 emails/month; upgrade in EmailJS Dashboard if monthly enquiry volume exceeds quota.
- **Email (`RESEND_API_KEY`) & SMS (`MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`):** Optional server-side channels; when EmailJS handles the submission, the server automatically skips Resend email dispatch to prevent duplicate emails.
- **Razorpay (`ENABLE_ONLINE_PAYMENTS=true`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`):** Enable **only after** business KYC verification and confirmed quotation workflow.
- **Analytics & Search Console:** Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `GOOGLE_SITE_VERIFICATION`.

## 3. Domain, SSL & Hosting Setup (Vercel)
*(Do not assume `jsrtoursandtravels.com` is registered or owned until verified at your domain registrar.)*
1. Deploy the repository to Vercel (`vercel --prod` or Git integration).
2. In Vercel -> **Domains**, add `jsrtoursandtravels.com` and `www.jsrtoursandtravels.com`.
3. Update DNS records at your registrar (`A` record `@ -> 76.76.21.21` and `CNAME www -> cname.vercel-dns.com`).
4. Vercel automatically provisions Let's Encrypt SSL certificates. `next.config.ts` enforces HSTS and permanent `www` -> non-`www` redirection to `https://jsrtoursandtravels.com`.

## 4. Backup, Recovery & Maintenance
- Enable **Daily Automated Backups** / Point-in-Time Recovery (PITR) on Supabase.
- Regularly export Enquiries and Bookings CSV backups from `/admin`.
- Review Admin Audit Logs (`/admin` -> Audit Logs) monthly and rotate `ADMIN_SESSION_SECRET` / API keys periodically.

## 5. Functional Testing Checklist
- [ ] Homepage renders all 20+ sections in order on mobile & desktop without layout overlap.
- [ ] Language selector switches copy cleanly between English, Bengali, and Hindi.
- [ ] Quick Enquiry rejects invalid phone numbers & past dates, saves to `/api/enquiries`, and opens WhatsApp pre-filled to `+91 7679829350`.
- [ ] All 15 destination pages (`/destinations/[slug]`) and 6+ package pages (`/packages/[slug]`) resolve with HTTP 200.
- [ ] Package Comparison (`/compare`) accepts up to 3 packages and highlights differences.
- [ ] PDF Brochure button generates and downloads a printable PDF containing a scannable WhatsApp QR code.
- [ ] Multi-step `/book-now` validates all steps, verifies coupons server-side, generates reference ID, and downloads Enquiry Summary PDF.
- [ ] `/admin` requires authentication, supports initial setup / login, updates enquiry & booking statuses, moderates reviews, and exports CSVs.
