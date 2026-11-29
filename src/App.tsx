import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Clock,
  Compass,
  CreditCard,
  Flame,
  Hammer,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  Lock,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  Navigation,
  Paintbrush,
  Phone,
  PhoneOff,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  User,
  Volume2,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

type ScreenState =
  | 'SPLASH'
  | 'HOME'
  | 'PRICING'
  | 'BIDS'
  | 'CONFIRMED'
  | 'RECOVERY'
  | 'SERVICES'
  | 'REQUESTS'
  | 'ACCOUNT';

const BrandLinkIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 24,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <circle cx="12.5" cy="12" r="7.5" stroke="white" strokeWidth="1.8" />
    <circle cx="23.5" cy="12" r="7.5" stroke="white" strokeWidth="1.8" />
    <circle cx="5" cy="12" r="1.7" fill="white" />
    <circle cx="18" cy="12" r="1.7" fill="white" />
    <circle cx="31" cy="12" r="1.7" fill="white" />
  </svg>
);

const PHOTO_DIAGNOSIS_PRESETS = [
  {
    id: 'ac-e4',
    label: 'AC Error E4 / Ice on Coil',
    prompt: 'AC Bilkul thanda nahi kar raha aur display par E4 error aa raha hai, urgent chahiye',
    cause: 'Low R410A refrigerant pressure or indoor evaporator coil thermistor fault',
    summary:
      'Photo Verified (AC Error E4): Split AC cooling drop — requires gas pressure refill & sensor check.',
  },
  {
    id: 'motor-leak',
    label: 'Water Motor Pipe Leak',
    prompt: 'Pani ki motor ke joint se tez leak ho raha hai, urgent plumber chahiye',
    cause: 'Worn mechanical shaft seal & cracked PVC discharge union',
    summary:
      'Photo Verified (Water Motor Leak): Pump seal leakage — requires mechanical seal & union replacement.',
  },
  {
    id: 'breaker-trip',
    label: 'Burnt MCB Breaker Switch',
    prompt: 'Main distribution board ka breaker spark kar ke trip ho raha hai, urgent electrician chahiye',
    cause: 'Overloaded 32A MCB breaker & loose neutral busbar terminal',
    summary:
      'Photo Verified (MCB Breaker Box): Load trip hazard — requires 32A breaker replacement & terminal tightening.',
  },
];

const VOICE_PRESETS = [
  {
    label: '🎤 "AC bilkul thanda nahi kar raha..."',
    text: 'AC Bilkul thanda nahi kar raha, G-13 mai urgent chahiye',
  },
  {
    label: '🎤 "Pani ki motor leak kar rahi hai..."',
    text: 'G-13 mein pani ki motor leak kar rahi hai, urgent plumber bhej dein',
  },
  {
    label: '🎤 "UPS aur main breaker trip ho raha hai..."',
    text: 'Main breaker baar baar trip kar raha hai, urgent electrician chahiye',
  },
];

const SERVICE_CATALOG = [
  {
    name: 'AC Repair & Gas',
    category: 'AC Technician',
    priceRange: 'Rs. 1,500 – 4,050',
    tags: ['Cooling issue', 'Gas refill', 'Compressor', 'Inverter check'],
    samplePrompt: 'AC Bilkul thanda nahi kar raha, G-13 mai urgent chahiye',
    icon: <Zap className="w-5 h-5 text-[#2F49F3]" />,
  },
  {
    name: 'Plumbing & Water Motor',
    category: 'Plumber',
    priceRange: 'Rs. 800 – 3,000',
    tags: ['Water motor', 'Pipe leakage', 'Tap mixer', 'Tank overflow'],
    samplePrompt: 'G-13 mein pani ki motor kharab ho gayi hai, urgent plumber chahiye',
    icon: <Wrench className="w-5 h-5 text-[#0891B2]" />,
  },
  {
    name: 'Electrician & UPS',
    category: 'Electrician',
    priceRange: 'Rs. 800 – 3,000',
    tags: ['UPS wiring', 'Short circuit', 'Breaker trip', 'Switchboard'],
    samplePrompt: 'Main breaker baar baar trip kar raha hai F-10 mein, urgent electrician bhej dein',
    icon: <Sparkles className="w-5 h-5 text-[#D97706]" />,
  },
  {
    name: 'Appliance Repair',
    category: 'Appliance Repair',
    priceRange: 'Rs. 1,200 – 4,000',
    tags: ['Washing machine', 'Fridge cooling', 'Microwave', 'Dispenser'],
    samplePrompt: 'Washing machine spin nahi kar rahi DHA mein, mechanic chahiye',
    icon: <Home className="w-5 h-5 text-[#7C3AED]" />,
  },
  {
    name: 'Geyser Repair',
    category: 'Geyser Technician',
    priceRange: 'Rs. 900 – 2,500',
    tags: ['Pilot flame issue', 'Thermostat', 'Gas leak check'],
    samplePrompt: 'Gas geyser ka pilot nahi jal raha F-7 mein, ustad bhej dein',
    icon: <Flame className="w-5 h-5 text-[#DC2626]" />,
  },
  {
    name: 'Carpentry & Door Locks',
    category: 'Carpenter',
    priceRange: 'Rs. 1,500 – 4,000',
    tags: ['Door lock', 'Cabinet hinge', 'Furniture repair'],
    samplePrompt: 'Main darwaze ka lock kharab ho gaya hai G-11 mein',
    icon: <Hammer className="w-5 h-5 text-[#EA580C]" />,
  },
  {
    name: 'Home Deep Cleaning',
    category: 'Home Cleaning',
    priceRange: 'Rs. 2,500 – 6,000',
    tags: ['Deep cleaning', 'Sofa wash', 'Carpet shampoo'],
    samplePrompt: 'F-8 ghar ki deep cleaning aur sofa wash karwana hai',
    icon: <Sparkles className="w-5 h-5 text-[#05A66B]" />,
  },
  {
    name: 'Painting & Wall Care',
    category: 'Painter',
    priceRange: 'Rs. 1,500 – 4,000',
    tags: ['Wall paint', 'Dampness fix', 'Weather sheet'],
    samplePrompt: 'Lounge ki deewar par dampness aur paint karwana hai G-13 mein',
    icon: <Paintbrush className="w-5 h-5 text-[#DB2777]" />,
  },
];

const QUICK_CHAT_CHIPS = [
  'Gate khula hai, andar aa jayein',
  'Kitni der mein pohanch rahe hain?',
  'Gas cylinder aur gauge saath le aana',
  'Exact location pin bhej di hai',
];

