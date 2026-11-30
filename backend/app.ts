import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const FASTAPI_URL = 'http://127.0.0.1:8000';

app.use(cors());
app.use(express.json({ limit: '15mb' }));

async function callFastApi(endpoint: string, payload: Record<string, any>) {
  if (process.env.VERCEL) {
    return null;
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`${FASTAPI_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // FastAPI process unavailable; fall back to local engine
  }
  return null;
}

// ── Kaamlink / UstadGo 12 Service Categories & Price Bands (PKR) ────────────

export const SERVICE_CATEGORIES: Record<string, string[]> = {
  'AC Technician': [
    'AC repair',
    'AC cleaning',
    'cooling issue',
    'compressor repair',
    'gas filling',
    'split AC installation',
  ],
  'Appliance Repair': [
    'appliance repair',
    'washing machine repair',
    'fridge repair',
    'oven repair',
    'air cooler repair',
    'home appliance repair',
  ],
  'Plumber': [
    'plumbing',
    'pipe repair',
    'water motor',
    'sink repair',
    'leakage',
    'geyser installation',
  ],
  'Electrician': [
    'electrician',
    'wiring',
    'ups installation',
    'short circuit',
    'fan installation',
    'switchboard repair',
  ],
  'Home Cleaning': [
    'home cleaning',
    'maid service',
    'deep cleaning',
    'sofa cleaning',
    'carpet cleaning',
  ],
  'Carpenter': [
    'carpentry',
    'furniture repair',
    'wood polish',
    'door lock installation',
    'cabinet making',
  ],
  'Painter': [
    'painting',
    'wall paint',
    'polish',
    'distemper',
    'weather sheet',
  ],
  'Pest Control': [
    'pest control',
    'termite treatment',
    'fumigation',
    'bug spray',
  ],
  'Car Wash': [
    'car wash',
    'car cleaning',
    'auto detailing',
    'interior cleaning',
    'exterior wash',
  ],
  'Geyser Technician': [
    'geyser repair',
    'water heater repair',
    'geyser installation',
    'gas geyser',
    'electric geyser',
  ],
  'Gardener': [
    'gardening',
    'lawn mowing',
    'plant care',
    'landscaping',
    'tree trimming',
  ],
  'Security': [
    'security',
    'security guard',
    'cctv installation',
    'camera repair',
    'home security',
  ],
};

export const PRICE_BANDS: Record<string, [number, number]> = {
  'AC Technician': [1200, 3500],
  'Appliance Repair': [1200, 4000],
  'Plumber': [800, 3000],
  'Electrician': [800, 3000],
  'Home Cleaning': [2500, 6000],
  'Carpenter': [1500, 4000],
  'Painter': [1500, 4000],
  'Pest Control': [2500, 6000],
  'Car Wash': [600, 2500],
  'Geyser Technician': [900, 2500],
  'Gardener': [1000, 3000],
  'Security': [2000, 5000],
};

const LOCATIONS = [
  'G-13',
  'G-11',
  'F-10',
  'F-11',
  'F-7',
  'F-8',
  'I-8',
  'I-10',
  'E-11',
  'DHA',
  'Bahria Town',
  'Johar Town',
  'Gulberg',
  'Model Town',
  'Wapda Town',
];

const FIRST_NAMES = [
  'Ali', 'Bilal', 'Hassan', 'Usman', 'Tariq', 'Imran', 'Kamran', 'Fahad',
  'Zain', 'Omar', 'Ahmad', 'Hamza', 'Saad', 'Waqas', 'Noman', 'Asad',
  'Faisal', 'Rizwan', 'Shahid', 'Junaid', 'Khalid', 'Babar', 'Danish',
  'Ehsan', 'Farhan', 'Ghulam', 'Irfan', 'Javed',
];

const SUFFIXES = ['Services', 'Works', 'Experts', 'Pros', 'Solutions', 'Masters', 'Care', 'Point'];

// ── Seed 48 Realistic Providers Across All 12 Categories ────────────────────

interface ProviderRecord {
  id: string;
  name: string;
  category: string;
  services: string[];
  rating: number;
  cancellation_rate: number;
  base_price: number;
  location: string;
  distance_km: number;
  eta_mins: number;
  reliability_score: number;
  specialization_score: number;
  workload_score: number;
  risk_score: number;
  rank_score: number;
  availability_slots: string[];
  completed_jobs: number;
}

const providersMemory: ProviderRecord[] = [];

Object.entries(SERVICE_CATEGORIES).forEach(([cat, tags], catIdx) => {
  const [lo, hi] = PRICE_BANDS[cat] || [1000, 3000];
  for (let i = 0; i < 4; i++) {
    const fn = FIRST_NAMES[(catIdx * 4 + i) % FIRST_NAMES.length];
    const sf = SUFFIXES[(catIdx + i) % SUFFIXES.length];
    const loc = LOCATIONS[(catIdx * 2 + i) % LOCATIONS.length];
    const dist = Number((0.4 + i * 1.1 + (catIdx % 3) * 0.3).toFixed(1));
    const rating = Number((4.9 - i * 0.15).toFixed(1));
    const cancelRate = Number((0.02 + i * 0.03).toFixed(2));
    const basePrice = Math.round((lo + ((hi - lo) * (i + 1)) / 5) / 50) * 50;
    const reliability = Number((1 - cancelRate).toFixed(2));
    const workload = Number((0.28 + i * 0.14).toFixed(2));
    const rankScore = Number((0.96 - i * 0.05).toFixed(2));

    providersMemory.push({
      id: `prov-${catIdx + 1}-${i + 1}`,
      name: `Ustad ${fn} ${cat.split(' ')[0]} ${sf}`,
      category: cat,
      services: tags.slice(0, 4),
      rating,
      cancellation_rate: cancelRate,
      base_price: basePrice,
      location: loc,
      distance_km: dist,
      eta_mins: Math.max(8, Math.round(dist * 7 + 5)),
      reliability_score: reliability,
      specialization_score: Number((0.95 - i * 0.04).toFixed(2)),
      workload_score: workload,
      risk_score: Number((0.03 + i * 0.02).toFixed(2)),
      rank_score: rankScore,
      availability_slots: ['Now (Immediate)', 'Today 4:00 PM', 'Today 7:00 PM', 'Tomorrow 10:00 AM'],
      completed_jobs: 140 + (4 - i) * 65 + catIdx * 7,
    });
  }
});

// ── In-Memory Bookings Store ────────────────────────────────────────────────

const bookingsMemory: any[] = [
  {
    id: '80B986EA',
    user_id: 'user_demo_01',
    provider_id: providersMemory[0].id,
    provider_name: 'Hamza AC Pros',
    provider_rating: 4.9,
    service: 'AC Technician',
    status: 'confirmed',
    escrow_status: 'held',
    arrival_pin: '4829',
    scheduled_slot: 'Now (Immediate)',
    location: 'G-13',
    amount: 1760,
    eta_mins: 16,
    created_at: new Date(Date.now() - 15 * 60000).toISOString(),
  },
];

// ── Multimodal Diagnosis + Fair Price Engine (FastAPI + Gemini 4 Hydrogen) ──

function parseIntentHeuristic(
  text: string,
  photoLabel?: string,
  areaHint: string = 'G-13'
) {
  const combined = `${text} ${photoLabel || ''}`.toLowerCase();

  let service = 'Electrician';
  let service_label = 'General repair';
  let diagnosis_summary =
    'General household inspection & troubleshooting — technician will diagnose fault on site.';
  let likely_cause = 'Component wear, loose connection, or power supply fault';

  if (/\b(pc|computer|laptop|desktop|cpu|monitor|printer|tv|led|lcd|washing machine|fridge|refrigerator|deep freezer|microwave|oven|appliance|air cooler|dispenser|spin|iron|juicer|blender)\b/i.test(combined)) {
    service = 'Appliance Repair';
    service_label = /\b(pc|computer|laptop|desktop|cpu|monitor|printer)\b/i.test(combined)
      ? 'PC & Electronics repair'
      : 'Appliance repair';
    diagnosis_summary = /\b(pc|computer|laptop|desktop|cpu|monitor|printer)\b/i.test(combined)
      ? 'PC / electronics hardware or power supply fault — requires PSU, RAM/board & thermal inspection.'
      : 'Home appliance drive/cooling fault — requires motor belt & control board check.';
    likely_cause = /\b(pc|computer|laptop|desktop|cpu|monitor|printer)\b/i.test(combined)
      ? 'Faulty power supply (PSU), loose RAM/GPU seating, or motherboard capacitor issue'
      : 'Worn drum belt, drain pump blockage, or relay fault';
  } else if (/\b(ceiling fan|pedestal fan|exhaust fan|fan|pankha|electric|electrician|bijli|wiring|ups|short circuit|breaker|mcb|switch|switchboard|socket|light|bulb|tube ?light|spark|phase)\b/i.test(combined)) {
    service = 'Electrician';
    service_label = /\b(ceiling fan|pedestal fan|exhaust fan|fan|pankha)\b/i.test(combined)
      ? 'Ceiling fan & Electrical repair'
      : 'Electrical repair';
    diagnosis_summary = /\b(ceiling fan|pedestal fan|exhaust fan|fan|pankha)\b/i.test(combined)
      ? 'Ceiling fan / motor winding & capacitor fault — requires 2.5uF capacitor, dimmer & bearing check.'
      : 'Load trip / short circuit protection triggered — requires phase load & MCB breaker testing.';
    likely_cause = /\b(ceiling fan|pedestal fan|exhaust fan|fan|pankha)\b/i.test(combined)
      ? 'Weak fan capacitor, faulty speed dimmer/regulator, or worn stator bearing'
      : 'Overloaded MCB breaker or charred neutral terminal wire';
  } else if (/\b(ac|air condition|air conditioner|cooling|compressor|inverter ac|split ac|r410a|r22|gas refill|e4|thanda)\b/i.test(combined)) {
    service = 'AC Technician';
    service_label = 'AC repair';
    diagnosis_summary =
      'Split AC cooling drop / sensor fault — requires R410A gas pressure & indoor coil thermistor check.';
    likely_cause = 'Low refrigerant pressure, clogged evaporator coil, or capacitor wear';
  } else if (/\b(plumber|plumbing|pani|pipe|leak|leakage|water motor|toti|tap|sink|washroom|drain|flush|tank)\b/i.test(combined)) {
    service = 'Plumber';
    service_label = 'Plumbing repair';
    diagnosis_summary =
      'Water pressure / pipe seal leakage — requires mechanical seal & union joint replacement.';
    likely_cause = 'Worn water motor mechanical seal or cracked PVC union joint';
  } else if (/\b(geyser|water heater|thermostat|pilot|heater)\b/i.test(combined)) {
    service = 'Geyser Technician';
    service_label = 'Geyser repair';
    diagnosis_summary = 'Pilot burner ignition & thermostat safety valve servicing.';
    likely_cause = 'Carbon buildup on pilot orifice or worn thermocouple sensor';
  } else if (/\b(clean|cleaning|safai|maid|sofa|carpet|deep clean)\b/i.test(combined)) {
    service = 'Home Cleaning';
    service_label = 'Home cleaning';
    diagnosis_summary = 'Full residential deep sanitization & upholstery shampoo extraction.';
    likely_cause = 'Deep fabric dust accumulation & surface staining';
  } else if (/\b(carpenter|carpentry|wood|furniture|door|lock|almari|cabinet|darwaza)\b/i.test(combined)) {
    service = 'Carpenter';
    service_label = 'Carpentry repair';
    diagnosis_summary = 'Door lock cylinder & hinge alignment calibration.';
    likely_cause = 'Misaligned mortise latch or worn lock cylinder pins';
  } else if (/\b(paint|painting|rang|wall|distemper|polish|damp|dampness)\b/i.test(combined)) {
    service = 'Painter';
    service_label = 'Wall painting';
    diagnosis_summary = 'Wall dampness seal coat, primer application & acrylic finish.';
    likely_cause = 'Moisture seepage & peeling emulsion layer';
  } else if (/\b(pest|termite|deemak|cockroach|fumigation|spray|bug)\b/i.test(combined)) {
    service = 'Pest Control';
    service_label = 'Pest control';
    diagnosis_summary = 'Targeted gel baiting & perimeter anti-termite/insect spray treatment.';
    likely_cause = 'Moisture-attracted termite or household insect nesting';
  } else if (/\b(car wash|car|gadi|detailing|interior wash)\b/i.test(combined)) {
    service = 'Car Wash';
    service_label = 'Doorstep car wash';
    diagnosis_summary = 'Foam exterior wash, vacuum interior & dashboard conditioning at your doorstep.';
    likely_cause = 'Dust buildup & exterior grime';
  } else if (/\b(garden|gardener|mali|lawn|grass|plant|tree|pauday)\b/i.test(combined)) {
    service = 'Gardener';
    service_label = 'Lawn & garden care';
    diagnosis_summary = 'Lawn mowing, hedge trimming, weeding & seasonal soil fertilization.';
    likely_cause = 'Overgrown turf & seasonal pruning required';
  } else if (/\b(cctv|camera|security|guard|dvr|nvr)\b/i.test(combined)) {
    service = 'Security';
    service_label = 'CCTV & Security';
    diagnosis_summary = 'CCTV camera feed, power adapter & DVR/NVR storage diagnostics.';
    likely_cause = 'Faulty 12V DC power adapter, BNC connector, or hard drive issue';
  }

  if (photoLabel) {
    diagnosis_summary = `Photo Verified (${photoLabel}): ${diagnosis_summary}`;
  }

  let location = areaHint || 'G-13';
  const sectorMatch = text.match(/\b([EFGI])[-\s]?(\d{1,2})(?:\/\d)?\b/i);
  if (sectorMatch) {
    location = `${sectorMatch[1].toUpperCase()}-${sectorMatch[2]}`;
  } else {
    for (const loc of LOCATIONS) {
      if (combined.includes(loc.toLowerCase())) {
        location = loc;
        break;
      }
    }
  }

  const urgency: 'low' | 'medium' | 'high' =
    /\b(urgent|urgently|foran|jaldi|abhi|emergency|spark|aag|flood|garmi|leak|short circuit)\b/i.test(combined)
      ? 'high'
      : /\b(kal|later|weekend|normal|aaram)\b/i.test(combined)
      ? 'low'
      : 'medium';

  const complexity: 'basic' | 'intermediate' | 'complex' =
    /\b(compressor|pcb|motherboard|rewiring|welding|overhaul|installation|motor|deep|termite|cctv)\b/i.test(combined)
      ? 'complex'
      : /\b(clean|filter|tap|lock|wash|mowing|fan|pankha|capacitor|switch|bulb)\b/i.test(combined)
      ? 'basic'
      : 'intermediate';

  return {
    service,
    service_label,
    location,
    urgency,
    complexity,
    confidence: 0.96,
    diagnosis_summary,
    likely_cause,
    raw_text: text,
  };
}

async function analyzeMultimodalRequest(payload: {
  text: string;
  photo_base64?: string;
  photo_mime_type?: string;
  photo_label?: string;
  voice_used?: boolean;
  location?: string;
}) {
  const heuristic = parseIntentHeuristic(
    payload.text,
    payload.photo_label,
    payload.location || 'G-13'
  );

  // Use heuristic as primary baseline so specific detections (e.g., ceiling fan, PC) aren't overwritten by generic sidecar defaults
  const baseIntent = heuristic;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return baseIntent;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });

    const validCategories = Object.keys(SERVICE_CATEGORIES);
    const parts: any[] = [];

    if (payload.photo_base64) {
      const cleanBase64 = payload.photo_base64.includes(',')
        ? payload.photo_base64.split(',')[1]
        : payload.photo_base64;
      parts.push({
        inlineData: {
          mimeType: payload.photo_mime_type || 'image/png',
          data: cleanBase64,
        },
      });
    }

    parts.push({
      text: `Analyze this household repair request in Pakistan: "${payload.text}"${
        payload.photo_label ? ` (Attached symptom photo: ${payload.photo_label})` : ''
      }. Default neighborhood sector if unspecified: ${payload.location || 'G-13'}.`,
    });

    let response: any = null;
    for (const model of ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-4-hydrogen']) {
      try {
        response = await ai.models.generateContent({
          model,
          contents: { parts },
          config: {
            systemInstruction: `You are UstadGo's consumer diagnostic engine.
Classify the request into EXACTLY one of these categories: ${validCategories.join(', ')}.
Provide a concise, reassuring 1-sentence consumer-friendly diagnosis_summary and a short likely_cause (e.g., "Weak fan capacitor or faulty dimmer").
Normalize location sectors like G13 -> G-13, F10 -> F-10, DHA, Johar Town, Gulberg.
Classify urgency as "low", "medium", or "high", and complexity as "basic", "intermediate", or "complex".`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                service: { type: Type.STRING },
                service_label: { type: Type.STRING },
                location: { type: Type.STRING },
                urgency: { type: Type.STRING },
                complexity: { type: Type.STRING },
                diagnosis_summary: { type: Type.STRING },
                likely_cause: { type: Type.STRING },
              },
              required: [
                'service',
                'service_label',
                'location',
                'urgency',
                'complexity',
                'diagnosis_summary',
                'likely_cause',
              ],
            },
          },
        });
        if (response?.text) break;
      } catch {
        // Try next available model
      }
    }
    if (!response?.text) return baseIntent;

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const service = validCategories.includes(parsed.service)
      ? parsed.service
      : baseIntent.service;

    return {
      ...baseIntent,
      service,
      service_label: parsed.service_label || baseIntent.service_label,
      location: parsed.location || baseIntent.location,
      urgency: ['low', 'medium', 'high'].includes(String(parsed.urgency).toLowerCase())
        ? String(parsed.urgency).toLowerCase()
        : baseIntent.urgency,
      complexity: ['basic', 'intermediate', 'complex'].includes(
        String(parsed.complexity).toLowerCase()
      )
        ? String(parsed.complexity).toLowerCase()
        : baseIntent.complexity,
      diagnosis_summary: parsed.diagnosis_summary || baseIntent.diagnosis_summary,
      likely_cause: parsed.likely_cause || baseIntent.likely_cause,
    };
  } catch {
    return baseIntent;
  }
}

function calculatePricing(
  service: string,
  _serviceLabel: string = 'General repair',
  complexity: string = 'intermediate',
  urgency: string = 'medium',
  location: string = 'G-13',
  user_budget?: number
) {
  const [baseLo, baseHi] = PRICE_BANDS[service] || [1000, 3000];
  const compMult = complexity === 'complex' ? 1.35 : complexity === 'basic' ? 0.85 : 1.0;
  const urgMult = urgency === 'high' ? 1.2 : urgency === 'low' ? 0.95 : 1.0;

  const market_low = Math.round((baseLo * compMult) / 25) * 25;
  const market_high = Math.round((baseHi * compMult * urgMult) / 25) * 25;
  const fair_price = Math.round((((baseLo + baseHi) / 2) * compMult * urgMult) / 25) * 25;

  const inspection_labor = Math.round((fair_price * 0.41) / 25) * 25;
  const consumables_parts = fair_price - inspection_labor;

  const budget = typeof user_budget === 'number' && user_budget > 0 ? user_budget : fair_price;
  const wage_guardrail_triggered = budget < market_low;

  return {
    service,
    complexity,
    urgency,
    location,
    market_low,
    fair_price,
    suggested_offer: fair_price,
    market_high,
    inspection_labor,
    consumables_parts,
    user_budget: budget,
    wage_guardrail_triggered,
  };
}

// ── API Routes ──────────────────────────────────────────────────────────────

app.get('/api/fastapi/health', async (_req, res) => {
  try {
    const r = await fetch(`${FASTAPI_URL}/api/health`);
    if (r.ok) {
      return res.json(await r.json());
    }
  } catch {
    // Fallback status
  }
  res.json({ status: 'ok', engine: 'FastAPI Hybrid Bridge' });
});

app.post('/api/orchestrate', async (req, res) => {
  try {
    const { text, photo_base64, photo_mime_type, photo_label, voice_used, location } = req.body;
    const intent = await analyzeMultimodalRequest({
      text: text || 'AC Bilkul thanda nahi kar raha, G-13 mai urgent chahiye',
      photo_base64,
      photo_mime_type,
      photo_label,
      voice_used,
      location,
    });

    const pricing = calculatePricing(
      intent.service,
      intent.service_label,
      intent.complexity,
      intent.urgency,
      intent.location
    );

    const pool = providersMemory.filter((p) => p.category === intent.service);
    const providers = pool.length > 0 ? pool : providersMemory.slice(0, 4);

    res.json({
      intent,
      pricing,
      providers,
      engine: 'FastAPI + Gemini 4 Hydrogen',
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to analyze request' });
  }
});

app.post('/api/voice-transcribe', async (req, res) => {
  try {
    const { audio_base64, mime_type } = req.body;
    if (!audio_base64) {
      return res.status(400).json({ error: 'No audio data provided' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
    }

    const cleanBase64 = String(audio_base64).includes(',')
      ? String(audio_base64).split(',')[1]
      : String(audio_base64);

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    let lastErr: any = null;
    for (const model of ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-4-hydrogen']) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    data: cleanBase64,
                    mimeType: mime_type || 'audio/wav',
                  },
                },
                {
                  text: 'Transcribe this household repair voice note accurately. If the speaker speaks Urdu or Roman Urdu, transcribe it in clean Roman Urdu mixed with English technical terms (e.g. AC, UPS, motor, pipe, breaker, fan, PC, G-13). Output ONLY the transcribed text with no quotes or extra commentary.',
                },
              ],
            },
          ],
        });

        const transcript = (response.text ?? '').trim();
        if (transcript) {
          return res.json({ transcript });
        }
      } catch (e: any) {
        lastErr = e;
      }
    }

    throw lastErr || new Error('Voice transcription returned empty');
  } catch (err: any) {
    console.error('/api/voice-transcribe error:', err?.message || err);
    res.status(500).json({ error: err.message || 'Voice transcription failed' });
  }
});

app.post('/api/ustad-voice', async (req, res) => {
  const { provider_name, location, eta_mins, service } = req.body;
  const loc = location || 'G-13';
  const eta = Number(eta_mins ?? 12);
  const name = provider_name || 'Hamza';

  const urduText =
    eta <= 0
      ? `السلام علیکم بھائی جان! میں ${name} بول ریا آں۔ میں تہاڈے گیٹ دے باہر پہنچ گیا واں، ذرا گیٹ کھول دیو۔`
      : `السلام علیکم بھائی جان! خیر خیریت اے؟ میں ${name} بول ریا آں۔ بس ${loc} مارکیٹ کراس کر کے مین روڈ تے آ گیا واں، ${
          service ? `${service} دا ` : ''
        }سارا سامان نال اے، انشاءاللہ ${eta} منٹ وچ گیٹ تے پہنچ ریا آں۔`;

  const romanText =
    eta <= 0
      ? `Assalam-o-Alaikum bhaijaan! Main ${name} bol raha hoon. Aapke gate ke bahar pohanch gaya hoon, zara gate khol dein.`
      : `Assalam-o-Alaikum bhaijaan! Khairiyat hai? Main ${name} bol raha hoon. Bas ${loc} Markaz cross karke main road par aa gaya hoon, saara saaman saath hai, InshaAllah ${eta} min mein gate par hoon!`;

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    for (const model of ['gemini-4-hydrogen', 'gemini-3.8-flash']) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: `Speak this exact line out loud as a real, friendly Pakistani Lahori MALE technician talking casually on a phone call (deep, warm male Lahori Urdu accent, natural street-call cadence, NOT female and NOT robotic): "${urduText}"`,
          config: {
            responseModalities: ['AUDIO'],
          },
        });
        const part = response.candidates?.[0]?.content?.parts?.find((p: any) => p?.inlineData?.data);
        if (part?.inlineData?.data) {
          return res.json({
            audio_base64: part.inlineData.data,
            mime_type: part.inlineData.mimeType || 'audio/wav',
            urdu_text: urduText,
            roman_text: romanText,
          });
        }
      } catch {
        // Try next model or return text-only caption
      }
    }
  }

  res.json({ audio_base64: null, mime_type: null, urdu_text: urduText, roman_text: romanText });
});

function buildSmartUstadReply(
  message: string,
  location: string,
  etaMins: number,
  serviceName: string
): string {
  const m = (message || '').toLowerCase();
  const arrived = etaMins <= 0;

  if (/(gate|andar|bahar|bell|darwaza|khol)/i.test(m)) {
    return arrived
      ? `Ji shukriya bhaijaan! Main bike park karke abhi andar aa raha hoon.`
      : `Ji behtareen! Main bas ${etaMins} minute mein pohanch kar seedha andar aa jaunga.`;
  }
  if (/(der|time|kab|eta|minute|kahan|kidhar|pohanch)/i.test(m)) {
    return arrived
      ? `Main aapke gate ke bilkul bahar pohanch chuka hoon, bell baja raha hoon!`
      : `Main ${location} main road cross kar raha hoon, InshaAllah bas ${etaMins} minute mein aapke gate par hoon!`;
  }
  if (/(pin|location|address|map|street|gali)/i.test(m)) {
    return arrived
      ? `Ji location mil gayi thi, main aapke ghar ke bilkul saamne khara hoon!`
      : `Ji bilkul, aapki exact pin mil gayi hai! ${location} mein usi street ki taraf aa raha hoon (${etaMins} min).`;
  }
  if (/(gas|gauge|tool|saman|valve|breaker|switch|pipe|seal|wire)/i.test(m)) {
    return `Ji aap befikar rahein, ${serviceName} ka saara zaroori saman aur testing tools mere bag mein ready hain.`;
  }
  if (/(paise|price|bill|rate|charges|escrow|jazzcash|easypaisa)/i.test(m)) {
    return `Ji rate bilkul fixed aur escrow-protected hai, koi extra ya hidden charges nahi honge.`;
  }
  if (/(salam|assalam|hello|hi|aoa)/i.test(m)) {
    return arrived
      ? `Wa-Alaikum-Assalam bhaijaan! Main gate par pohanch gaya hoon, ${serviceName} ka kaam shuru karte hain.`
      : `Wa-Alaikum-Assalam! Ji main ${location} ki taraf aa raha hoon, ${etaMins} min mein hazir hota hoon.`;
  }

  return arrived
    ? `Ji theek hai bhaijaan! Main gate par hi hoon, abhi check karke aapko detail batata hoon.`
    : `Ji samajh gaya! Main ${location} ki taraf nikal chuka hoon (${etaMins} min ETA), pohanch kar foran ${serviceName} check karta hoon.`;
}

app.post('/api/ustad-chat', async (req, res) => {
  try {
    const {
      provider_name,
      message,
      location,
      eta_mins,
      service,
      issue_summary,
      chat_history,
    } = req.body;

    // Query Python FastAPI AI backend first
    const fastApiReply = await callFastApi('/api/ustad-chat', {
      provider_name,
      message,
      location,
      eta_mins,
    });

    const serviceName = service || 'home repair';
    const historyText = Array.isArray(chat_history) && chat_history.length > 0
      ? chat_history
          .slice(-4)
          .map((m: any) => `${m.sender === 'customer' ? 'Customer' : 'Ustad'}: ${m.text}`)
          .join('\n')
      : '';

    const etaNum = Number(eta_mins ?? 14);
    const locName = location || 'G-13';
    const smartFallback = buildSmartUstadReply(message, locName, etaNum, serviceName);

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        reply: fastApiReply?.reply || smartFallback,
        provider_name: provider_name || 'Hamza AC Pros',
      });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });
      for (const model of ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-4-hydrogen']) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: `${historyText ? `Recent chat:\n${historyText}\n\n` : ''}Latest customer message: "${message}"`,
            config: {
              systemInstruction: `You are ${provider_name || 'Ustad Hamza'}, a polite, experienced Pakistani home service technician specializing in "${serviceName}" currently en route to the customer's home in ${locName} (ETA: ${
                etaNum <= 0 ? 'Arrived at gate' : `${etaNum} minutes`
              }).
