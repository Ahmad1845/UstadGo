# UstadGo — Next-Generation Consumer Home Services Facilitator

UstadGo transforms informal neighborhood home repairs into a transparent, friction-free consumer experience where anyone can describe or show a household problem in Roman Urdu, Urdu, or English, receive an instant fair price breakdown with wage-floor protection, and track their verified Ustad on a live neighborhood map with protected escrow payment and direct chat/voice communication.

### User Review & Critical Decisions

> [!IMPORTANT]
> Based on your confirmed choices, UstadGo will stay 100% focused on the **everyday consumer experience**—with zero backend agent logs or technical clutter—while going deep on **multimodal diagnosis**, **interactive live route/ETA map tracking**, **Customer-to-Ustad quick chat & voice call**, and **protected payment escrow**.

- **Confirmed Decision 1 (Consumer-Only Flow with Deep Multimodal Diagnosis)**: Keep the interface strictly consumer-facing and effortless, adding 1-tap voice note dictation (Roman Urdu / Urdu / English) and photo upload diagnosis (e.g., snapping a photo of an AC error code, leaking pipe, or tripped breaker) alongside itemized labor vs. parts cost breakdowns.
- **Confirmed Decision 2 (Interactive Live Route & ETA Map Tracker)**: Upgrade the Booking Confirmed screen with a rich, interactive neighborhood route tracker showing the Ustad's live moving vehicle marker from the sector markaz to the customer's home, real-time distance/ETA countdown, and arrival stage progression.
- **Confirmed Decision 3 (Customer-to-Ustad Direct Quick Chat & Voice Call)**: Add an in-app bottom-sheet communication drawer on the Booking Confirmed screen featuring 1-tap Roman Urdu / English quick-reply chips (*"Gate khula hai"*, *"Kitni der mein pohanch rahe hain?"*, *"Location pin bhej di hai"*), live bilingual chat replies from the Ustad, and an interactive voice call overlay with speaker/mute controls.
- **Confirmed Decision 4 (Protected Payment Escrow & 30-Day Warranty Shield)**: Upgrade the Payment Summary into an interactive Escrow & Warranty Protection module where payment is held safely until the customer confirms job completion or verifies the 4-digit arrival/completion pin, backed by an instant 1-tap replacement guarantee if the technician is delayed.

---

### 1. Overview & Core Concept