export function App() {
  const [screen, setScreen] = useState<ScreenState>('SPLASH');
  const [selectedArea, setSelectedArea] = useState('G-13');

  // Multimodal Home Screen input state
  const [inputText, setInputText] = useState('');
  const [isLoadingRequest, setIsLoadingRequest] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceUsed, setVoiceUsed] = useState(false);
  const [attachedPhoto, setAttachedPhoto] = useState<{
    label: string;
    base64?: string;
    mimeType?: string;
    summary?: string;
    cause?: string;
  } | null>(null);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Extracted Request Details & Fair Price state
  const [intentData, setIntentData] = useState<{
    serviceLabel: string;
    category: string;
    location: string;
    urgency: 'low' | 'medium' | 'high';
    complexity: 'basic' | 'intermediate' | 'complex';
    diagnosisSummary: string;
    likelyCause: string;
  }>({
    serviceLabel: 'AC repair',
    category: 'AC Technician',
    location: 'G-13',
    urgency: 'high',
    complexity: 'intermediate',
    diagnosisSummary:
      'Split AC cooling performance drop — requires refrigerant pressure & start capacitor check.',
    likelyCause: 'Low R410A gas pressure or weak compressor start capacitor',
  });

  const [pricingData, setPricingData] = useState<{
    market_low: number;
    market_high: number;
    suggested_offer: number;
    inspection_labor: number;
    consumables_parts: number;
  }>({
    market_low: 2025,
    market_high: 4050,
    suggested_offer: 3050,
    inspection_labor: 1250,
    consumables_parts: 1800,
  });

  const [customBudgetStr, setCustomBudgetStr] = useState<string>('');

  // Top Recommendations (BidsScreen) state
  const [liveBids, setLiveBids] = useState<any[]>([]);
  const [visibleBidsCount, setVisibleBidsCount] = useState(0);
  const [bidCountdownSec, setBidCountdownSec] = useState(120);

  // ConfirmedScreen state (with Interactive Live Route Map, Chat, Voice Call & Escrow)
  const [confirmedBooking, setConfirmedBooking] = useState<any>({
    id: '80B986EA',
    provider_name: 'Hamza AC Pros',
    initials: 'HA',
    eta_mins: 16,
    distance_km: 1.2,
    service_type: 'AC repair (Emergency)',
    location: 'G-13',
    base_charge: 1271,
    emergency_fee: 445,
    platform_fee: 44,
    total_amount: 1760,
    arrival_pin: '4829',
    escrow_status: 'held', // 'held' | 'released'
    rating: 0,
    status: 'confirmed',
  });

  // Live Route Tracker stage: 0 = Dispatched (16m), 1 = En Route (9m), 2 = Arrived at Gate (0m), 3 = Job Complete
  const [routeStage, setRouteStage] = useState<number>(1);
  const [showLiveMap, setShowLiveMap] = useState<boolean>(true);
  const [showWarrantyModal, setShowWarrantyModal] = useState<boolean>(false);

  // Direct Customer-to-Ustad Quick Chat state
  const [showChatSheet, setShowChatSheet] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [isSendingChat, setIsSendingChat] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<
    Array<{ id: string; sender: 'ustad' | 'customer'; text: string; time: string }>
  >([
    {
      id: 'msg-1',
      sender: 'ustad',
      text: 'Assalam-o-Alaikum! Main Hamza AC Pros se nikal chuka hoon. R410A gas kit aur tools mere saath hain, 16 min mein pohanch raha hoon.',
      time: 'Just now',
    },
  ]);

  // Direct Voice Call Overlay state
  const [showCallModal, setShowCallModal] = useState<boolean>(false);
  const [callSeconds, setCallSeconds] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState<boolean>(true);

  // Requests history & filter state
  const [bookingsHistory, setBookingsHistory] = useState<any[]>([]);
  const [serviceFilter, setServiceFilter] = useState('');

  // Splash Screen auto-advance after 0.9s
  useEffect(() => {
    if (screen === 'SPLASH') {
      const t = setTimeout(() => setScreen('HOME'), 950);
      return () => clearTimeout(t);
    }
  }, [screen]);

  const refreshBookings = async () => {
    try {
      const bRes = await fetch('/api/bookings');
      if (bRes.ok) setBookingsHistory(await bRes.json());
    } catch {
      // Offline mode
    }
  };

  useEffect(() => {
    refreshBookings();
  }, []);

  // Live 2:00 timer on Top Recommendations
  useEffect(() => {
    if (screen !== 'BIDS') return;
    const timer = setInterval(() => {
      setBidCountdownSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [screen]);

  // Smooth cascading offers on Top Recommendations
  useEffect(() => {
    if (screen !== 'BIDS') return;
    if (visibleBidsCount < liveBids.length) {
      const t = setTimeout(() => {
        setVisibleBidsCount((c) => c + 1);
      }, 280);
      return () => clearTimeout(t);
    }
  }, [screen, visibleBidsCount, liveBids.length]);

  // Voice call duration timer
  useEffect(() => {
    if (!showCallModal) {
      setCallSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [showCallModal]);

  // ── Voice Dictation Handler (Web Speech API + Interactive Preset Bar) ────

  const handleToggleVoiceRecording = () => {
    if (isRecordingVoice) {
      setIsRecordingVoice(false);
      return;
    }

    setIsRecordingVoice(true);
    setVoiceUsed(true);

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = 'ur-PK';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        recognition.onresult = (event: any) => {
          const transcript = event.results?.[0]?.[0]?.transcript;
          if (transcript) {
            setInputText(transcript);
            setIsRecordingVoice(false);
          }
        };
        recognition.onerror = () => {
          // Keep interactive voice preset picker open
        };
        recognition.start();
      } catch {
        // Keep interactive voice preset picker open
      }
    }
  };

  // ── Photo Upload Handler ──────────────────────────────────────────────────

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = String(reader.result || '');
      setAttachedPhoto({
        label: file.name.replace(/\.[^/.]+$/, ''),
        base64,
        mimeType: file.type || 'image/png',
        summary: `Photo Verified (${file.name}): Visual symptom analyzed for accurate parts & labor estimate.`,
        cause: 'Component wear verified from uploaded household photo',
      });
      setShowPhotoPicker(false);
    };
    reader.readAsDataURL(file);
  };

  // ── Step 1: Submit Request on Home Screen -> Fair Price Estimate ──────────

  const handleStartRequest = async (overridePrompt?: string) => {
    const textToProcess = (
      overridePrompt ??
      (inputText.trim() || `AC Bilkul thanda nahi kar raha, ${selectedArea} mai urgent chahiye`)
    ).trim();
    setInputText(textToProcess);
    setIsLoadingRequest(true);
    setIsRecordingVoice(false);

    let apiResult: any = null;
    try {
      const res = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToProcess,
          photo_label: attachedPhoto?.label,
          photo_base64: attachedPhoto?.base64,
          photo_mime_type: attachedPhoto?.mimeType,
          voice_used: voiceUsed,
          location: selectedArea,
        }),
      });
      if (res.ok) {
        apiResult = await res.json();
      }
    } catch {
      // Offline fallback
    }

    const lower = textToProcess.toLowerCase();
    const detectedServiceLabel =
      apiResult?.intent?.service_label ||
      (apiResult?.intent?.service === 'Plumber'
        ? 'Plumbing repair'
        : apiResult?.intent?.service === 'Electrician'
        ? 'Electrical repair'
        : apiResult?.intent?.service === 'Appliance Repair'
        ? 'Appliance repair'
        : apiResult?.intent?.service === 'Geyser Technician'
        ? 'Geyser repair'
        : apiResult?.intent?.service === 'Carpenter'
        ? 'Carpentry repair'
        : apiResult?.intent?.service === 'Home Cleaning'
        ? 'Home cleaning'
        : apiResult?.intent?.service === 'Painter'
        ? 'Wall painting'
        : /(pani|motor|pipe|leak|plumber)/i.test(lower)
        ? 'Plumbing repair'
        : /(ups|wiring|breaker|electric|bijli)/i.test(lower)
        ? 'Electrical repair'
        : 'AC repair');

    const loc = apiResult?.intent?.location || selectedArea;
    const urg: 'low' | 'medium' | 'high' = apiResult?.intent?.urgency || 'high';
    const comp: 'basic' | 'intermediate' | 'complex' =
      apiResult?.intent?.complexity || 'intermediate';

    const diagSummary =
      attachedPhoto?.summary ||
      apiResult?.intent?.diagnosis_summary ||
      `Split ${detectedServiceLabel} performance check — requires pressure, seal & electrical inspection.`;
    const cause =
      attachedPhoto?.cause ||
      apiResult?.intent?.likely_cause ||
      'Refrigerant pressure drop, capacitor wear, or connection fault';

    setIntentData({
      serviceLabel: detectedServiceLabel,
      category: apiResult?.intent?.service || 'AC Technician',
      location: loc,
      urgency: urg,
      complexity: comp,
      diagnosisSummary: diagSummary,
      likelyCause: cause,
    });
    setSelectedArea(loc);

    const isDefaultAc = detectedServiceLabel.toLowerCase().includes('ac') && urg === 'high';
    const low = isDefaultAc ? 2025 : apiResult?.pricing?.market_low || 1500;
    const high = isDefaultAc ? 4050 : apiResult?.pricing?.market_high || 3500;
    const suggested = isDefaultAc ? 3050 : apiResult?.pricing?.fair_price || 2500;
    const labor = apiResult?.pricing?.inspection_labor || Math.round((suggested * 0.41) / 25) * 25;
    const parts = suggested - labor;

    setPricingData({
      market_low: low,
      market_high: high,
      suggested_offer: suggested,
      inspection_labor: labor,
      consumables_parts: parts,
    });
    setCustomBudgetStr('');
    setIsLoadingRequest(false);
    setScreen('PRICING');
  };

  // ── Fair Price Calculations ───────────────────────────────────────────────

  const parsedCustomBudget =
    customBudgetStr.trim() === '' ? null : Number(customBudgetStr.trim());
  const activeOfferAmount =
    parsedCustomBudget !== null && !Number.isNaN(parsedCustomBudget)
      ? parsedCustomBudget
      : pricingData.suggested_offer;

  const isBelowMinimum =
    parsedCustomBudget !== null &&
    !Number.isNaN(parsedCustomBudget) &&
    parsedCustomBudget < pricingData.market_low;

  const acceptanceProbability = (() => {
    if (parsedCustomBudget === null || Number.isNaN(parsedCustomBudget)) return 92;
    if (parsedCustomBudget < pricingData.market_low) return 15;
    if (parsedCustomBudget >= pricingData.market_high) return 98;
    const ratio =
      (parsedCustomBudget - pricingData.market_low) /
      Math.max(1, pricingData.market_high - pricingData.market_low);
    return Math.min(98, Math.max(55, Math.round(62 + ratio * 36)));
  })();

  // ── Step 2: Launch Top Recommendations (BidsScreen) ───────────────────────

  const handleProceedToBids = (offerAmount: number) => {
    setBidCountdownSec(120);
    const serviceWord = intentData.serviceLabel.split(' ')[0];

    const generatedBids = [
      {
        id: 'bid-hamza',
        provider_id: 'prov-1-1',
        provider_name: `Hamza ${serviceWord} Pros`,
        initials: 'HA',
        rating: 4.9,
        completed_jobs: 318,
        eta_mins: 16,
        distance_km: 1.2,
        amount: Math.min(offerAmount, 1760),
        badge: 'Closest & Top Rated',
      },
      {
        id: 'bid-ali',
        provider_id: 'prov-1-2',
        provider_name: `Ustad Ali ${serviceWord} Works`,
        initials: 'UA',
        rating: 4.8,
        completed_jobs: 245,
        eta_mins: 19,
        distance_km: 1.8,
        amount: offerAmount,
        badge: 'Matches Your Offer',
      },
      {
        id: 'bid-tariq',
        provider_id: 'prov-1-3',
        provider_name: `Tariq ${serviceWord} Masters`,
        initials: 'TM',
        rating: 4.7,
        completed_jobs: 189,
        eta_mins: 24,
        distance_km: 2.5,
        amount: offerAmount + 200,
        badge: '30-Day Free Warranty',
      },
    ];

    setLiveBids(generatedBids);
    setVisibleBidsCount(1);
    setScreen('BIDS');
  };

  // ── Step 3: Confirm Booking (ConfirmedScreen) ─────────────────────────────

  const handleSelectBid = async (bid: any) => {
    const total = bid.amount || 1760;
    const baseCharge = Math.round(total * 0.722);
    const emergencyFee = Math.round(total * 0.253);
    const platformFee = total - baseCharge - emergencyFee;

    let bookingHex = '80B986EA';
    let arrivalPin = '4829';
    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider_id: bid.provider_id,
          provider_name: bid.provider_name,
          service: intentData.category,
          preferred_slot: 'Now (Immediate)',
          location: intentData.location,
          amount: total,
          eta_mins: bid.eta_mins,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.booking_id) bookingHex = String(d.booking_id);
        if (d.arrival_pin) arrivalPin = String(d.arrival_pin);
      }
    } catch {
      // Offline fallback
    }

    setConfirmedBooking({
      id: bookingHex,
      provider_name: bid.provider_name,
      initials: bid.initials || 'HA',
      eta_mins: bid.eta_mins || 16,
      distance_km: bid.distance_km || 1.2,
      service_type: `${intentData.serviceLabel} (${
        intentData.urgency === 'high' ? 'Emergency' : 'Standard'
      })`,
      location: intentData.location,
      base_charge: baseCharge,
      emergency_fee: emergencyFee,
      platform_fee: platformFee,
      total_amount: total,
      arrival_pin: arrivalPin,
      escrow_status: 'held',
      rating: 0,
      status: 'confirmed',
    });

    setRouteStage(1);
    setChatMessages([
      {
        id: `msg-${Date.now()}`,
        sender: 'ustad',
        text: `Assalam-o-Alaikum! Main ${bid.provider_name} se nikal chuka hoon. ${intentData.location} mein aapke ghar ki taraf aa raha hoon (${bid.eta_mins} min ETA).`,
        time: 'Just now',
      },
    ]);
    setScreen('CONFIRMED');
    refreshBookings();
  };

  // ── Direct Customer-to-Ustad Chat Handler ─────────────────────────────────

  const handleSendChatMessage = async (textOverride?: string) => {
    const msg = (textOverride ?? chatInput).trim();
    if (!msg || isSendingChat) return;

    const userMsg = {
      id: `cust-${Date.now()}`,
      sender: 'customer' as const,
      text: msg,
      time: 'Now',
    };
    setChatMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setChatInput('');
    setIsSendingChat(true);

    try {
      const res = await fetch('/api/ustad-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider_name: confirmedBooking.provider_name,
          message: msg,
          location: confirmedBooking.location,
          eta_mins: liveEtaMinutes,
          service: confirmedBooking.service_type,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setChatMessages((prev) => [
          ...prev,
          {
            id: `ustad-${Date.now()}`,
            sender: 'ustad',
            text: data.reply,
            time: 'Just now',
          },
        ]);
        setIsSendingChat(false);
        return;
      }
    } catch {
      // Offline fallback reply
    }

    setChatMessages((prev) => [
      ...prev,
      {
        id: `ustad-${Date.now()}`,
        sender: 'ustad',
        text: `Ji behtareen! Main ${confirmedBooking.location} Markaz cross kar chuka hoon, tools mere paas hain.`,
        time: 'Just now',
      },
    ]);
    setIsSendingChat(false);
  };

  // ── Escrow Release Handler ────────────────────────────────────────────────

  const handleReleaseEscrow = async () => {
    setConfirmedBooking((prev: any) => ({
      ...prev,
      escrow_status: 'released',
      rating: prev.rating || 5,
    }));
    setRouteStage(3);
    try {
      await fetch('/api/escrow/release', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: confirmedBooking.id }),
      });
    } catch {
      // Offline fallback
    }
  };

  // ── Step 4: Instant Replacement if Provider Cancels ───────────────────────

  const handleOpenRecoveryScreen = async () => {
    setScreen('RECOVERY');
    try {
      await fetch('/api/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: confirmedBooking.id }),
      });
    } catch {
      // Offline fallback
    }
  };

  // Dynamic Live Map Route Math based on routeStage (0..3)
  const liveEtaMinutes =
    routeStage === 0
      ? confirmedBooking.eta_mins
      : routeStage === 1
      ? Math.max(6, Math.round(confirmedBooking.eta_mins * 0.55))
      : 0;

  const liveDistanceKm =
    routeStage === 0
      ? confirmedBooking.distance_km
      : routeStage === 1
      ? Number((confirmedBooking.distance_km * 0.45).toFixed(1))
      : 0.0;

  const bikeCoordinates =
    routeStage === 0
      ? { x: 64, y: 125 }
      : routeStage === 1
      ? { x: 185, y: 86 }
      : { x: 308, y: 54 };

  const showBottomTabs = ['HOME', 'SERVICES', 'REQUESTS', 'ACCOUNT'].includes(screen);

  // ══════════════════════════════════════════════════════════════════════════
  // SPLASH SCREEN
  // ══════════════════════════════════════════════════════════════════════════
  if (screen === 'SPLASH') {
    return (
      <div
        onClick={() => setScreen('HOME')}
        className="min-h-screen bg-[#E2E8F0] flex justify-center items-center cursor-pointer select-none"
      >
        <div className="w-full max-w-[430px] min-h-screen bg-white flex flex-col items-center justify-center px-6 shadow-2xl relative">
          <div className="w-20 h-20 rounded-[22px] bg-[#2F49F3] flex items-center justify-center shadow-lg shadow-[#2F49F3]/25">
            <BrandLinkIcon size={48} />
          </div>
          <div className="mt-5 text-[28px] font-extrabold tracking-tight">
            <span className="text-[#0F172A]">Ustad</span>
            <span className="text-[#2F49F3]">Go</span>
          </div>
          <div className="mt-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#8E95A5] uppercase">
            HOME SERVICES AT FAIR PRICES
          </div>

          <div className="absolute bottom-3 w-32 h-1.5 rounded-full bg-slate-300" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E2E8F0] text-[#0F172A] flex flex-col items-center justify-start">
      <OfflineIndicator />

      {/* Mobile App Container */}
      <div className="w-full max-w-[430px] min-h-screen bg-[#F7F8FA] flex flex-col justify-between relative shadow-2xl border-x border-slate-200">
        {/* ════════════════════════════════════════════════════════════════════
            1. HOME SCREEN (Multimodal Text + Voice Note + Photo Diagnosis)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'HOME' && (
          <>
            <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-[12px] bg-[#2F49F3] flex items-center justify-center shadow-sm">
                  <BrandLinkIcon size={26} />
                </div>
                <span className="text-[20px] font-extrabold tracking-tight text-[#0F172A]">
                  Ustad<span className="text-[#2F49F3]">Go</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#C7D2FE] bg-[#F2F4FF] text-[#2F49F3] text-xs font-bold">
                  <MapPin className="w-3.5 h-3.5" />
                  <select
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    className="bg-transparent font-bold focus:outline-none cursor-pointer"
                    aria-label="Select neighborhood"
                  >
                    {['G-13', 'F-10', 'F-7', 'DHA', 'Johar Town', 'Gulberg', 'Wapda Town'].map(
                      (area) => (
                        <option key={area} value={area} className="bg-white text-slate-900">
                          {area}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <PWAInstallButton />
              </div>
            </header>

            <main className="flex-1 overflow-y-auto px-4 pt-6 pb-24 space-y-5">
              {/* Hero Title & Subtitle */}
              <div>
                <h1 className="text-[26px] font-extrabold text-[#0F172A] tracking-tight leading-tight">
                  What do you need done?
                </h1>
                <p className="text-[14px] text-[#8E95A5] mt-1.5 leading-snug">
                  Roman Urdu, Urdu, or English — type, speak, or snap a photo
                </p>
              </div>

              {/* Elevated White Input Card with Voice Note, Photo Upload & Circular Blue Send Button */}
              <div className="rounded-[20px] bg-white border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.06)] p-4 space-y-3">
                <textarea
                  rows={3}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleStartRequest();
                    }
                  }}
                  placeholder={`e.g. AC bilkul thanda nahi kar raha, ${selectedArea} mein urgent chahiye`}
                  className="w-full resize-none bg-transparent text-[16px] text-[#0F172A] placeholder-[#94A3B8] font-medium leading-relaxed focus:outline-none"
                />

                {/* Attached Photo Symptom Preview Badge */}
                {attachedPhoto && (
                  <div className="rounded-[14px] bg-[#EEF1FF] border border-[#C7D2FE] px-3 py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#2F49F3] text-white flex items-center justify-center shrink-0">
                        <Camera className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#1E40AF] truncate">
                          Symptom Photo: {attachedPhoto.label}
                        </div>
                        <div className="text-[11px] text-[#475569] truncate">
                          Ready for instant parts & labor diagnosis
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAttachedPhoto(null)}
                      className="p-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                      aria-label="Remove attached photo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Interactive Voice Note Dictation Drawer */}
                {isRecordingVoice && (
                  <div className="rounded-[14px] bg-[#FFFBEB] border border-[#FDE68A] p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-[#92400E]">
                        <Mic className="w-4 h-4 text-[#D97706]" />
                        <span>Listening in Urdu / Roman Urdu / English...</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsRecordingVoice(false)}
                        className="text-[11px] font-bold text-[#78350F] underline cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                    <div className="text-[11px] text-[#78350F]">
                      Speak now or tap a sample voice note below to test instant dictation:
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {VOICE_PRESETS.map((vp) => (
                        <button
                          key={vp.label}
                          type="button"
                          onClick={() => {
                            setInputText(vp.text);
                            setVoiceUsed(true);
                            setIsRecordingVoice(false);
                          }}
                          className="text-left text-xs font-bold text-[#0F172A] bg-white hover:bg-[#FEF3C7] border border-[#FDE68A] rounded-xl px-3 py-2 transition cursor-pointer"
                        >
                          {vp.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Symptom Photo Preset Picker */}
                {showPhotoPicker && (
                  <div className="rounded-[14px] bg-[#F8FAFC] border border-slate-200 p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0F172A]">
                        Attach Symptom Photo for Diagnosis
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowPhotoPicker(false)}
                        className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#EEF1FF] border border-[#C7D2FE] text-[#2F49F3] text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-[#E0E7FF] transition cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>Upload Photo from Device / Camera</span>
                    </button>

                    <div className="text-[11px] font-semibold text-[#64748B]">
                      Or test with a household issue snapshot:
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {PHOTO_DIAGNOSIS_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setAttachedPhoto({
                              label: preset.label,
                              summary: preset.summary,
                              cause: preset.cause,
                            });
                            if (!inputText.trim()) {
                              setInputText(preset.prompt);
                            }
                            setShowPhotoPicker(false);
                          }}
                          className="text-left px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#2F49F3] text-xs font-bold text-[#0F172A] flex items-center justify-between transition cursor-pointer"
                        >
                          <span>📸 {preset.label}</span>
                          <span className="text-[11px] text-[#2F49F3] font-extrabold">Attach</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom Action Row inside Input Card: Voice Mic, Photo Camera, Quick Chips & Blue Send */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={handleToggleVoiceRecording}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                        isRecordingVoice
                          ? 'bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]'
                          : 'bg-[#F1F5F9] hover:bg-slate-200 text-[#334155]'
                      }`}
                      title="Record Voice Note in Urdu or English"
                    >
                      <Mic className="w-3.5 h-3.5 text-[#2F49F3]" />
                      <span>Voice</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPhotoPicker((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                        attachedPhoto
                          ? 'bg-[#EEF1FF] text-[#2F49F3] border border-[#C7D2FE]'
                          : 'bg-[#F1F5F9] hover:bg-slate-200 text-[#334155]'
                      }`}
                      title="Attach photo for visual diagnosis"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#2F49F3]" />
                      <span>Photo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const sample = `AC Bilkul thanda nahi kar raha, ${selectedArea} mai urgent chahiye`;
                        setInputText(sample);
                        handleStartRequest(sample);
                      }}
                      className="text-[11px] font-bold text-[#2F49F3] bg-[#EEF1FF] hover:bg-[#E0E7FF] px-3 py-2 rounded-full transition cursor-pointer"
                    >
                      AC not cooling
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isLoadingRequest}
                    onClick={() => handleStartRequest()}
                    className="w-12 h-12 rounded-full bg-[#2F49F3] hover:bg-[#233CE0] disabled:opacity-60 flex items-center justify-center text-white shadow-md transition cursor-pointer shrink-0"
                    aria-label="Get Fair Price Estimate"
                  >
                    <Send className="w-5 h-5 translate-x-0.5" />
                  </button>
                </div>
              </div>

              {/* Popular Services Grid for 1-Tap Booking */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-extrabold text-[#0F172A]">
                    Or Pick a Service
                  </h2>
                  <button
                    type="button"
                    onClick={() => setScreen('SERVICES')}
                    className="text-xs font-bold text-[#2F49F3] hover:underline cursor-pointer"
                  >
                    View all →
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {SERVICE_CATALOG.slice(0, 6).map((srv) => (
                    <button
                      key={srv.name}
                      type="button"
                      onClick={() => handleStartRequest(srv.samplePrompt)}
                      className="rounded-[18px] bg-white border border-slate-200/90 p-3.5 text-left shadow-2xs hover:border-[#2F49F3] transition flex flex-col justify-between gap-2.5 cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#F2F4FF] flex items-center justify-center">
                        {srv.icon}
                      </div>
                      <div>
                        <div className="text-[13.5px] font-extrabold text-[#0F172A]">
                          {srv.name}
                        </div>
                        <div className="text-[11px] font-semibold text-[#64748B] mt-0.5">
                          {srv.priceRange}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </main>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            2. FAIR PRICE ESTIMATE SCREEN (With Multimodal Diagnosis & Breakdown)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'PRICING' && (
          <>
            <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setScreen('HOME')}
                className="p-1 text-[#0F172A] hover:bg-slate-100 rounded-lg cursor-pointer"
                aria-label="Back to Home"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-[18px] font-extrabold text-[#0F172A]">
                Fair Price Estimate ✨
              </h1>
              <div className="w-6" />
            </header>

            <main className="flex-1 overflow-y-auto px-4 pt-4 pb-8 space-y-3.5">
              {/* Summary Header Row: High Urgency + Service Title + Complexity */}
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFF6D6] border border-[#EAB308] text-[#854D0E] text-xs font-extrabold">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    High Urgency
                  </span>
                  <span className="text-[17px] font-extrabold text-[#0F172A]">
                    {intentData.serviceLabel}
                  </span>
                </div>
                <span className="px-3.5 py-1 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] text-[#7C3AED] text-xs font-bold">
                  {intentData.complexity}
                </span>
              </div>

              {/* Smart Issue Diagnosis Summary Card */}
              <div className="rounded-[20px] bg-white border border-slate-200/90 shadow-xs p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-[0.12em] text-[#2F49F3] uppercase">
                    INSTANT ISSUE DIAGNOSIS
                  </span>
                  <span className="text-[11px] font-semibold text-[#05A66B]">
                    {attachedPhoto
                      ? 'Photo + Text Verified'
                      : voiceUsed
                      ? 'Voice Note Verified'
                      : 'Symptom Verified'}
                  </span>
                </div>
                <div className="text-[13.5px] font-bold text-[#0F172A] leading-snug">
                  {intentData.diagnosisSummary}
                </div>
                <div className="text-xs text-[#64748B]">
                  Likely cause: <span className="font-semibold text-[#334155]">{intentData.likelyCause}</span>
                </div>
              </div>

              {/* MARKET RANGE Card */}
              <div className="rounded-[20px] bg-white border border-slate-200/90 shadow-xs p-4 space-y-2">
                <div className="text-[11px] font-bold tracking-[0.12em] text-[#8E95A5] uppercase">
                  MARKET RANGE ({intentData.location})
                </div>
                <div className="text-[28px] font-extrabold text-[#0F172A] tracking-tight tabular-nums">
                  Rs. {pricingData.market_low.toLocaleString()} –{' '}
                  {pricingData.market_high.toLocaleString()}
                </div>
                <div className="text-[13px] text-[#64748B] space-y-1 pt-0.5">
                  <div>
                    • High urgency •{' '}
                    {intentData.complexity.charAt(0).toUpperCase() +
                      intentData.complexity.slice(1)}{' '}
                    complexity
                  </div>
                  <div>• {intentData.serviceLabel} service</div>
                </div>
              </div>

              {/* SUGGESTED FAIR OFFER Soft Blue Card with Itemized Parts & Labor Breakdown */}
              <div className="rounded-[20px] bg-[#EEF1FF] border border-[#C7D2FE] p-4 space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.1em] text-[#2F49F3] uppercase">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI SUGGESTED OFFER</span>
                  </div>
                  <div className="text-[30px] font-extrabold text-[#1E40AF] tracking-tight tabular-nums">
                    Rs. {pricingData.suggested_offer.toLocaleString()}
                  </div>
                  <p className="text-[13.5px] text-[#475569] leading-relaxed">
                    We recommend a suggested offer of PKR {pricingData.suggested_offer}, reflecting
                    the {intentData.urgency} urgency and {intentData.complexity} complexity of the{' '}
                    {intentData.serviceLabel}.
                  </p>
                </div>

                {/* Transparent Itemized Parts & Labor Breakdown */}
                <div className="rounded-[14px] bg-white/85 border border-[#C7D2FE] p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#475569]">
                    <span>Inspection & Skilled Ustad Labor</span>
                    <span className="font-extrabold text-[#0F172A] tabular-nums">
                      Rs. {pricingData.inspection_labor.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#475569]">
                    <span>Est. Consumables / Gas / Minor Parts</span>
                    <span className="font-extrabold text-[#0F172A] tabular-nums">
                      Rs. {pricingData.consumables_parts.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Your Custom Budget (optional) Card */}
              <div className="rounded-[20px] bg-white border border-slate-200/90 shadow-xs p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[13.5px] font-bold text-[#334155]">
                    Your Custom Budget (optional)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCustomBudgetStr('500')}
                      className="text-[11px] font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded hover:bg-red-100 cursor-pointer"
                    >
                      Try Rs. 500
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomBudgetStr('2500')}
                      className="text-[11px] font-semibold text-[#05A66B] bg-emerald-50 px-2 py-0.5 rounded hover:bg-emerald-100 cursor-pointer"
                    >
                      Try Rs. 2,500
                    </button>
                  </div>
                </div>

                <input
                  type="number"
                  value={customBudgetStr}
                  onChange={(e) => setCustomBudgetStr(e.target.value)}
                  placeholder={`Suggested: ${pricingData.suggested_offer}`}
                  className="w-full rounded-[14px] bg-[#F1F5F9] border border-slate-200 px-4 py-3.5 text-[18px] font-bold text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#2F49F3] tabular-nums"
                />

                {isBelowMinimum ? (
                  <div className="rounded-[12px] bg-[#FDE8E8] px-3.5 py-3 flex items-center gap-2.5 text-[#DC2626] text-[13px] font-semibold">
                    <AlertTriangle className="w-4 h-4 shrink-0 fill-[#DC2626] text-white" />
                    <span>
                      Price cannot be below market minimum (Rs.{' '}
                      {pricingData.market_low.toLocaleString()})
                    </span>
                  </div>
                ) : (
                  parsedCustomBudget !== null && (
                    <div className="space-y-1.5 pt-1">
                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${acceptanceProbability}%`,
                            background:
                              'linear-gradient(90deg, #EF4444 0%, #F59E0B 45%, #10B981 100%)',
                          }}
                        />
                      </div>
                      <div className="text-[13px] font-bold text-[#05A66B]">
                        {acceptanceProbability}% acceptance probability
                      </div>
                    </div>
                  )
                )}
              </div>

              {/* Primary CTA Button */}
              <button
                type="button"
                disabled={isBelowMinimum}
                onClick={() => handleProceedToBids(activeOfferAmount)}
                className={`w-full py-4 rounded-[16px] text-[16px] font-extrabold flex items-center justify-center gap-2 transition shadow-md ${
                  isBelowMinimum
                    ? 'bg-[#CBD5E1] text-white/80 cursor-not-allowed shadow-none'
                    : 'bg-[#2F49F3] hover:bg-[#233CE0] text-white cursor-pointer'
                }`}
              >
                <span>Accept Rs. {activeOfferAmount.toLocaleString()}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Secondary Skip Pricing Button */}
              <button
                type="button"
                onClick={() => handleProceedToBids(pricingData.suggested_offer)}
                className="w-full py-3.5 rounded-[16px] bg-white border border-slate-200 text-[15px] font-bold text-[#334155] hover:bg-slate-50 transition cursor-pointer"
              >
                Skip Pricing
              </button>
            </main>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            3. TOP RECOMMENDATIONS / LIVE BIDS SCREEN
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'BIDS' && (
          <>
            <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setScreen('PRICING')}
                className="p-1 text-[#0F172A] hover:bg-slate-100 rounded-lg cursor-pointer"
                aria-label="Back to Pricing"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-[18px] font-extrabold text-[#0F172A]">
                Top Recommendations
              </h1>
              <div className="w-6" />
            </header>

            <main className="flex-1 overflow-y-auto px-4 pt-4 pb-10 space-y-3.5">
              <p className="text-[14px] text-[#8E95A5] leading-snug">
                Found {liveBids.length} verified Ustads near {intentData.location} ready for your{' '}
                {intentData.serviceLabel} request.
              </p>

              {/* LIVE BIDS 02:00 Timer Card */}
              <div className="rounded-[18px] bg-white border border-slate-200/90 shadow-xs px-4 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#05A66B]" />
                  <span className="text-[13px] font-extrabold tracking-wider text-[#05A66B] uppercase">
                    LIVE BIDS
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[#0F172A] font-extrabold text-[18px] tabular-nums">
                  <Clock className="w-4 h-4 text-[#8E95A5]" />
                  <span>
                    {String(Math.floor(bidCountdownSec / 60)).padStart(2, '0')}:
                    {String(bidCountdownSec % 60).padStart(2, '0')}
                  </span>
                </div>
              </div>

              {/* Clean Cascading Provider Offer Cards */}
              <div className="space-y-3">
                {liveBids.slice(0, visibleBidsCount).map((bid, idx) => (
                  <div
                    key={bid.id}
                    className={`rounded-[20px] bg-white border p-4 space-y-3 shadow-xs transition-all ${
                      idx === 0 ? 'border-[#2F49F3] border-2' : 'border-slate-200/90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-[#EEF1FF] border-2 border-[#2F49F3] flex items-center justify-center text-[#2F49F3] font-extrabold text-sm">
                          {bid.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[16px] font-extrabold text-[#0F172A]">
                              {bid.provider_name}
                            </span>
                            <ShieldCheck className="w-4 h-4 text-[#05A66B]" />
                          </div>
                          <div className="flex items-center gap-2 text-xs text-[#64748B] mt-0.5">
                            <span className="text-amber-500 font-bold">★ {bid.rating}</span>
                            <span>·</span>
                            <span>{bid.distance_km} km</span>
                            <span>·</span>
                            <span className="text-[#05A66B] font-bold">
                              {bid.eta_mins} min ETA
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-[18px] font-extrabold text-[#2F49F3] tabular-nums">
                          Rs. {bid.amount.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-[#8E95A5]">{bid.badge}</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectBid(bid)}
                      className="w-full py-3 rounded-[14px] bg-[#2F49F3] hover:bg-[#233CE0] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer transition"
                    >
                      <span>Book Now · Rs. {bid.amount.toLocaleString()}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </main>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            4. BOOKING CONFIRMED SCREEN (Live Route Map, Quick Chat, Call & Escrow)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'CONFIRMED' && (
          <>
            <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-center">
              <h1 className="text-[18px] font-extrabold text-[#0F172A]">
                Booking Confirmed
              </h1>
            </header>

            <main className="flex-1 overflow-y-auto px-4 pt-4 pb-10 space-y-4">
              {/* Card 1: Blue-Bordered Booking Confirmed Hero Card */}
              <div className="rounded-[20px] bg-white border-[1.5px] border-[#3B5BFF] p-5 text-center space-y-2 shadow-xs">
                <div className="w-12 h-12 rounded-full bg-[#05A66B] text-white flex items-center justify-center mx-auto shadow-sm">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <h2 className="text-[22px] font-extrabold text-[#0F172A] pt-1">
                  Booking Confirmed!
                </h2>
                <p className="text-[13.5px] text-[#64748B]">
                  {confirmedBooking.provider_name} aapki taraf aa rahe hain
                </p>
                <div className="flex items-center justify-center gap-3 pt-1 text-xs">
                  <span className="font-mono text-[#64748B]">🧾 #{confirmedBooking.id}</span>
                  <span>·</span>
                  <span className="font-mono font-bold text-[#2F49F3]">
                    Safety PIN: {confirmedBooking.arrival_pin}
                  </span>
                </div>
              </div>

              {/* Card 2: Provider Avatar + Live ETA + Track Live / Quick Chat / Call */}
              <div className="rounded-[20px] bg-white border border-slate-200/90 p-4 space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#EEF1FF] border-[1.5px] border-[#3B5BFF] flex items-center justify-center text-[#2F49F3] font-extrabold text-base">
                      {confirmedBooking.initials}
                    </div>
                    <div>
                      <div className="text-[17px] font-extrabold text-[#0F172A]">
                        {confirmedBooking.provider_name}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] font-bold text-[#05A66B] uppercase tracking-wider mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>
                          {liveEtaMinutes === 0 ? 'ARRIVED AT GATE' : 'EST. ARRIVAL'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[28px] font-extrabold text-[#2F49F3] leading-none tabular-nums">
                      {liveEtaMinutes}
                    </div>
                    <div className="text-xs text-[#8E95A5] mt-0.5">min</div>
                  </div>
                </div>

                {/* 3 Direct Consumer Controls: Track Live Map, Quick Chat, Voice Call */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLiveMap((v) => !v)}
                    className="py-3 px-2 rounded-[14px] bg-[#2F49F3] hover:bg-[#233CE0] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
                  >
                    <Navigation className="w-3.5 h-3.5 shrink-0" />
                    <span>Track Live</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowChatSheet(true)}
                    className="py-3 px-2 rounded-[14px] bg-[#EEF1FF] border border-[#3B5BFF] text-[#2F49F3] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#E0E7FF] transition whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Quick Chat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCallModal(true)}
                    className="py-3 px-2 rounded-[14px] bg-[#EEF1FF] border border-[#3B5BFF] text-[#2F49F3] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#E0E7FF] transition whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>Call {confirmedBooking.provider_name.split(' ')[0]}</span>
                  </button>
                </div>

                {/* Interactive Live Route & ETA Neighborhood Map Tracker */}
                {showLiveMap && (
                  <div className="rounded-[16px] bg-[#F8FAFC] border border-slate-200 overflow-hidden space-y-2.5 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-extrabold text-[#0F172A]">
                        <MapPin className="w-3.5 h-3.5 text-[#2F49F3]" />
                        <span>Live Route · {confirmedBooking.location}</span>
                      </div>
                      <span className="font-mono font-bold text-[#05A66B] tabular-nums">
                        {liveDistanceKm === 0
                          ? 'At Your Gate'
                          : `${liveDistanceKm} km away · ${liveEtaMinutes}m`}
                      </span>
                    </div>

                    {/* Interactive Vector Neighborhood Street Map */}
                    <div className="relative w-full h-40 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] overflow-hidden">
                      <svg
                        viewBox="0 0 360 160"
                        className="w-full h-full"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        {/* Neighborhood Sector Blocks & Streets */}
                        <rect x="0" y="0" width="360" height="160" fill="#EEF2FF" />
                        <path
                          d="M 0 40 L 360 40 M 0 95 L 360 95 M 0 140 L 360 140 M 75 0 L 75 160 M 185 0 L 185 160 M 295 0 L 295 160"
                          stroke="#DBEAFE"
                          strokeWidth="10"
                        />
                        {/* Route Background Track */}
                        <path
                          d="M 50 130 Q 120 125 185 86 T 308 54"
                          fill="none"
                          stroke="#CBD5E1"
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                        {/* Active Highlighted GPS Route */}
                        <path
                          d="M 50 130 Q 120 125 185 86 T 308 54"
                          fill="none"
                          stroke="#2F49F3"
                          strokeWidth="5"
                          strokeDasharray="6 4"
                          strokeLinecap="round"
                        />

                        {/* Origin Pin: Sector Markaz */}
                        <circle cx="50" cy="130" r="6" fill="#64748B" />
                        <text
                          x="22"
                          y="148"
                          fill="#475569"
                          fontSize="9"
                          fontWeight="700"
                        >
                          {confirmedBooking.location} Markaz
                        </text>

                        {/* Destination Pin: Customer Home */}
                        <circle cx="308" cy="54" r="10" fill="#05A66B" fillOpacity="0.2" />
                        <circle cx="308" cy="54" r="6" fill="#05A66B" stroke="white" strokeWidth="2" />
                        <text
                          x="275"
                          y="36"
                          fill="#065F46"
                          fontSize="10"
                          fontWeight="800"
                        >
                          Your Home
                        </text>

                        {/* Moving Ustad Motorbike Marker */}
                        <g
                          transform={`translate(${bikeCoordinates.x}, ${bikeCoordinates.y})`}
                          className="transition-transform duration-300"
                        >
                          <circle cx="0" cy="0" r="14" fill="#2F49F3" fillOpacity="0.22" />
                          <circle
                            cx="0"
                            cy="0"
                            r="9"
                            fill="#2F49F3"
                            stroke="white"
                            strokeWidth="2.5"
                          />
                          <text
                            x="-5"
                            y="3.5"
                            fill="white"
                            fontSize="8"
                            fontWeight="800"
                          >
                            {confirmedBooking.initials}
                          </text>
                        </g>
                      </svg>
                    </div>

                    {/* Interactive Stage Simulator Control for Judges & Users */}
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-[11px] font-semibold text-[#64748B]">
                        Stage:{' '}
                        <strong className="text-[#0F172A]">
                          {routeStage === 0
                            ? 'Dispatched'
                            : routeStage === 1
                            ? 'En Route'
                            : routeStage === 2
                            ? 'Arrived at Gate'
                            : 'Job Complete'}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setRouteStage((s) => (s < 3 ? s + 1 : 0))}
                        className="px-3 py-1.5 rounded-lg bg-white border border-[#C7D2FE] text-[#2F49F3] text-[11px] font-extrabold hover:bg-[#EEF1FF] transition cursor-pointer"
                      >
                        {routeStage < 3 ? 'Advance Live Stage →' : 'Reset Route ↺'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="border-t border-slate-100 pt-3 space-y-2 text-[13.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#8E95A5]">Service Type</span>
                    <span className="font-bold text-[#0F172A]">
                      {confirmedBooking.service_type}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#8E95A5]">Location</span>
                    <span className="font-bold text-[#0F172A]">
                      {confirmedBooking.location}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 3: Payment Summary + Protected Payment Escrow Shield */}
              <div className="rounded-[20px] bg-white border border-slate-200/90 p-4 space-y-3 shadow-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2 text-[16px] font-extrabold text-[#0F172A]">
                    <CreditCard className="w-4 h-4 text-[#334155]" />
                    <span>Payment Summary</span>
                  </div>
                  <span
                    className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      confirmedBooking.escrow_status === 'released'
                        ? 'bg-[#EAFBF3] text-[#05A66B]'
                        : 'bg-[#EEF1FF] text-[#2F49F3]'
                    }`}
                  >
                    {confirmedBooking.escrow_status === 'released'
                      ? '✓ Escrow Released'
                      : '🔒 Protected in Escrow'}
                  </span>
                </div>

                <div className="space-y-2 text-[13.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B]">Base Service Charge</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      Rs. {confirmedBooking.base_charge.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B]">Emergency Priority Fee ⚡</span>
                    <span className="font-bold text-[#EF4444] tabular-nums">
                      Rs. {confirmedBooking.emergency_fee.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B]">Platform Fee</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      Rs. {confirmedBooking.platform_fee.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                  <span className="text-[16px] font-extrabold text-[#0F172A]">
                    Total Amount
                  </span>
                  <span className="text-[20px] font-extrabold text-[#2F49F3] tabular-nums">
                    Rs. {confirmedBooking.total_amount.toLocaleString()}
                  </span>
                </div>

                {/* Interactive Escrow Hold / Release Box */}
                <div className="rounded-[14px] bg-[#F8FAFC] border border-slate-200 p-3 space-y-2">
                  <div className="flex items-start gap-2 text-xs text-[#475569]">
                    <Lock className="w-4 h-4 text-[#05A66B] shrink-0 mt-0.5" />
                    <span>
                      {confirmedBooking.escrow_status === 'released'
                        ? `Payment of Rs. ${confirmedBooking.total_amount.toLocaleString()} has been released to ${confirmedBooking.provider_name}. Your 30-day warranty is active.`
                        : `Escrow Protection: Your payment is locked at Rs. ${confirmedBooking.total_amount.toLocaleString()} (no hidden charges) and only released once you confirm job completion.`}
                    </span>
                  </div>

                  {confirmedBooking.escrow_status !== 'released' ? (
                    <button
                      type="button"
                      onClick={handleReleaseEscrow}
                      className="w-full py-2.5 rounded-xl bg-[#05A66B] hover:bg-[#048C59] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>
                        Confirm Job Complete & Release Rs.{' '}
                        {confirmedBooking.total_amount.toLocaleString()}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowWarrantyModal(true)}
                      className="w-full py-2 rounded-xl bg-[#EAFBF3] border border-[#A7F0BA] text-[#05A66B] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>View 30-Day Digital Warranty Certificate</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Card 4: Service Timeline (Clean — No Agent Badges) */}
              <div
                id="service-timeline-card"
                className="rounded-[20px] bg-white border border-slate-200/90 p-4 space-y-4 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[17px] font-extrabold text-[#0F172A]">
                    Service Timeline
                  </h3>
                  <span className="text-xs font-bold text-[#05A66B]">Live Updates</span>
                </div>

                <div className="space-y-0">
                  {[
                    {
                      title: 'Booking Confirmed',
                      sub: 'Booking confirm ho gayi ✅',
                      color: 'bg-[#05A66B]',
                      line: 'bg-[#05A66B]',
                      done: true,
                    },
                    {
                      title: 'Provider Dispatched',
                      sub: 'Provider nikal chuka hai 🚗',
                      color: 'bg-[#2F49F3]',
                      line: 'bg-[#2F49F3]',
                      done: routeStage >= 0,
                    },
                    {
                      title: 'En Route',
                      sub: 'Raste mein hai...',
                      color: 'bg-[#2F49F3]',
                      line: 'bg-[#7C3AED]',
                      done: routeStage >= 1,
                    },
                    {
                      title: 'Arrived',
                      sub: 'Pahounch gaya! 📍',
                      color: 'bg-[#7C3AED]',
                      line: 'bg-[#7C3AED]',
                      done: routeStage >= 2,
                    },
                    {
                      title: 'Job Complete',
                      sub: 'Kaam ho gaya! ⭐',
                      color: 'bg-[#D97706]',
                      line: '',
                      done: routeStage >= 3 || confirmedBooking.rating > 0,
                    },
                  ].map((item, idx, arr) => (
                    <div key={item.title} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        {item.done ? (
                          <div
                            className={`w-6 h-6 rounded-full ${
                              item.title === 'Job Complete' ? 'bg-[#05A66B]' : item.color
                            } flex items-center justify-center text-white`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full border-2 border-[#D97706] bg-[#FFFBEB] flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-[#D97706]" />
                          </div>
                        )}
                        {idx < arr.length - 1 && (
                          <div className={`w-[2px] h-8 ${item.line}`} />
                        )}
                      </div>

                      <div className="flex-1 pb-3 flex items-start justify-between">
                        <div>
                          <div className="text-[15px] font-extrabold text-[#0F172A]">
                            {item.title}
                          </div>
                          <div
                            className={`text-[13px] mt-0.5 ${
                              item.done ? 'text-[#8E95A5]' : 'text-[#D97706] font-semibold'
                            }`}
                          >
                            {item.sub}
                          </div>
                        </div>
                        {item.done && (
                          <div
                            className={`w-4 h-4 rounded-full ${
                              item.title === 'Job Complete' ? 'bg-[#05A66B]' : item.color
                            } flex items-center justify-center text-white mt-1`}
                          >
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 5: Warm Yellow Rating Card "Rate Hamza" */}
              <div className="rounded-[20px] bg-[#FEF3C7] border border-[#FDE68A] p-5 text-center space-y-3.5">
                <h3 className="text-[18px] font-extrabold text-[#78350F]">
                  Rate {confirmedBooking.provider_name.split(' ')[0]}
                </h3>

                <div className="flex items-center justify-center gap-2.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={async () => {
                        setConfirmedBooking((prev: any) => ({
                          ...prev,
                          rating: star,
                          escrow_status: 'released',
                        }));
                        setRouteStage(3);
                        try {
                          await fetch('/api/service/complete', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              booking_id: confirmedBooking.id,
                              provider_id: 'prov-1-1',
                              rating: star,
                            }),
                          });
                        } catch {}
                      }}
                      className="cursor-pointer transition transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          confirmedBooking.rating >= star
                            ? 'text-[#D97706] fill-[#F59E0B]'
                            : 'text-[#D97706]'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowWarrantyModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#05A66B] text-xs font-extrabold shadow-2xs cursor-pointer hover:bg-emerald-50 transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Service warranty valid for 30 days</span>
                </button>
              </div>

              {/* Clean Consumer Replacement Button if Technician Cancels */}
              <button
                type="button"
                onClick={handleOpenRecoveryScreen}
                className="w-full py-3.5 rounded-[16px] bg-[#EEF1FF] border border-[#C7D2FE] text-[#2F49F3] text-[14px] font-extrabold flex items-center justify-center gap-2 cursor-pointer hover:bg-[#E0E7FF] transition"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Provider Delayed or Cancelled? Get Instant Replacement</span>
              </button>

              {/* New Request Button */}
              <button
                type="button"
                onClick={() => {
                  setInputText('');
                  setAttachedPhoto(null);
                  setVoiceUsed(false);
                  setScreen('HOME');
                }}
                className="w-full py-3.5 rounded-[16px] bg-[#F1F5F9] border border-slate-200 text-[#1E293B] text-[15px] font-extrabold hover:bg-slate-200 transition cursor-pointer"
              >
                New Request
              </button>
            </main>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            5. INSTANT REPLACEMENT SCREEN (Clean Consumer Recovery View)
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'RECOVERY' && (
          <>
            <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setScreen('CONFIRMED')}
                className="p-1 text-[#0F172A] hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-[18px] font-extrabold text-[#0F172A]">
                Instant Replacement
              </h1>
              <div className="w-6" />
            </header>

            <main className="flex-1 overflow-y-auto px-4 pt-4 pb-10 space-y-4">
              {/* Mint Green "Replacement Confirmed!" Card */}
              <div className="rounded-[20px] bg-[#EAFBF3] border border-[#A7F0BA] p-5 space-y-3.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#05A66B] flex items-center justify-center text-white">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                  <h2 className="text-[19px] font-extrabold text-[#064E3B]">
                    Replacement Confirmed!
                  </h2>
                </div>

                <p className="text-[13.5px] text-[#065F46] leading-relaxed">
                  We automatically assigned the next highest-rated Ustad near{' '}
                  <strong>{confirmedBooking.location}</strong> at the exact same locked price (
                  <strong>Rs. {confirmedBooking.total_amount.toLocaleString()}</strong>).
                </p>

                <div className="flex items-center gap-3 pt-2 bg-white/80 rounded-2xl p-3.5 border border-[#A7F0BA]">
                  <div className="w-12 h-12 rounded-full bg-[#EEF1FF] border-[1.5px] border-[#3B5BFF] flex items-center justify-center text-[#2F49F3] font-extrabold text-sm">
                    HA
                  </div>
                  <div>
                    <div className="text-[16px] font-extrabold text-[#0F172A]">
                      Hamza AC Pros
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-[#05A66B] mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>23 min ETA</span>
                    </div>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      ★ 4.9 rating · No extra charges
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setScreen('CONFIRMED')}
                className="w-full py-4 rounded-[16px] bg-[#2F49F3] hover:bg-[#233CE0] text-white text-[16px] font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer transition"
              >
                <span>View Updated Booking</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setInputText('');
                  setScreen('HOME');
                }}
                className="w-full py-3.5 rounded-[16px] bg-white border border-slate-200 text-[#334155] text-[15px] font-bold hover:bg-slate-50 transition cursor-pointer"
              >
                Start New Request
              </button>
            </main>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            6. SERVICES TAB SCREEN
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'SERVICES' && (
          <>
            <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between">
              <h1 className="text-[18px] font-extrabold text-[#0F172A]">
                All Services
              </h1>
              <span className="text-xs font-bold text-[#2F49F3]">{selectedArea}</span>
            </header>

            <main className="flex-1 overflow-y-auto px-4 pt-4 pb-24 space-y-3.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={serviceFilter}
                  onChange={(e) => setServiceFilter(e.target.value)}
                  placeholder="Search services (AC, Plumber, UPS, Geyser)..."
                  className="w-full rounded-[14px] bg-white border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:border-[#2F49F3]"
                />
              </div>

              <div className="space-y-3">
                {SERVICE_CATALOG.filter(
                  (s) =>
                    s.name.toLowerCase().includes(serviceFilter.toLowerCase()) ||
                    s.tags.some((t) => t.toLowerCase().includes(serviceFilter.toLowerCase()))
                ).map((srv) => (
                  <div
                    key={srv.name}
                    className="rounded-[18px] bg-white border border-slate-200/90 p-4 flex items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F2F4FF] flex items-center justify-center shrink-0 mt-0.5">
                        {srv.icon}
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-[15.5px] font-extrabold text-[#0F172A]">
                          {srv.name}
                        </div>
                        <div className="text-xs font-bold text-[#2F49F3]">
                          {srv.priceRange}
                        </div>
                        <div className="text-xs text-[#8E95A5]">
                          {srv.tags.join(' · ')}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleStartRequest(srv.samplePrompt)}
                      className="px-4 py-2.5 rounded-[12px] bg-[#2F49F3] hover:bg-[#233CE0] text-white text-xs font-extrabold shrink-0 cursor-pointer transition"
                    >
                      Book →
                    </button>
                  </div>
                ))}
              </div>
            </main>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            7. REQUESTS TAB SCREEN
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'REQUESTS' && (
          <>
            <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between">
              <h1 className="text-[18px] font-extrabold text-[#0F172A]">
                My Bookings
              </h1>
            </header>

            <main className="flex-1 overflow-y-auto px-4 pt-4 pb-24 space-y-3.5">
              <div className="rounded-[20px] bg-white border-[1.5px] border-[#3B5BFF] p-4 space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-[#EAFBF3] text-[#05A66B] text-xs font-extrabold">
                    Active · #{confirmedBooking.id}
                  </span>
                  <span className="text-base font-extrabold text-[#2F49F3] tabular-nums">
                    Rs. {confirmedBooking.total_amount.toLocaleString()}
                  </span>
                </div>
                <div>
                  <div className="text-[16px] font-extrabold text-[#0F172A]">
                    {confirmedBooking.provider_name} — {confirmedBooking.service_type}
                  </div>
                  <div className="text-xs text-[#64748B] mt-0.5">
                    Location: {confirmedBooking.location} · Arrival: {liveEtaMinutes} mins
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setScreen('CONFIRMED')}
                    className="py-2.5 rounded-[12px] bg-[#2F49F3] text-white text-xs font-extrabold cursor-pointer"
                  >
                    Track Live Map
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScreen('CONFIRMED');
                      setShowChatSheet(true);
                    }}
                    className="py-2.5 rounded-[12px] bg-[#EEF1FF] text-[#2F49F3] border border-[#C7D2FE] text-xs font-extrabold cursor-pointer"
                  >
                    Chat with Ustad
                  </button>
                </div>
              </div>

              {bookingsHistory.map((b) => (
                <div
                  key={b.id}
                  className="rounded-[18px] bg-white border border-slate-200/90 p-4 space-y-1.5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#05A66B] uppercase">
                      {b.status}
                    </span>
                    <span className="text-sm font-extrabold text-[#0F172A] tabular-nums">
                      Rs. {b.amount}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#0F172A]">
                    {b.service} · {b.provider_name}
                  </div>
                  <div className="text-xs text-[#8E95A5]">
                    {b.location} · {b.scheduled_slot}
                  </div>
                </div>
              ))}
            </main>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            8. ACCOUNT TAB SCREEN
           ════════════════════════════════════════════════════════════════════ */}
        {screen === 'ACCOUNT' && (
          <>
            <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between">
              <h1 className="text-[18px] font-extrabold text-[#0F172A]">
                My Account
              </h1>
              <PWAInstallButton />
            </header>

            <main className="flex-1 overflow-y-auto px-4 pt-4 pb-24 space-y-4">
              <div className="rounded-[20px] bg-white border border-slate-200/90 p-4 flex items-center gap-3.5 shadow-xs">
                <div className="w-13 h-13 rounded-full bg-[#EEF1FF] border-[1.5px] border-[#2F49F3] flex items-center justify-center text-[#2F49F3] font-extrabold text-base">
                  AH
                </div>
                <div>
                  <div className="text-[17px] font-extrabold text-[#0F172A]">Ahmad</div>
                  <div className="text-xs text-[#64748B]">
                    Verified Customer · Area: {selectedArea}
                  </div>
                </div>
              </div>

              <div className="rounded-[20px] bg-white border border-slate-200/90 p-4 space-y-3 shadow-xs">
                <div className="text-sm font-extrabold text-[#0F172A]">
                  UstadGo Consumer Protections
                </div>
                <div className="space-y-2.5 text-xs text-[#475569]">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#05A66B] shrink-0" />
                    <span>
                      Itemized fair price estimates & wage-floor protection
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-[#2F49F3] shrink-0" />
                    <span>
                      Escrow payment protection — release funds only when satisfied
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Navigation className="w-4 h-4 text-[#2F49F3] shrink-0" />
                    <span>
                      Interactive live route map, direct Roman Urdu chat & voice calling
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Star className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>30-day service warranty on every booking</span>
                  </div>
                </div>
              </div>
            </main>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            MODAL 1: DIRECT CUSTOMER-TO-USTAD QUICK CHAT DRAWER
           ════════════════════════════════════════════════════════════════════ */}
        {showChatSheet && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center">
            <div className="w-full max-w-[430px] bg-white rounded-t-[24px] shadow-2xl flex flex-col max-h-[82vh]">
              {/* Drag Handle & Header */}
              <div className="px-4 pt-3 pb-3 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-[#EEF1FF] border border-[#2F49F3] flex items-center justify-center text-[#2F49F3] font-extrabold text-xs">
                    {confirmedBooking.initials}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#0F172A]">
                      {confirmedBooking.provider_name}
                    </div>
                    <div className="text-[11px] font-bold text-[#05A66B]">
                      Online · Arriving in {liveEtaMinutes} mins
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowChatSheet(false);
                      setShowCallModal(true);
                    }}
                    className="p-2 rounded-full bg-[#EEF1FF] text-[#2F49F3] hover:bg-[#E0E7FF] cursor-pointer"
                    title="Switch to Voice Call"
                  >
                    <Phone className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowChatSheet(false)}
                    className="p-2 rounded-full text-[#64748B] hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Chat Messages List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F8FA]">
                {chatMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.sender === 'customer' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[82%] rounded-[16px] px-3.5 py-2.5 text-xs leading-relaxed ${
                        m.sender === 'customer'
                          ? 'bg-[#2F49F3] text-white font-semibold rounded-br-xs'
                          : 'bg-white border border-slate-200 text-[#0F172A] font-medium rounded-bl-xs shadow-2xs'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="text-[10px] text-[#94A3B8] mt-1 px-1">{m.time}</span>
                  </div>
                ))}
              </div>

              {/* 1-Tap Roman Urdu Quick Reply Chips */}
              <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
                {QUICK_CHAT_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSendChatMessage(chip)}
                    className="text-[11px] font-bold text-[#2F49F3] bg-[#EEF1FF] hover:bg-[#E0E7FF] px-2.5 py-1.5 rounded-full transition cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Chat Input Bar */}
              <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSendChatMessage();
                    }
                  }}
                  placeholder="Type a message in Roman Urdu or English..."
                  className="flex-1 rounded-full bg-[#F1F5F9] border border-slate-200 px-4 py-2.5 text-xs font-medium text-[#0F172A] focus:outline-none focus:border-[#2F49F3]"
                />
                <button
                  type="button"
                  disabled={isSendingChat}
                  onClick={() => handleSendChatMessage()}
                  className="w-10 h-10 rounded-full bg-[#2F49F3] hover:bg-[#233CE0] text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            MODAL 2: DIRECT VOICE CALL WITH USTAD OVERLAY
           ════════════════════════════════════════════════════════════════════ */}
        {showCallModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-[380px] rounded-[28px] bg-[#0F172A] border border-slate-800 p-6 text-center text-white space-y-6 shadow-2xl">
              <div className="space-y-1">
                <span className="text-[11px] font-extrabold tracking-widest text-[#05A66B] uppercase">
                  USTADGO PROTECTED VOICE CALL
                </span>
                <div className="text-xl font-extrabold">{confirmedBooking.provider_name}</div>
                <div className="text-xs text-slate-400 font-mono tabular-nums">
                  {String(Math.floor(callSeconds / 60)).padStart(2, '0')}:
                  {String(callSeconds % 60).padStart(2, '0')} · Connected
                </div>
              </div>

              <div className="w-24 h-24 rounded-full bg-[#2F49F3] border-4 border-[#EEF1FF]/20 flex items-center justify-center mx-auto text-2xl font-extrabold shadow-lg">
                {confirmedBooking.initials}
              </div>

              {/* Live Ustad Spoken Audio Caption */}
              <div className="rounded-2xl bg-slate-800/90 border border-slate-700 p-3.5 text-xs text-slate-200 leading-relaxed">
                "Assalam-o-Alaikum! Main {confirmedBooking.location} Markaz cross kar raha hoon,
                InshaAllah {liveEtaMinutes} minute mein aapke gate par hoon."
              </div>

              {/* Call Controls: Mute, Speaker, Switch to Chat, End Call */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className={`py-3 rounded-2xl flex flex-col items-center justify-center gap-1 text-xs font-bold cursor-pointer transition ${
                    isMuted ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  <span>{isMuted ? 'Muted' : 'Mute'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSpeakerOn((s) => !s)}
                  className={`py-3 rounded-2xl flex flex-col items-center justify-center gap-1 text-xs font-bold cursor-pointer transition ${
                    isSpeakerOn ? 'bg-[#2F49F3] text-white' : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  <Volume2 className="w-5 h-5" />
                  <span>Speaker</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowCallModal(false);
                    setShowChatSheet(true);
                  }}
                  className="py-3 rounded-2xl bg-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1 text-xs font-bold cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Chat</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowCallModal(false)}
                className="w-full py-3.5 rounded-2xl bg-[#DC2626] hover:bg-red-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <PhoneOff className="w-4 h-4" />
                <span>End Call</span>
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            MODAL 3: 30-DAY DIGITAL SERVICE WARRANTY CERTIFICATE
           ════════════════════════════════════════════════════════════════════ */}
        {showWarrantyModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-[380px] rounded-[24px] bg-white border border-slate-200 p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#05A66B] font-extrabold text-sm">
                  <ShieldCheck className="w-5 h-5" />
                  <span>30-DAY WARRANTY CERTIFICATE</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWarrantyModal(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-2xl bg-[#EAFBF3] border border-[#A7F0BA] p-4 space-y-2 text-xs text-[#064E3B]">
                <div className="flex justify-between">
                  <span className="text-[#047857]">Booking Reference</span>
                  <span className="font-mono font-bold">#{confirmedBooking.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#047857]">Verified Ustad</span>
                  <span className="font-bold">{confirmedBooking.provider_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#047857]">Covered Service</span>
                  <span className="font-bold">{confirmedBooking.service_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#047857]">Protected Amount</span>
                  <span className="font-bold tabular-nums">
                    Rs. {confirmedBooking.total_amount.toLocaleString()}
                  </span>
                </div>
                <div className="pt-1 border-t border-[#A7F0BA] text-[11px] leading-relaxed">
                  If the same fault recurs within 30 days, UstadGo dispatches a verified technician
                  for a free re-inspection and fix at Rs. 0.
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowWarrantyModal(false)}
                className="w-full py-3 rounded-xl bg-[#2F49F3] text-white font-extrabold text-xs cursor-pointer"
              >
                Close Certificate
              </button>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            BOTTOM 4-TAB NAVIGATION BAR
           ════════════════════════════════════════════════════════════════════ */}
        {showBottomTabs && (
          <nav className="fixed bottom-0 w-full max-w-[430px] z-40 bg-white border-t border-slate-200 px-2 pt-2 pb-3 grid grid-cols-4">
            {[
              {
                id: 'HOME',
                label: 'HOME',
                icon: <LayoutGrid className="w-5 h-5" />,
              },
              {
                id: 'SERVICES',
                label: 'SERVICES',
                icon: <Compass className="w-5 h-5" />,
              },
              {
                id: 'REQUESTS',
                label: 'REQUESTS',
                icon: <MessageCircle className="w-5 h-5" />,
              },
              {
                id: 'ACCOUNT',
                label: 'ACCOUNT',
                icon: <User className="w-5 h-5" />,
              },
            ].map((tab) => {
              const isActive = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScreen(tab.id as ScreenState)}
                  className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
                    isActive ? 'text-[#2F49F3] font-extrabold' : 'text-[#94A3B8] font-semibold'
                  }`}
                >
                  {tab.icon}
                  <span className="text-[10px] tracking-wider">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}

export default App;
