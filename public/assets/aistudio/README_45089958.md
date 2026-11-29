# UstadGo — Home Services at Fair Prices (Web & Installable PWA)

**GDG on Campus COMSATS Lahore — Problem to Product Hackathon 2026**  
**Theme 04:** Business & Financial Inclusion

---

## 1. Problem & Validation
Finding a reliable neighborhood technician (*Ustad*) for urgent home repairs (AC cooling failure, water motor leaks, UPS/breaker trips, geyser faults) in cities like Lahore and Islamabad is broken for both households and workers:
- **For Households:** No transparent market pricing leads to stressful haggling, price gouging during emergencies, no-shows, and zero post-repair warranty.
- **For Local Technicians (Ustads):** Undercutting and informal middlemen push wages below sustainable minimums.

## 2. Solution — UstadGo
**UstadGo** is a fast, mobile-first Web & Progressive Web App (PWA) facilitator that makes booking a verified local Ustad effortless in natural **Roman Urdu, Urdu, or English**:
1. **Multimodal Problem Diagnosis (`HOME`):** Type in Roman Urdu/English, dictate a **Voice Note**, or attach a **Symptom Photo** (e.g., AC Error E4, leaking water motor seal, tripped MCB breaker).
2. **Fair Price Estimate & Wage Protection (`PRICING`):** View an instant diagnosis, neighborhood market range (`Rs. 2,025 – 4,050`), **AI Suggested Offer (`Rs. 3,050`)** with an itemized breakdown (**Inspection & Skilled Labor** vs. **Estimated Consumables / Parts**), and a live **Wage-Floor Guardrail** that blocks exploitative below-minimum bids.
3. **Top Recommendations & Live Bids (`BIDS`):** Compare verified nearby Ustads with live distance, ETA, and ratings during a real-time 02:00 bidding window.
4. **Interactive Live Route Map, Direct Ustad Chat/Call & Payment Escrow (`CONFIRMED`):**
   - **Interactive Live Route & ETA Map:** Track the Ustad's motorbike moving from the sector Markaz to your home pin with live distance, ETA countdown, and a 4-digit **Safety Arrival PIN**.
   - **Customer-to-Ustad Direct Quick Chat & Voice Call:** Coordinate gate access or tools with 1-tap Roman Urdu quick chips, live bilingual chat replies, and an in-app voice call overlay.
   - **Protected Payment Escrow & 30-Day Warranty:** Funds are held safely in escrow and only released when you confirm job completion, unlocking a **30-Day Digital Service Warranty Certificate**.
5. **1-Tap Instant Replacement (`RECOVERY`):** If a provider is delayed or cancels, instantly reassign the next highest-rated nearby Ustad at the exact same locked price.

---

## 3. Tech Stack & Architecture
- **Frontend & PWA:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, `vite-plugin-pwa` (Service Worker, offline indicator, installable Web App Manifest).
- **AI Backend (`backend/main.py` + `server.ts`):**
  - **Python FastAPI Microservice (`backend/main.py`):** Handles multimodal intent & symptom diagnosis, itemized parts/labor pricing calculation, and bilingual Roman Urdu Ustad chat generation on port `8000`.
  - **Express + `@google/genai` Full-Stack Server (`server.ts`):** Spawns and bridges with the Python FastAPI engine while integrating `gemini-4-hydrogen` multimodal analysis and serving the Vite application on port `3000`.

```
├── backend/
│   ├── main.py             # Python FastAPI AI Backend Engine (Port 8000)
│   └── requirements.txt    # FastAPI, Uvicorn, Pydantic, Google GenAI dependencies
├── public/                 # PWA icons & static assets
├── src/
│   ├── components/         # PWAInstallButton & OfflineIndicator
│   ├── hooks/              # usePWAInstall & useOnlineStatus hooks
│   ├── App.tsx             # Complete 5-step consumer flow + Live Map, Chat, Call & Escrow
│   ├── index.css           # Tailwind CSS v4 styling
│   └── main.tsx            # React root with Service Worker registration
├── server.ts               # Express + FastAPI bridge + Vite server (Port 3000)
└── vite.config.ts          # Vite + VitePWA configuration
```

---

## 4. Quick Start & Demo Walkthrough
```bash
# 1. Install dependencies
npm install

# 2. (Optional) Install Python FastAPI dependencies
pip install -r backend/requirements.txt

# 3. Start full-stack server (automatically launches FastAPI on :8000 and Web/PWA on :3000)
npm run dev
```

### Judge Demo Steps (No Login Required)
1. **Home Screen:** Tap **Voice** to test a Roman Urdu voice note or **Photo** to attach a diagnostic snapshot (e.g., *AC Error E4 / Ice on Coil*), then tap the blue **Send** button.
2. **Fair Price Estimate:** Review the instant diagnosis, itemized labor vs. parts breakdown, and test the **Custom Budget** box (`Try Rs. 500` triggers the red minimum-wage guardrail; `Try Rs. 2,500` shows the `82% acceptance probability` bar). Tap **Accept**.
3. **Top Recommendations:** Select **Book Now** on **Hamza AC Pros**.
4. **Booking Confirmed:**
   - Watch the **Interactive Live Route Map** and click **Advance Live Stage →** to test the Ustad moving from *Markaz* to *Your Home*.
   - Tap **Quick Chat** to send 1-tap Roman Urdu messages and receive live replies from the Ustad, or tap **Call Hamza** to test the voice call overlay.
   - Tap **Confirm Job Complete & Release Rs. 1,760** inside the **Payment Summary** card to release escrow and view the **30-Day Digital Warranty Certificate**.
   - Tap **Provider Delayed or Cancelled? Get Instant Replacement** to test 1-tap zero-cost provider recovery.