- **What It Does**: UstadGo acts as a trusted neighborhood facilitator between households and verified local technicians (*Ustads*). Instead of haggling blindly or waiting hours for unreliable technicians, users describe their issue by typing, speaking, or snapping a photo, see an instant neighborhood market price range and itemized fair offer, compare live Ustad bids, track their chosen technician on an interactive route map, chat or call directly, and release payment only when satisfied.
- **Target Audience / Persona**: Everyday households, students, and families across Islamabad and Lahore sectors (G-13, F-10, DHA, Johar Town, Gulberg) who want fast, fair-priced repairs in natural Roman Urdu or English without technical confusion.
- **Key Value**: Eliminates price gouging and technician no-shows through transparent itemized pricing guardrails, live GPS route visibility, direct frictionless communication, and protected escrow payments.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Multimodal Request Intake (`HOME`)**:
     - Users can type in Roman Urdu, Urdu, or English, tap the **Voice Note Mic** button to dictate their problem hands-free, or attach a **Symptom Photo** (with built-in quick-test presets like *AC E4 Error Display*, *Leaking Water Motor Pipe*, or *Burnt Breaker Switch* as well as custom photo upload).
  2. **Deep Diagnosis & Fair Price Estimate (`PRICING`)**:
     - Displays the detected issue summary, urgency, and complexity alongside a transparent **Itemized Cost Breakdown** (Inspection & Labor vs. Estimated Consumables/Parts) within the neighborhood Market Range (`Rs. 2,025 – 4,050`) and AI Suggested Offer (`Rs. 3,050`).
     - Interactive Custom Budget input with real-time acceptance probability bar and red minimum-wage guardrail protection.
  3. **Top Recommendations & Live Bids (`BIDS`)**:
     - Live 02:00 countdown with cascading verified Ustad cards displaying distance, live ETA, star rating, completed neighborhood jobs, and 1-tap booking.
  4. **Interactive Live Map, Escrow & Direct Ustad Comms (`CONFIRMED`)**:
     - **Interactive Live Route & ETA Map Card**: Expandable neighborhood street-grid map showing the Ustad's real-time motorbike marker moving along the route to the user's sector, live distance (`1.2 km → 0.0 km`), interactive **"Simulate Movement / Fast-Forward Arrival"** control for instant testing, and a 4-digit Safety Arrival PIN.
     - **Direct Quick Chat & Voice Call Drawer**: Tapping **Chat with Ustad** or **Call Ustad** opens a smooth bottom-sheet communication experience with instant Roman Urdu / English quick-message chips, realistic Ustad replies (powered by Gemini), and an active voice call screen.
     - **Payment Escrow & 30-Day Warranty Card**: Shows itemized charges (`Base Service Charge`, `Emergency Priority Fee`, `Platform Fee`) with an interactive **Escrow Hold / Release Payment on Completion** toggle and downloadable digital warranty pass.
  5. **1-Tap Instant Replacement (`RECOVERY`)**:
     - If an Ustad is delayed or cancels, a single tap immediately reassigns the highest-rated nearby standby Ustad at the exact same locked price without restarting the flow.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Clean, high-trust consumer mobile-first PWA faithfully preserving the Kaamlink visual identity while expanding gracefully on desktop viewports.
  - *Color Palette & Mood*:
    - Dominant Canvas (60%): Soft Cool Alabaster (`#F7F8FA`) outer app canvas with Crisp White (`#FFFFFF`) elevated cards.
    - Structural Surfaces (30%): Soft Royal Tint (`#EEF1FF`) for highlighted cards and borders (`#C7D2FE`), Slate ink hierarchy (`#0F172A` primary text, `#64748B` body text, `#8E95A5` muted captions).
    - Accent Budget (10%): Kaamlink Royal Blue (`#2F49F3`) for primary CTAs, active tabs, and route vectors; Emerald Green (`#05A66B`) for live ETA, escrow protection, and confirmed states; Warm Amber (`#FFF6D6` / `#D97706`) for urgency and star ratings; Soft Coral (`#FDE8E8` / `#DC2626`) for minimum-price alerts.
  - *Typography & Hierarchy*: `Plus Jakarta Sans` (Regular 400, Bold 700, ExtraBold 800) for friendly, high-contrast consumer headings and bilingual Roman Urdu copy, paired with `JetBrains Mono` (`tabular-nums`) strictly for countdown timers, booking IDs, pins, and PKR price figures.
  - *Component Styling & Layout*: Soft `rounded-[20px]` cards with subtle hairline borders (`1px solid rgba(226,232,240,0.9)`), ergonomic $48\text{px}$ minimum touch hitboxes in the bottom thumb zone, and a fixed 4-tab bottom navigation bar (`HOME`, `SERVICES`, `REQUESTS`, `ACCOUNT`) obeying the $\le 15\%$ sticky viewport height budget.

- **Interactive Feedback & Motion**:
  - Smooth compositor-driven transitions ($\le 200\text{ms}$) between screens, animated SVG motorbike marker gliding along the neighborhood route path, live audio waveform bars during voice note recording and voice calls, and instant escrow status transitions.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Zero Backend Telemetry in the UI vs. Deep Consumer Utility**
  - *Chosen Approach*: Completely hide internal multi-agent orchestration logs and expose the intelligence solely through tangible consumer benefits (instant photo/voice diagnosis, itemized parts/labor pricing, and 1-tap standby replacement).
  - *Why*: Everyday users care about getting their AC or plumbing fixed at a fair price without stress—not reading technical agent execution traces.
  - *Alternatives Considered*: Keeping collapsible developer logs in the corner, which was rejected to ensure 100% consumer clarity and zero visual clutter.

- **Decision 2: Self-Contained Interactive Vector Neighborhood Map for Live Route Tracking**
  - *Chosen Approach*: Build a high-contrast, interactive SVG street-and-sector route map with animated GPS pathing, live ETA countdown, landmark pins (Markaz, Main Boulevard, Customer Home), and interactive step controls.
  - *Why*: Guarantees zero external map tile loading failures, instant responsiveness offline and online, and gives hackathon judges an interactive way to test live arrival progression and escrow unlock in seconds.
  - *Alternatives Considered*: Static map images (too passive) or heavy external iframe embeds (slow and un-stylable).

- **Decision 3: Bilingual Quick-Reply Chat & Simulated Live Voice Call**
  - *Chosen Approach*: Provide both free-text chat (with server-side Gemini replies acting as the assigned Ustad in friendly Roman Urdu/English) and 1-tap quick-reply chips alongside an interactive in-app voice call modal.
  - *Why*: Local customers frequently coordinate gate entry, tools needed, or exact street directions via quick voice calls or short Roman Urdu messages.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        USTADGO CONSUMER PWA CLIENT                          │
