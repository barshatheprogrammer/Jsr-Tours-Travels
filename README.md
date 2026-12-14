# JSR Tours and Travels — Official Web Platform

**Tagline:** *Your Journey, Our Responsibility.*  
**Location:** Panagarh, Darjeeling More, Paschim Bardhaman – 713148, West Bengal, India  
**Call / WhatsApp:** +91 7679829350  
**Email:** jsrbrother4@gmail.com  
**Intended Production Domain:** `https://jsrtoursandtravels.com`

---

## Key Features Implemented
- **Multilingual UI (`EN` / `বাংলা` / `हिन्दी`)**, Dark & Light themes, Currency switcher (`INR`, `USD`, `EUR`, `GBP`, `AED`, `THB`, `SGD`, `BTN`, `NPR`).
- **Cinematic Hero & Quick Travel Enquiry Form**: Indian (`+91`) and international phone validation, past-date prevention, honeypot anti-spam, server persistence, and pre-filled WhatsApp click-to-chat integration (`https://wa.me/917679829350?text=...`).
- **15 Popular Destinations** with dedicated SEO pages (`/destinations/[slug]`) and live OpenWeatherMap integration when configured.
- **6 Featured Tour Packages + Full Filterable Explorer (`/packages`)**: Interactive day-by-day timelines (`/packages/[slug]`), side-by-side comparison up to 3 packages (`/compare`), wishlist (`/wishlist`), and client-side **Branded PDF Brochure + WhatsApp QR Code** download.
- **Car Rental & Transportation (`/car-rental`)**: 6 vehicle categories (Hatchback, Sedan, SUV, Luxury Cars, Tempo Traveller, Tourist Bus) + full transportation enquiry form.
- **AI-Powered JSR Travel Assistant (`/trip-planner`)**: Generates suggested day-by-day itineraries (using OpenAI when configured or structured destination templates) with save, download, WhatsApp share, and quote request.
- **Multi-Step Booking & Enquiry Portal (`/book-now`)**: 4-step workflow distinguishing Enquiry vs Provisional Reservation vs Confirmed Booking, server-side coupon validation, downloadable Enquiry Summary PDF, and Razorpay verification endpoint (disabled until business KYC & keys are configured).
- **Customer Support**: Floating WhatsApp & Click-to-Call buttons, 24/7 Automated FAQ Chatbot with WhatsApp/Callback handoff, Callback Request modal, and Mobile Sticky Bottom Action Bar.
- **Admin Dashboard (`/admin`)**: Secure scrypt-hashed login & first-run Super Admin setup, RBAC, Enquiries & Bookings status management, CSV export, Coupons, Reviews moderation, Blog, Gallery, Chatbot KB, Settings, Notifications, and Audit Logs.

## Project Structure

- `client/` — Next.js 15 Frontend App (`http://localhost:3000`, proxies `/api/*` to the backend server)
- `server/` — Express + TypeScript Backend API Server (`http://localhost:5000`, includes local `.data/jsr-db.json` store and `supabase/schema.sql`)
- `docs/` — Deployment & setup documentation

## Quick Local Setup

```bash
# Install dependencies (server & client)
npm run install:all

# Start both backend server (port 5000) and frontend client (port 3000)
npm run dev
```

Or run them individually:

```bash
npm run dev:server   # Starts Express API on http://localhost:5000
npm run dev:client   # Starts Next.js frontend on http://localhost:3000
```

Open `http://localhost:3000`. Visit `http://localhost:3000/admin` to initialize your Super Admin account (or set `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` in `server/.env.local`).

See [`docs/DEPLOYMENT_AND_SETUP.md`](./docs/DEPLOYMENT_AND_SETUP.md) for production Supabase migration, API setup, domain & SSL configuration, and the functional testing checklist.