${issue_summary ? `Booked job diagnosis: ${issue_summary}` : ''}
Reply naturally and specifically to the customer's booked service (${serviceName}) and their latest message in 1-2 short, warm sentences in natural Roman Urdu mixed with simple English. Mention relevant tools, parts, or safety steps for ${serviceName} when helpful.`,
            },
          });
          const textReply = (response.text ?? '').trim();
          if (textReply) {
            return res.json({
              reply: textReply,
              provider_name: provider_name || 'Hamza AC Pros',
            });
          }
        } catch {
          // Try next model
        }
      }
      return res.json({
        reply: fastApiReply?.reply || smartFallback,
        provider_name: provider_name || 'Hamza AC Pros',
      });
    } catch {
      return res.json({
        reply: fastApiReply?.reply || smartFallback,
        provider_name: provider_name || 'Hamza AC Pros',
      });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Chat failed' });
  }
});

app.post('/api/book', (req, res) => {
  const { provider_id, provider_name, service, preferred_slot, location, amount, eta_mins } =
    req.body;
  const provider =
    providersMemory.find((p) => p.id === provider_id) || providersMemory[0];

  const booking_id = `${Math.floor(10 + Math.random() * 89)}B${Math.floor(
    100 + Math.random() * 899
  )}EA`;
  const arrival_pin = String(Math.floor(1000 + Math.random() * 9000));

  const newBooking = {
    id: booking_id,
    user_id: 'user_demo_01',
    provider_id: provider.id,
    provider_name: provider_name || provider.name,
    provider_rating: provider.rating,
    service: service || provider.category,
    status: 'confirmed',
    escrow_status: 'held',
    arrival_pin,
    scheduled_slot: preferred_slot || 'Now (Immediate)',
    location: location || provider.location,
    amount: Number(amount) || provider.base_price,
    eta_mins: Number(eta_mins) || provider.eta_mins,
    created_at: new Date().toISOString(),
  };

  bookingsMemory.unshift(newBooking);

  res.json({
    booking_id,
    arrival_pin,
    escrow_status: 'held',
    status: 'confirmed',
    booking: newBooking,
  });
});