│                                                                             │
│  ┌──────────────────────┐   ┌──────────────────────┐   ┌─────────────────┐  │
│  │  1. Multimodal Home  │   │ 2. Fair Price &      │   │ 3. Live Bids    │  │
│  │  • Roman Urdu Input  │──▶│    Deep Diagnosis    │──▶│    Comparison   │  │
│  │  • Voice Note Mic    │   │ • Itemized Labor/Prt │   │ • 02:00 Timer   │  │
│  │  • Photo Diagnosis   │   │ • Wage Floor Guard   │   │ • Verified Pros │  │
│  └──────────────────────┘   └──────────────────────┘   └────────┬────────┘  │
│                                                                 │           │
│  ┌──────────────────────────────────────────────────────────────▼────────┐  │
│  │                 4. Booking Confirmed & Live Hub                       │  │
│  │  ┌────────────────────────┐  ┌───────────────────┐  ┌──────────────┐  │  │
│  │  │ Interactive Live Map   │  │ Ustad Comms Sheet │  │ Escrow &     │  │  │
│  │  │ • Moving GPS Route     │  │ • Quick Chat      │  │ 30-Day       │  │  │
│  │  │ • Real-Time ETA & Pin  │  │ • Voice Call UI   │  │ Warranty     │  │  │
│  │  └────────────────────────┘  └───────────────────┘  └──────────────┘  │  │
│  └──────────────────────────────────────────────────────────────┬────────┘  │
│                                                                 │           │
│  ┌──────────────────────────────────────────────────────────────▼────────┐  │
│  │              5. Instant Standby Replacement (Zero Extra Cost)         │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ REST JSON (/api/*)
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                     EXPRESS + @GOOGLE/GENAI BACKEND SERVER                  │
│                                                                             │
│  • POST /api/orchestrate    ──▶ Gemini 4 Hydrogen Multimodal Diagnosis      │
│                                 (Text + Base64 Image / Voice Transcript)    │
│                                 + Itemized Labor & Parts Fair Price Engine  │
│  • POST /api/ustad-chat     ──▶ Gemini 4 Hydrogen Bilingual Ustad Persona   │
│                                 (Natural Roman Urdu / English replies)      │
│  • POST /api/book           ──▶ Escrow Lock + 4-Digit Arrival PIN Creation  │
│  • POST /api/escrow/release ──▶ Releases Escrow + Issues 30-Day Warranty    │
│  • POST /api/recover        ──▶ Instant Standby Ustad Reassignment          │
└─────────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - **Multimodal Request State**: Holds text prompt, optional voice transcript/recording state, optional symptom photo (`base64` or preset diagnostic snapshot), and selected neighborhood sector.
  - **Diagnosis & Pricing State**: Stores detected service category, urgency, complexity, diagnostic summary (e.g., *"Likely capacitor or gas pressure drop"*), itemized cost breakdown (`inspection_labor`, `consumables_parts`, `market_low`, `market_high`, `suggested_offer`), and custom budget validation.
  - **Live Booking & Map Tracker State**: Tracks booking ID, assigned Ustad profile, `routeProgress` ($0\% \rightarrow 100\%$), dynamic remaining ETA minutes and distance in km, 4-digit arrival safety PIN, timeline stage (`Booking Confirmed` $\rightarrow$ `Provider Dispatched` $\rightarrow$ `En Route` $\rightarrow$ `Arrived` $\rightarrow$ `Job Complete`), and `escrowStatus` (`HELD_IN_ESCROW` $\rightarrow$ `RELEASED_TO_USTAD`).
  - **Ustad Chat & Call State**: Maintains message thread (`sender: 'customer' | 'ustad'`, `text`, `timestamp`), quick-reply presets, and active voice call timer/controls.

- **Interactive Component & State Mapping**:
  - **Voice & Photo Diagnosis Controls (`HOME`)**: Tapping the microphone records or simulates bilingual voice dictation directly into the request box; selecting a photo or diagnostic preset attaches a visual symptom preview that `/api/orchestrate` analyzes to generate a specific diagnosis note and itemized parts/labor estimate on the `PRICING` screen.
  - **Interactive Live Route Map (`CONFIRMED`)**: Tapping **"Track Live"** expands the interactive neighborhood vector map where the Ustad's marker moves smoothly toward the customer's home pin; users can also tap **"Advance Arrival Step"** to test the full journey from *Dispatched* to *En Route*, *Arrived at Gate*, and *Job Complete*.
  - **Customer-to-Ustad Chat & Call Modals (`CONFIRMED`)**: Tapping **"Chat"** opens the direct messaging sheet where users can click Roman Urdu quick chips or type custom messages and receive contextual replies from `/api/ustad-chat`; tapping **"Call"** opens the live voice call interface with call duration timer, mute, and speaker toggles.
  - **Payment Escrow Release (`CONFIRMED`)**: Payment starts in `Protected in Escrow` state; once the Ustad arrives and completes the job (or the user clicks **"Confirm Completion & Release Payment"**), the escrow state transitions to `Released` and unlocks the 30-Day Warranty certificate and star rating card.
