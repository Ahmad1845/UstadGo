# UstadGo — Next-Generation Consumer Home Services Facilitator (Web & PWA)

> **Live App:** [https://ustad-go.vercel.app/](https://ustad-go.vercel.app/) · **GitHub:** [https://github.com/Ahmad1845/UstadGo](https://github.com/Ahmad1845/UstadGo)

UstadGo transforms informal neighborhood home repairs across Pakistani cities (Islamabad & Lahore sectors such as **G-13, F-10, F-7, DHA, Johar Town, Gulberg, Wapda Town**) into a transparent, friction-free consumer experience. Anyone can describe or show a household problem in **Roman Urdu, Urdu, or English**, receive an instant fair-price breakdown with minimum-wage protection, compare live technician (*Ustad*) bids, track their technician on an interactive street-level route map, chat or call directly, and hold payment safely in escrow until the job is verified complete.

### Hackathon Context & Alignment

| Field | Details |
|---|---|
| **Event** | **Problem to Product — Hackathon 2026** |
| **Organizer** | **Google Developer Groups on Campus (GDG on Campus) — COMSATS Lahore** |
| **Format & Window** | 100% Virtual · 48-Hour Build (`26 Nov, 8:00 AM – 28 Nov, 8:00 AM PKT, 2026`) |
| **Selected Theme** | **Theme 04: Business & Financial Inclusion** (Local commerce, fair-wage pricing estimators & protected micro-payments) |
| **Live Deployment** | [https://ustad-go.vercel.app/](https://ustad-go.vercel.app/) |
| **Core MVP Focus** | One complete, crash-free consumer journey (`Request → Fair Price → Live Bids → Live Tracking, Chat, Call & Escrow → 1-Tap Recovery`) with **zero login required** for judges |

---

## 1. Problem & Value Proposition

Finding a reliable neighborhood technician (*Ustad*) for urgent home repairs (AC cooling failure, water motor leaks, UPS/breaker trips, geyser faults) is broken on both sides:

- **For Households:** Zero pricing transparency leads to stressful haggling, emergency price gouging, technician no-shows, and no post-repair warranty.
- **For Local Technicians (Ustads):** Informal middlemen and predatory undercutting push skilled labor rates below sustainable minimums.

**UstadGo solves both** with AI-powered multimodal diagnosis, itemized labor-vs-parts pricing guardrails, live GPS route visibility, direct bilingual communication, escrow protection, and 1-tap standby replacement.

---

## 2. Complete Consumer Flow & Implemented Features

### 0. Animated Brand Splash (`SplashScreen`)
- Custom animated SVG brand mark ([`public/ustadgo-splash-animated.svg`](public/ustadgo-splash-animated.svg)) with squircle pop-in, `U` stroke draw-in, golden `#FFC83D` dot drop, and smooth fade-out into the Home screen (with tap-to-skip).

### 1. Bilingual Request & Voice Intake (`HOME`)
- **Bilingual Text Input:** Type naturally in Roman Urdu, Urdu, or English (e.g., *"AC Bilkul thanda nahi kar raha, G-13 mai urgent chahiye"*).
- **Real Voice Dictation (`Voice`):**
  - Captures real microphone audio via `MediaRecorder` alongside live `SpeechRecognition` interim captions.
  - Converts recorded audio client-side into 16-bit PCM `audio/wav` (`blobToWavBase64`) and sends it to `POST /api/voice-transcribe` (multi-model Gemini fallback: `gemini-3.6-flash` → `gemini-3.5-flash` → `gemini-4-hydrogen`) for accurate Urdu / Roman Urdu / English transcription, plus quick-test sample voice notes.
- **Themed Sector Selector & Live Smart Check:** Custom UstadGo-themed sector dropdown (`G-13`, `F-10`, `F-7`, `DHA`, `Johar Town`, `Gulberg`, `Wapda Town`) and a 3-step live progress indicator while rates and nearby Ustads are matched.

### 2. Deep Diagnosis & Fair-Wage Guardrails (`PRICING`)
- Dynamically classifies across **12 service categories** (including **PC & Electronics**, **Ceiling Fan / Pankha**, **AC Technician**, **Plumbing**, **Electrical / UPS**, **Geyser**, **Carpentry**, **Painting**, **Cleaning**, **Pest Control**, **Car Wash**, **Gardening**, **Security**) using word-boundary & Roman Urdu NLP + Gemini multimodal analysis.
- Displays detected service category, dynamic urgency badge (`High Urgency` / `Standard Urgency` / `Flexible`), complexity level, likely root cause, and a consumer-friendly diagnosis summary.
- **Itemized Cost Breakdown:** Splits the **AI Suggested Offer** dynamically into **Inspection & Skilled Ustad Labor** vs. **Est. Spare Parts / Materials** (or **Gas / Consumables** for AC & Geyser) inside the neighborhood Market Range.
- **Wage-Floor Protection:** Interactive **Custom Budget** input with a real-time acceptance probability bar (`0–100%`) and a red minimum-wage guardrail that blocks exploitative below-market offers (e.g., `Try Rs. 500` vs `Try Rs. 2,500`).

### 3. Top Recommendations & Live Bids (`BIDS`)
- Live `02:00` countdown timer with cascading verified Ustad cards matched dynamically to the detected service category, showing star rating, completed neighborhood jobs, distance (`km`), live ETA, and 1-tap **Book Now**.

### 4. Live Route Tracking, Direct Comms & Escrow (`CONFIRMED`)
- **Street-Following Live GPS Map:**
  - Self-contained vector neighborhood cartography featuring **Sector Park**, **Commercial Markaz**, residential building footprints, a central **Sector Chowk roundabout**, **Main Blvd**, and **Street 14**.
  - Continuous auto-moving Ustad marker following street waypoints with split **traveled** vs. **remaining** route paths, live turn-by-turn navigation pill, pulsing radar halo, floating ETA badge, **Pause/Resume Live**, and **Fast-Forward Arrival → / Replay Route ↺** controls.
  - Real-time **Service Timeline** (`Booking Confirmed` → `Provider Dispatched` → `En Route` → `Arrived` → `Job Complete`) and a **4-digit Safety Arrival PIN**.
- **Service-Aware Direct Quick Chat (`Quick Chat`):**
  - Bottom-sheet chat drawer with animated `"typing..."` indicator, unread message badge, and **dynamic quick-reply chips tailored to the booked service** (e.g., water valve for Plumbing, main breaker for Electrical, gas gauge for AC).
  - Proactive automated Roman Urdu status updates as the Ustad crosses route milestones (`20%`, `55%`, `95%`), plus contextual `POST /api/ustad-chat` replies powered by multi-model Gemini fallback and `buildSmartUstadReply()` intent matching.
- **Natural Lahori Urdu Voice Call (`Call <Ustad>`):**
  - In-app call overlay with realistic Web Audio ringback tone (`Ringing...` → `Connected`), live call timer, Mute/Speaker/Switch-to-Chat controls, and `POST /api/ustad-voice` native Gemini audio generation (with async `ur-PK` / `hi-IN` / South Asian voice fallback).
- **Protected Payment Escrow & 30-Day Digital Warranty:**
  - Itemized charges (`Base Service Charge`, `Emergency Priority Fee`, `Platform Fee`) held in **Escrow Protection** until the customer clicks **Confirm Job Complete & Release**, unlocking a **30-Day Digital Service Warranty Certificate** modal and 5-star rating.

### 5. 1-Tap Instant Standby Replacement (`RECOVERY`)
- If an Ustad is delayed or cancels, a single tap (`Delayed or Cancelled? Instant Replacement`) reassigns the next highest-rated nearby standby Ustad at the exact same locked price without restarting the flow.

### 6. Explore Services, Requests History & Profile (`SERVICES`, `REQUESTS`, `ACCOUNT`)
- **`SERVICES`:** Searchable 12-category neighborhood service directory with 1-tap booking.
- **`REQUESTS`:** Live booking history synced with `/api/bookings`.
- **`ACCOUNT`:** **Profile** screen featuring the `MA` avatar, **Total Bookings**, **GoPoints** (`450 GoPoints` with `#FFC83D` star matching the logo dot), interactive **Account Settings** drawers (**Personal Details**, **Payment Methods**, **Saved Addresses**, **Notifications**), and **Log Out**.

---

## 3. Tech Stack & Project Structure

- **Frontend & PWA:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, `vite-plugin-pwa` (Workbox Service Worker, offline indicator, installable manifest & icons).
- **Backend & AI:**
  - **Express + `@google/genai` (`backend/app.ts`):** Unified API router with multi-model Gemini fallback (`gemini-3.6-flash`, `gemini-3.5-flash`, `gemini-4-hydrogen`, `gemini-3.8-flash`) for multimodal diagnosis, PCM WAV voice transcription, service-aware bilingual chat, and Lahori Urdu voice synthesis.
  - **Local Full-Stack Server (`server.ts`):** Mounts Vite dev middleware (or `dist/` in production) and optionally spawns the local Python FastAPI engine (`backend/main.py` on port `8000`).
  - **Vercel Serverless Deployment (`api/index.ts` + `vercel.json`):** Exports the Express app cleanly as a Vercel Node.js Serverless Function with `/api/*` rewrites and SPA fallback.

```text
├── api/
│   └── index.ts                       # Vercel Serverless Function entrypoint
├── backend/
│   ├── app.ts                         # Express API + Gemini 4 Hydrogen handlers
│   ├── main.py                        # Optional local Python FastAPI microservice
│   └── requirements.txt               # Python backend dependencies
├── public/
│   ├── app-icon-1024.png              # High-res 1024x1024 app icon
│   ├── apple-touch-icon.png           # 180x180 iOS home screen icon
│   ├── favicon-32x32.png              # 32x32 browser tab favicon
│   ├── icon.svg                       # Vector UstadGo U-dot emblem
│   ├── pwa-192x192.png                # PWA manifest icon (192x192)
│   ├── pwa-512x512.png                # PWA manifest icon (512x512)
│   ├── pwa-maskable-512x512.png       # Maskable PWA icon (512x512)
│   ├── ustadgo-splash-animated.svg    # Animated splash screen SVG
│   ├── ustadgo-wordmark.png           # Primary horizontal lockup
│   ├── ustadgo-wordmark-sm.png        # Compact header wordmark
│   └── ustadgo-wordmark-dark.png      # Dark-mode wordmark
├── src/
│   ├── components/
│   │   ├── LahoreRadarMap.tsx         # Neighborhood radar visualization
│   │   ├── OfflineIndicator.tsx       # Network status banner
│   │   ├── PWAInstallButton.tsx       # Install-to-home-screen CTA
│   │   └── SplashScreen.tsx           # 3.0s animated splash wrapper
│   ├── constants/kaamlink.ts          # Theme & design tokens
│   ├── hooks/
│   │   ├── useOnlineStatus.ts         # Browser connectivity hook
│   │   └── usePWAInstall.ts           # BeforeInstallPrompt hook
│   ├── App.tsx                        # Complete consumer PWA screens & modals
│   ├── index.css                      # Tailwind CSS v4 & typography setup
│   ├── main.tsx                       # React root wrapped in SplashScreen
│   └── types.ts                       # Shared TypeScript interfaces
├── index.html                         # PWA meta tags & Google Fonts
├── server.ts                          # Local Express + Vite dev/prod server
├── vercel.json                        # Vercel build, function & rewrite config
└── vite.config.ts                     # Vite + VitePWA configuration
```

---

## 4. API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/orchestrate` | Multimodal diagnosis (text + photo) & itemized fair-wage pricing |
| `POST` | `/api/voice-transcribe` | Transcribes recorded PCM WAV / WebM voice notes via Gemini multi-model fallback |
| `POST` | `/api/ustad-chat` | Service-aware Roman Urdu / English replies from the assigned Ustad |
| `POST` | `/api/ustad-voice` | Generates natural Lahori Urdu audio greeting + Urdu/Roman captions |
| `POST` | `/api/book` | Creates booking, locks escrow, and generates 4-digit arrival PIN |
| `POST` | `/api/escrow/release` | Releases escrow funds and issues 30-day warranty expiration date |
| `POST` | `/api/recover` | Reassigns booking to standby Ustad at locked price |
| `POST` | `/api/service/complete` | Marks service complete and records customer star rating |
| `GET` | `/api/bookings` | Lists booking history |
| `GET` | `/api/providers` | Lists seeded verified Ustads across 12 categories |

---

## 5. Quick Start & Vercel Deployment

### Local Development
```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Configure environment variables
cp .env.example .env
# Add your GEMINI_API_KEY inside .env

# 3. Run TypeScript check & production build
npm run lint
npm run build

# 4. Start full-stack dev server (http://localhost:3000)
npm run dev
```

### Deploying to Vercel
1. Push this repository to GitHub (`git push -u origin main`).
2. Import the repository in **Vercel** — `vercel.json` automatically handles `npm install --legacy-peer-deps`, `vite build`, `/api/*` serverless routing via `api/index.ts`, and SPA fallback.
3. Add **`GEMINI_API_KEY`** under **Project Settings → Environment Variables** and deploy.

---

## 6. Judge Demo Walkthrough

1. **Animated Splash & Home (`HOME`):** Watch the animated UstadGo splash fade into Home. Type any issue in Roman Urdu/English (e.g., *"ceiling fan kharab hai"*) or tap **Voice** to record/test a voice note, then tap the blue **Send** button.
2. **Fair Price Estimate (`PRICING`):** Inspect the AI diagnosis, itemized Labor vs. Parts breakdown, and test the **Custom Budget** field (`Try Rs. 500` triggers the red wage-floor guardrail; `Try Rs. 2,500` shows the acceptance probability bar). Tap **Accept**.
3. **Live Bids (`BIDS`):** Watch the `02:00` timer and tap **Book Now** on a verified Ustad.
4. **Live Route, Chat, Call & Escrow (`CONFIRMED`):**
   - Watch the **street-following Live GPS Map** auto-advance from Markaz to Your Home (or click **Fast-Forward Arrival →**).
   - Tap **Quick Chat** to see proactive milestone updates and service-specific quick-reply chips, or tap **Call** for the Lahori Urdu voice call experience.
   - Click **Confirm Job Complete & Release** to release escrow and open the **30-Day Digital Warranty Certificate**.
   - Test **Delayed or Cancelled? Instant Replacement** for 1-tap standby recovery.
5. **Profile (`ACCOUNT`):** View **Total Bookings**, **GoPoints**, and edit settings in the interactive drawers.

---

## 7. Live vs. Simulated Today — & Future Scope

UstadGo is built as a fully interactive, end-to-end functional prototype where AI diagnosis, voice transcription, and bilingual chat run live via Gemini, while physical-world dispatch, banking, and telecom integrations are cleanly simulated for reliability during demos. Below is the exact roadmap to take every simulated module to production:

| Module | Current Prototype Implementation | Future Production Scope |
|---|---|---|
| **Database & Persistence** | In-memory arrays (`providersMemory`, `bookingsMemory` in `backend/app.ts`) seeded with 48 Ustads across 12 categories | Migrate to **PostgreSQL (Supabase / Neon)** with Prisma or Drizzle ORM for persistent bookings, chat transcripts, provider wallets, and audit logs |
| **Live GPS & Route Tracking** | Self-contained SVG neighborhood cartography with street-following polyline simulation and auto/pause/fast-forward controls | Integrate **Google Maps / Mapbox SDK** + **Ustad Companion Mobile App** streaming real GPS coordinates over **WebSockets / Ably** with live traffic ETAs |
| **Escrow & Digital Payments** | Simulated escrow state machine (`held` → `released`) with JazzCash / Easypaisa / NayaPay / Cash selection | Integrate official **JazzCash, Easypaisa, NayaPay & Raast** merchant escrow APIs with automated split payouts (Ustad share vs. platform fee) |
| **In-App Voice Calling** | Web Audio ringback + `gemini-4-hydrogen` / `ur-PK` Urdu speech synthesis simulation | Integrate **WebRTC / Agora / Twilio Programmable Voice** with masked phone numbers so neither customer nor Ustad exposes personal numbers |
| **Technician Onboarding & KYC** | Pre-seeded verified Ustad profiles (`verified_cnic: true`) | Build a **Provider Onboarding Portal** with **NADRA CNIC verification**, selfie liveness checks, trade skill assessments, and dynamic reliability scoring |
| **Arrival PIN & Job Proof** | Display-only 4-digit Safety PIN (`arrival_pin`) and instant release button | Enforce **two-way 4-digit PIN handshake** on arrival + mandatory **Before & After repair photo upload** before escrow funds unlock |
| **30-Day Warranty & Claims** | Digital warranty certificate modal with calculated 30-day expiry date | Add **1-Tap Warranty Claim** workflow in `REQUESTS` that auto-dispatches a priority re-inspection at Rs. 0 charged against a micro-insurance pool |
| **GoPoints & Subscriptions** | Dynamic GoPoints counter (`450+`) on the Profile screen | Launch **GoPoints redemption** (discount vouchers on future repairs) + **UstadGo GharCare** monthly home maintenance plans for families & housing societies |