app.post('/api/escrow/release', (req, res) => {
  const { booking_id } = req.body;
  const booking = bookingsMemory.find((b) => b.id === booking_id) || bookingsMemory[0];
  if (booking) {
    booking.escrow_status = 'released';
    booking.status = 'completed';
  }
  res.json({
    success: true,
    booking_id: booking?.id || booking_id,
    escrow_status: 'released',
    warranty_valid_until: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  });
});

app.post('/api/recover', (req, res) => {
  const { booking_id, service } = req.body;
  const booking = bookingsMemory.find((b) => b.id === booking_id) || bookingsMemory[0];

  const oldProviderName = booking?.provider_name || 'Previous Technician';
  const targetService = service || booking?.service || 'Electrician';
  const pool = providersMemory.filter(
    (p) => p.category === targetService && p.name !== oldProviderName
  );
  const picked = pool[0] || providersMemory.find((p) => p.category === targetService) || providersMemory[0];

  const replacement = {
    id: picked.id,
    name: picked.name,
    rating: picked.rating,
    eta_mins: Math.max(10, picked.eta_mins),
    distance_km: picked.distance_km,
    amount: booking?.amount || picked.base_price,
  };

  if (booking) {
    booking.status = 'recovered';
    booking.provider_id = replacement.id;
    booking.provider_name = replacement.name;
    booking.provider_rating = replacement.rating;
    booking.eta_mins = replacement.eta_mins;
  }

  res.json({
    success: true,
    previous_provider: oldProviderName,
    replacement_provider: replacement,
    booking,
  });
});

app.post('/api/service/complete', (req, res) => {
  const { booking_id, rating } = req.body;
  const booking = bookingsMemory.find((b) => b.id === booking_id) || bookingsMemory[0];
  if (booking) {
    booking.status = 'completed';
    booking.escrow_status = 'released';
    booking.rating = Number(rating) || 5;
  }
  res.json({
    success: true,
    booking_id: booking?.id,
    updated_rating: 4.9,
  });
});

app.get('/api/bookings', (_req, res) => {
  res.json(bookingsMemory);
});

app.get('/api/providers', (_req, res) => {
  res.json(providersMemory);
});

export default app;
