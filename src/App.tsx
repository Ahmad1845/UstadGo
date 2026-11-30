import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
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
  Settings,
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

const BASE_CHAT_CHIPS = [
  'Gate khula hai, andar aa jayein',
  'Kitni der mein pohanch rahe hain?',
  'Exact location pin bhej di hai',
];

function getServiceChatContext(serviceType: string) {
  const s = serviceType.toLowerCase();
  if (s.includes('plumb') || s.includes('water') || s.includes('pipe')) {
    return {
      tools: 'pipe wrench, mechanical seal aur Teflon tape',
      extraChip: 'Main water valve band kar diya hai',
      arrivedNote: 'Main aapke gate par pohanch gaya hoon, water motor aur pipe line check kar lete hain.',
    };
  }
  if (s.includes('electr') || s.includes('ups') || s.includes('breaker')) {
    return {
      tools: 'digital multimeter, 32A MCB breaker aur insulated toolkit',
      extraChip: 'Main breaker abhi off rakha hai',
      arrivedNote: 'Main gate par hoon! Safety check ke baad DB board aur wiring test karte hain.',
    };
  }
  if (s.includes('appliance') || s.includes('washing') || s.includes('fridge')) {
    return {
      tools: 'drive belt kit, clamp meter aur relay tester',
      extraChip: 'Appliance ka plug nikal diya hai',
      arrivedNote: 'Main gate par pohanch gaya hoon, appliance ko check karke fault batata hoon.',
    };
  }
  if (s.includes('geyser') || s.includes('heater')) {
    return {
      tools: 'thermostat kit, thermocouple aur gas leak detector',
      extraChip: 'Geyser ki gas supply band hai',
      arrivedNote: 'Main gate par hoon! Geyser ka pilot aur thermostat check kar lete hain.',
    };
  }
  if (s.includes('carpent') || s.includes('furniture') || s.includes('door')) {
    return {
      tools: 'cordless drill, wood glue aur hinges/lock kit',
      extraChip: 'Wood polish aur lock bhi check karna hai',
      arrivedNote: 'Main gate par pohanch gaya hoon, door/furniture ka kaam shuru karte hain.',
    };
  }
  if (s.includes('paint') || s.includes('wall')) {
    return {
      tools: 'putty scraper, primer, rollers aur weather-shield samples',
      extraChip: 'Dampness wali wall check karni hai',
      arrivedNote: 'Main gate par hoon! Deewar ki dampness aur paint shade check kar lete hain.',
    };
  }
  if (s.includes('clean') || s.includes('pest') || s.includes('car') || s.includes('garden') || s.includes('security')) {
    return {
      tools: 'complete professional kit aur eco-safe materials',
      extraChip: 'Kaam shuru karne ke liye ghar par available hoon',
      arrivedNote: 'Main aapke gate par pohanch gaya hoon, kaam shuru karne ke liye ready hoon!',
    };
  }
  return {
    tools: 'R410A gas cylinder, digital pressure gauge aur capacitor kit',
    extraChip: 'Gas cylinder aur gauge saath le aana',
    arrivedNote: 'Main gate par pohanch gaya hoon! Indoor aur outdoor AC unit check kar lete hain.',
  };
}

export function App() {
  const [screen, setScreen] = useState<ScreenState>('HOME');
  const [selectedArea, setSelectedArea] = useState('G-13');
  const [showAreaMenu, setShowAreaMenu] = useState(false);
  const areaMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showAreaMenu) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (areaMenuRef.current && !areaMenuRef.current.contains(e.target as Node)) {
        setShowAreaMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showAreaMenu]);

  // Multimodal Home Screen input state
  const [inputText, setInputText] = useState('');
  const [isLoadingRequest, setIsLoadingRequest] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [isTranscribingVoice, setIsTranscribingVoice] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceUsed, setVoiceUsed] = useState(false);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechTranscriptRef = useRef<string>('');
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
  const [matchedProviders, setMatchedProviders] = useState<any[]>([]);
  const [liveBids, setLiveBids] = useState<any[]>([]);
  const [visibleBidsCount, setVisibleBidsCount] = useState(0);
  const [bidCountdownSec, setBidCountdownSec] = useState(120);
  const [replacementProvider, setReplacementProvider] = useState<{
    name: string;
    initials: string;
    eta_mins: number;
    rating: number;
  } | null>(null);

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
  const [routeStage, setRouteStage] = useState<number>(0);
  const [routeProgress, setRouteProgress] = useState<number>(10);
  const [autoSimulateRoute, setAutoSimulateRoute] = useState<boolean>(true);
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);
  const [loadingPhase, setLoadingPhase] = useState<number>(0);
  const announcedMilestonesRef = useRef<Set<string>>(new Set());
  const [showLiveMap, setShowLiveMap] = useState<boolean>(true);
  const [showWarrantyModal, setShowWarrantyModal] = useState<boolean>(false);

  // Direct Customer-to-Ustad Quick Chat state
  const [showChatSheet, setShowChatSheet] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [isSendingChat, setIsSendingChat] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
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
  const [callStatus, setCallStatus] = useState<'ringing' | 'connected'>('ringing');
  const [callCaption, setCallCaption] = useState<string>('');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState<boolean>(true);
  const callAudioRef = useRef<HTMLAudioElement | null>(null);

  // Requests history & filter state
  const [bookingsHistory, setBookingsHistory] = useState<any[]>([]);
  const [serviceFilter, setServiceFilter] = useState('');

  // Account / Profile state
  const [profileName, setProfileName] = useState('Muhammad Ahmad');
  const [profileEmail, setProfileEmail] = useState('ahmad@example.com');
  const [preferredPayment, setPreferredPayment] = useState<
    'JazzCash Escrow' | 'Easypaisa Escrow' | 'NayaPay Escrow' | 'Cash on Verification'
  >('JazzCash Escrow');
  const [savedStreet, setSavedStreet] = useState('Street 14, House 22');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [activeAccountModal, setActiveAccountModal] = useState<
    'personal' | 'payment' | 'addresses' | 'notifications' | null
  >(null);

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

  useEffect(() => {
    if (showChatSheet) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [showChatSheet, chatMessages.length, isSendingChat]);

  // Voice call duration timer & natural Lahori Urdu voice playback
  useEffect(() => {
    if (!showCallModal) {
      setCallSeconds(0);
      setCallStatus('ringing');
      if (callAudioRef.current) {
        callAudioRef.current.pause();
        callAudioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    let cancelled = false;
    setCallStatus('ringing');
    setCallCaption(
      liveEtaMinutes === 0
        ? `Assalam-o-Alaikum bhaijaan! Main ${confirmedBooking.provider_name} bol raha hoon. Gate ke bahar pohanch gaya hoon!`
        : `Assalam-o-Alaikum bhaijaan! Main ${confirmedBooking.provider_name} bol raha hoon. ${confirmedBooking.location} Markaz cross kar raha hoon, ${liveEtaMinutes} min mein gate par hoon!`
    );

    // Subtle phone ringback tone via Web Audio API while connecting
    let ringCtx: AudioContext | null = null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ringCtx = new AudioCtx();
      const osc1 = ringCtx.createOscillator();
      const osc2 = ringCtx.createOscillator();
      const gain = ringCtx.createGain();
      osc1.frequency.value = 440;
      osc2.frequency.value = 480;
      gain.gain.value = 0.035;
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ringCtx.destination);
      osc1.start();
      osc2.start();
      setTimeout(() => {
        try {
          osc1.stop();
          osc2.stop();
          ringCtx?.close();
        } catch {}
      }, 950);
    } catch {}

    const timer = setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);

    const speakUrduNatural = (urduText: string) => {
      if (cancelled || !isSpeakerOn) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /asad/i.test(v.name)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ur') && !/uzma|female|gul/i.test(v.name)) ||
        voices.find((v) => v.lang.toLowerCase() === 'hi-in' && /madhur|male|hemant/i.test(v.name));

      if (!preferred) return; // Never use robotic or female fallback voices for a male Ustad

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(urduText);
        utterance.voice = preferred;
        utterance.lang = preferred.lang;
        utterance.rate = 0.95;
        utterance.pitch = 0.88;
        window.speechSynthesis.speak(utterance);
      } catch {}
    };

    const connectTimer = setTimeout(async () => {
      if (cancelled) return;
      setCallStatus('connected');

      try {
        const res = await fetch('/api/ustad-voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider_name: confirmedBooking.provider_name,
            location: confirmedBooking.location,
            eta_mins: liveEtaMinutes,
            service: confirmedBooking.service_type,
          }),
        });
        if (res.ok && !cancelled) {
          const data = await res.json();
          if (data.roman_text) setCallCaption(data.roman_text);
          if (data.audio_base64 && isSpeakerOn) {
            const audio = new Audio(
              `data:${data.mime_type || 'audio/wav'};base64,${data.audio_base64}`
            );
            callAudioRef.current = audio;
            await audio.play().catch(() => {
              if (data.urdu_text) speakUrduNatural(data.urdu_text);
            });
            return;
          }
          if (data.urdu_text) {
            speakUrduNatural(data.urdu_text);
            return;
          }
        }
      } catch {}

      speakUrduNatural(
        `السلام علیکم بھائی جان! میں ${confirmedBooking.provider_name} بول ریا آں۔ بس ${confirmedBooking.location} مارکیٹ کراس کر کے مین روڈ تے آ گیا واں، انشاءاللہ کجھ منٹاں وچ گیٹ تے پہنچ ریا آں۔`
      );
    }, 1000);

    return () => {
      cancelled = true;
      clearInterval(timer);
      clearTimeout(connectTimer);
      try {
        ringCtx?.close();
      } catch {}
    };
  }, [showCallModal]);

  // Live Request Analysis multi-step progress
  useEffect(() => {
    if (!isLoadingRequest) {
      setLoadingPhase(0);
      return;
    }
    const t = setInterval(() => {
      setLoadingPhase((p) => (p < 2 ? p + 1 : 2));
    }, 550);
    return () => clearInterval(t);
  }, [isLoadingRequest]);

  // Automated Live GPS Route & Proactive Ustad Updates on CONFIRMED screen
  useEffect(() => {
    if (screen !== 'CONFIRMED' || !autoSimulateRoute || routeProgress >= 100) return;
    const timer = setInterval(() => {
      setRouteProgress((prev) => {
        const next = Math.min(100, prev + 2);
        return next;
      });
    }, 450);
    return () => clearInterval(timer);
  }, [screen, autoSimulateRoute, routeProgress]);

  useEffect(() => {
    if (screen !== 'CONFIRMED') return;
    if (routeProgress >= 95 && routeStage < 2) {
      setRouteStage(2);
    } else if (routeProgress >= 20 && routeProgress < 95 && routeStage === 0) {
      setRouteStage(1);
    }

    const pushAutoUstadMsg = (key: string, text: string) => {
      if (announcedMilestonesRef.current.has(key)) return;
      announcedMilestonesRef.current.add(key);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `auto-${key}-${Date.now()}`,
          sender: 'ustad',
          text,
          time: 'Live',
        },
      ]);
      if (!showChatSheet) {
        setUnreadChatCount((c) => c + 1);
      }
    };

    const serviceCtx = getServiceChatContext(confirmedBooking.service_type);

    if (routeProgress >= 20 && routeProgress < 55) {
      pushAutoUstadMsg(
        'en_route',
        `Main ${confirmedBooking.location} Markaz se nikal kar main boulevard par aa gaya hoon, traffic clear hai.`
      );
    } else if (routeProgress >= 55 && routeProgress < 95) {
      pushAutoUstadMsg(
        'halfway',
        `Bas aadha rasta reh gaya hai! Mere paas ${serviceCtx.tools} sab ready hai.`
      );
    } else if (routeProgress >= 95) {
      pushAutoUstadMsg(
        'arrived',
        `${serviceCtx.arrivedNote} Safety PIN ${confirmedBooking.arrival_pin} check kar lein.`
      );
    }
  }, [
    screen,
    routeProgress,
    routeStage,
    confirmedBooking.location,
    confirmedBooking.arrival_pin,
    confirmedBooking.service_type,
    showChatSheet,
  ]);

  // ── Voice Dictation Handler (MediaRecorder + Gemini + Web Speech API) ────

  useEffect(() => {
    if (!isRecordingVoice) {
      setVoiceSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setVoiceSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRecordingVoice]);

  const stopVoiceRecording = () => {
    setIsRecordingVoice(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    } else if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  };

  const blobToWavBase64 = async (
    blob: Blob
  ): Promise<{ base64: string; mimeType: string }> => {
    try {
      const arrayBuf = await blob.arrayBuffer();
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      await ctx.close();

      const samples = decoded.getChannelData(0);
      const sampleRate = decoded.sampleRate;
      const wavBuffer = new ArrayBuffer(44 + samples.length * 2);
      const view = new DataView(wavBuffer);

      const writeStr = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) {
          view.setUint8(offset + i, str.charCodeAt(i));
        }
      };

      writeStr(0, 'RIFF');
      view.setUint32(4, 36 + samples.length * 2, true);
      writeStr(8, 'WAVE');
      writeStr(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, 'data');
      view.setUint32(40, samples.length * 2, true);

      let offset = 44;
      for (let i = 0; i < samples.length; i++) {
        const s = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }

      const wavBlob = new Blob([wavBuffer], { type: 'audio/wav' });
      const base64: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(wavBlob);
      });
      return { base64, mimeType: 'audio/wav' };
    } catch {
      const base64: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      return { base64, mimeType: (blob.type || 'audio/webm').split(';')[0] };
    }
  };

  const handleToggleVoiceRecording = async () => {
    if (isRecordingVoice) {
      stopVoiceRecording();
      return;
    }

    setVoiceError(null);
    setIsRecordingVoice(true);
    setVoiceUsed(true);
    speechTranscriptRef.current = '';
    audioChunksRef.current = [];

    // 1. Start live Web Speech API for instant interim captions (when supported)
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-PK';
        recognition.interimResults = true;
        recognition.continuous = true;
        recognition.maxAlternatives = 1;
        recognition.onresult = (event: any) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i++) {
            combined += event.results[i][0].transcript + ' ';
          }
          const clean = combined.trim();
          if (clean) {
            speechTranscriptRef.current = clean;
            setInputText(clean);
          }
        };
        recognition.onerror = () => {
          // MediaRecorder + Gemini transcription handles fallback cleanly
        };
        recognition.start();
        recognitionRef.current = recognition;
      } catch {
        // MediaRecorder + Gemini transcription handles fallback cleanly
      }
    }

    // 2. Capture real microphone audio for Gemini 4 Hydrogen transcription
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
        const recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
          mediaRecorderRef.current = null;

          // If SpeechRecognition already captured a clear transcript, keep it
          if (speechTranscriptRef.current.trim().length > 2) {
            return;
          }

          const chunks = audioChunksRef.current;
          if (chunks.length === 0) return;

          const audioBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          if (audioBlob.size < 400) return;

          setIsTranscribingVoice(true);
          try {
            const { base64, mimeType: finalMime } = await blobToWavBase64(audioBlob);

            const res = await fetch('/api/voice-transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audio_base64: base64,
                mime_type: finalMime,
              }),
            });

            if (res.ok) {
              const data = await res.json();
              if (data.transcript) {
                setInputText(data.transcript);
              } else {
                setVoiceError('Could not hear clearly — try speaking closer or tap a sample.');
              }
            } else {
              setVoiceError('Voice transcription failed — please try again or tap a sample.');
            }
          } catch {
            setVoiceError('Could not transcribe audio — tap a sample below or type.');
          } finally {
            setIsTranscribingVoice(false);
          }
        };

        recorder.start();
        mediaRecorderRef.current = recorder;
      } catch (err: any) {
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          setVoiceError('Microphone permission denied. Allow mic access or tap a sample below.');
        } else if (err?.name === 'NotFoundError') {
          setVoiceError('No microphone detected. Tap a sample voice note below.');
        } else {
          setVoiceError('Mic unavailable — tap a sample voice note below.');
        }
      }
    } else if (!SpeechRecognition) {
      setVoiceError('Voice recording is not supported in this browser — tap a sample below.');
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
    const fallbackCategory = /\b(pc|computer|laptop|desktop|cpu|monitor|washing machine|fridge|microwave|oven|appliance|cooler|dispenser)\b/i.test(lower)
      ? 'Appliance Repair'
      : /\b(fan|pankha|ups|wiring|breaker|switch|socket|light|bulb|electric|bijli)\b/i.test(lower)
      ? 'Electrician'
      : /\b(pani|motor|pipe|leak|plumber|toti|tap|sink|washroom|drain)\b/i.test(lower)
      ? 'Plumber'
      : /\b(geyser|heater|thermostat|pilot)\b/i.test(lower)
      ? 'Geyser Technician'
      : /\b(carpenter|wood|furniture|door|lock|darwaza)\b/i.test(lower)
      ? 'Carpenter'
      : /\b(paint|rang|wall|damp)\b/i.test(lower)
      ? 'Painter'
      : /\b(clean|safai|sofa|carpet)\b/i.test(lower)
      ? 'Home Cleaning'
      : 'AC Technician';

    const detectedCategory = apiResult?.intent?.service || fallbackCategory;
    const detectedServiceLabel =
      apiResult?.intent?.service_label ||
      (detectedCategory === 'Plumber'
        ? 'Plumbing repair'
        : detectedCategory === 'Electrician'
        ? 'Electrical repair'
        : detectedCategory === 'Appliance Repair'
        ? 'Appliance repair'
        : detectedCategory === 'Geyser Technician'
        ? 'Geyser repair'
        : detectedCategory === 'Carpenter'
        ? 'Carpentry repair'
        : detectedCategory === 'Home Cleaning'
        ? 'Home cleaning'
        : detectedCategory === 'Painter'
        ? 'Wall painting'
        : 'AC repair');

    const loc = apiResult?.intent?.location || selectedArea;
    const urg: 'low' | 'medium' | 'high' = apiResult?.intent?.urgency || 'medium';
    const comp: 'basic' | 'intermediate' | 'complex' =
      apiResult?.intent?.complexity || 'intermediate';

    const diagSummary =
      attachedPhoto?.summary ||
      apiResult?.intent?.diagnosis_summary ||
      `${detectedServiceLabel} inspection — technician will diagnose fault and check components on site.`;
    const cause =
      attachedPhoto?.cause ||
      apiResult?.intent?.likely_cause ||
      'Component wear, loose connection, or power/seal fault';

    setIntentData({
      serviceLabel: detectedServiceLabel,
      category: detectedCategory,
      location: loc,
      urgency: urg,
      complexity: comp,
      diagnosisSummary: diagSummary,
      likelyCause: cause,
    });
    setSelectedArea(loc);
    setMatchedProviders(Array.isArray(apiResult?.providers) ? apiResult.providers : []);

    const low = apiResult?.pricing?.market_low || 1000;
    const high = apiResult?.pricing?.market_high || 2800;
    const suggested = apiResult?.pricing?.fair_price || 1850;
    const labor = apiResult?.pricing?.inspection_labor || Math.round((suggested * 0.45) / 25) * 25;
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
    const getInitials = (name: string) =>
      name
        .replace(/^Ustad\s+/i, '')
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'UG';

    const badges = [
      'Closest & Top Rated',
      'Matches Your Offer',
      '30-Day Free Warranty',
      'Verified Specialist',
    ];

    const generatedBids =
      matchedProviders.length > 0
        ? matchedProviders.slice(0, 4).map((p: any, idx: number) => {
            const bidAmount =
              idx === 0
                ? Math.max(pricingData.market_low, Math.round((offerAmount * 0.92) / 50) * 50)
                : idx === 1
                ? offerAmount
                : Math.min(pricingData.market_high, offerAmount + idx * 150);
            return {
              id: `bid-${p.id}`,
              provider_id: p.id,
              provider_name: p.name,
              initials: getInitials(p.name),
              rating: p.rating,
              completed_jobs: p.completed_jobs,
              eta_mins: p.eta_mins,
              distance_km: p.distance_km,
              amount: bidAmount,
              badge: badges[idx % badges.length],
            };
          })
        : [
            {
              id: 'bid-1',
              provider_id: 'prov-dyn-1',
              provider_name: `Ustad Bilal ${intentData.category.split(' ')[0]} Pros`,
              initials: 'UB',
              rating: 4.9,
              completed_jobs: 280,
              eta_mins: 15,
              distance_km: 1.1,
              amount: Math.max(pricingData.market_low, Math.round((offerAmount * 0.92) / 50) * 50),
              badge: 'Closest & Top Rated',
            },
            {
              id: 'bid-2',
              provider_id: 'prov-dyn-2',
              provider_name: `Ustad Tariq ${intentData.category.split(' ')[0]} Works`,
              initials: 'UT',
              rating: 4.8,
              completed_jobs: 215,
              eta_mins: 20,
              distance_km: 1.8,
              amount: offerAmount,
              badge: 'Matches Your Offer',
            },
            {
              id: 'bid-3',
              provider_id: 'prov-dyn-3',
              provider_name: `Ustad Kamran ${intentData.category.split(' ')[0]} Experts`,
              initials: 'UK',
              rating: 4.7,
              completed_jobs: 164,
              eta_mins: 25,
              distance_km: 2.4,
              amount: Math.min(pricingData.market_high, offerAmount + 200),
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

    setRouteStage(0);
    setRouteProgress(4);
    setAutoSimulateRoute(true);
    setUnreadChatCount(0);
    announcedMilestonesRef.current.clear();
    const serviceCtx = getServiceChatContext(intentData.serviceLabel);
    setChatMessages([
      {
        id: `msg-${Date.now()}`,
        sender: 'ustad',
        text: `Assalam-o-Alaikum! Main ${bid.provider_name} se nikal chuka hoon (${intentData.serviceLabel}). Mere paas ${serviceCtx.tools} saath hai, ${bid.eta_mins} min mein ${intentData.location} pohanch raha hoon.`,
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
          issue_summary: intentData.diagnosisSummary,
          chat_history: chatMessages.slice(-4),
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

    const serviceCtx = getServiceChatContext(confirmedBooking.service_type);
    setChatMessages((prev) => [
      ...prev,
      {
        id: `ustad-${Date.now()}`,
        sender: 'ustad',
        text: `Ji behtareen! Main ${confirmedBooking.location} Markaz cross kar chuka hoon, ${serviceCtx.tools} mere paas hain.`,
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
    const nextLocal =
      matchedProviders.find((p: any) => p.name !== confirmedBooking.provider_name) ||
      matchedProviders[0];
    const getInit = (name: string) =>
      name
        .replace(/^Ustad\s+/i, '')
        .split(' ')
        .map((w: string) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'UG';

    if (nextLocal) {
      setReplacementProvider({
        name: nextLocal.name,
        initials: getInit(nextLocal.name),
        eta_mins: nextLocal.eta_mins,
        rating: nextLocal.rating,
      });
    }
    setScreen('RECOVERY');
    try {
      const res = await fetch('/api/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id: confirmedBooking.id,
          service: intentData.category,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const rep = data.replacement_provider;
        if (rep?.name) {
          const initials = getInit(rep.name);
          setReplacementProvider({
            name: rep.name,
            initials,
            eta_mins: rep.eta_mins || 18,
            rating: rep.rating || 4.9,
          });
          setConfirmedBooking((prev: any) => ({
            ...prev,
            provider_name: rep.name,
            initials,
            eta_mins: rep.eta_mins || prev.eta_mins,
            distance_km: rep.distance_km || prev.distance_km,
          }));
        }
      }
    } catch {
      // Offline fallback
    }
  };

  // Dynamic Live Map Route Math based on continuous routeProgress (0..100)
  const routeRatio = Math.min(1, Math.max(0, routeProgress / 100));
  const liveEtaMinutes =
    routeStage >= 2 || routeProgress >= 95
      ? 0
      : Math.max(1, Math.ceil(confirmedBooking.eta_mins * (1 - routeRatio)));

  const liveDistanceKm =
    routeStage >= 2 || routeProgress >= 95
      ? 0.0
      : Number((confirmedBooking.distance_km * (1 - routeRatio)).toFixed(1));

  // Street-following polyline route (Markaz -> Service Rd -> Main Blvd -> Chowk -> St 14 -> Home)
  const routeWaypoints = [
    { x: 52, y: 150 },
    { x: 122, y: 150 },
    { x: 122, y: 102 },
    { x: 236, y: 102 },
    { x: 236, y: 54 },
    { x: 306, y: 54 },
  ];

  const { bikeCoordinates, traveledPoints, remainingPoints, turnInstruction } = (() => {
    const segLengths: number[] = [];
    let totalLen = 0;
    for (let i = 0; i < routeWaypoints.length - 1; i++) {
      const dx = routeWaypoints[i + 1].x - routeWaypoints[i].x;
      const dy = routeWaypoints[i + 1].y - routeWaypoints[i].y;
      const len = Math.hypot(dx, dy);
      segLengths.push(len);
      totalLen += len;
    }

    let targetDist = routeRatio * totalLen;
    let pos = routeWaypoints[0];
    const traveled: Array<{ x: number; y: number }> = [routeWaypoints[0]];
    const remaining: Array<{ x: number; y: number }> = [];
    let found = false;

    for (let i = 0; i < segLengths.length; i++) {
      const p1 = routeWaypoints[i];
      const p2 = routeWaypoints[i + 1];
      const segLen = segLengths[i];

      if (!found && targetDist <= segLen) {
        const u = segLen > 0 ? targetDist / segLen : 0;
        pos = {
          x: Math.round(p1.x + (p2.x - p1.x) * u),
          y: Math.round(p1.y + (p2.y - p1.y) * u),
        };
        traveled.push(pos);
        remaining.push(pos);
        remaining.push(p2);
        found = true;
      } else if (!found) {
        targetDist -= segLen;
        traveled.push(p2);
      } else {
        remaining.push(p2);
      }
    }

    if (!found) {
      pos = routeWaypoints[routeWaypoints.length - 1];
      remaining.push(pos);
    }

    const instruction =
      routeProgress >= 95
        ? 'Arrived at Your Gate'
        : routeProgress >= 75
        ? 'Turning onto Street 14'
        : routeProgress >= 48
        ? 'Crossing Sector Chowk'
        : routeProgress >= 22
        ? 'Heading along Main Blvd'
        : `Leaving ${confirmedBooking.location} Markaz`;

    return {
      bikeCoordinates: pos,
      traveledPoints: traveled.map((p) => `${p.x},${p.y}`).join(' '),
      remainingPoints: remaining.map((p) => `${p.x},${p.y}`).join(' '),
      turnInstruction: instruction,
    };
  })();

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
          <img
            src="/ustadgo-wordmark.png"
            alt="UstadGo"
            className="h-16 w-auto object-contain"
          />
          <div className="mt-3 text-[11px] font-semibold tracking-[0.22em] text-[#8E95A5] uppercase">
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
              <div className="flex items-center">
                <img
                  src="/ustadgo-wordmark-sm.png"
                  alt="UstadGo"
                  className="h-9 w-auto object-contain"
                />
              </div>

              <div className="flex items-center gap-2">
                <div ref={areaMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setShowAreaMenu((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#C7D2FE] bg-[#F2F4FF] hover:bg-[#E0E7FF] text-[#2F49F3] text-xs font-bold transition cursor-pointer"
                    aria-label="Select neighborhood"
                    aria-expanded={showAreaMenu}
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{selectedArea}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        showAreaMenu ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showAreaMenu && (
                    <div className="absolute right-0 mt-2 w-44 rounded-[18px] bg-white border border-[#C7D2FE] shadow-[0_12px_32px_rgba(15,23,42,0.12)] p-1.5 z-50">
                      <div className="px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-[#8E95A5] uppercase">
                        Select Sector
                      </div>
                      {['G-13', 'F-10', 'F-7', 'DHA', 'Johar Town', 'Gulberg', 'Wapda Town'].map(
                        (area) => {
                          const isSelected = selectedArea === area;
                          return (
                            <button
                              key={area}
                              type="button"
                              onClick={() => {
                                setSelectedArea(area);
                                setShowAreaMenu(false);
                              }}
                              className={`w-full px-3 py-2 rounded-[12px] text-left text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                                isSelected
                                  ? 'bg-[#EEF1FF] text-[#2F49F3]'
                                  : 'text-[#0F172A] hover:bg-[#F7F8FA]'
                              }`}
                            >
                              <span>{area}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-[#2F49F3] stroke-[2.5]" />}
                            </button>
                          );
                        }
                      )}
                    </div>
                  )}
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

                {/* Interactive Voice Recording & Transcribing Panel */}
                {(isRecordingVoice || isTranscribingVoice || voiceError) && (
                  <div className="rounded-[14px] bg-[#FFFBEB] border border-[#FDE68A] p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-[#92400E]">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            isTranscribingVoice
                              ? 'bg-[#2F49F3] animate-ping'
                              : isRecordingVoice
                              ? 'bg-[#DC2626] animate-pulse'
                              : 'bg-[#D97706]'
                          }`}
                        />
                        <span>
                          {isTranscribingVoice
                            ? 'Transcribing Urdu / English...'
                            : isRecordingVoice
                            ? `Listening (${String(Math.floor(voiceSeconds / 60)).padStart(2, '0')}:${String(
                                voiceSeconds % 60
                              ).padStart(2, '0')})`
                            : 'Voice Note'}
                        </span>
                      </div>

                      {isRecordingVoice ? (
                        <button
                          type="button"
                          onClick={stopVoiceRecording}
                          className="px-2.5 py-1 rounded-lg bg-[#DC2626] text-white text-[11px] font-extrabold cursor-pointer hover:bg-red-700 transition"
                        >
                          Stop & Transcribe
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setVoiceError(null)}
                          className="text-[11px] font-bold text-[#78350F] underline cursor-pointer"
                        >
                          Close
                        </button>
                      )}
                    </div>

                    {isRecordingVoice && (
                      <div className="flex items-center gap-1 h-4 px-1">
                        {[10, 16, 8, 14, 18, 12, 16, 9, 15, 11, 17, 10].map((h, i) => (
                          <span
                            key={i}
                            className="w-1 rounded-full bg-[#D97706] animate-pulse"
                            style={{
                              height: `${h}px`,
                              animationDelay: `${i * 75}ms`,
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {voiceError && (
                      <div className="text-[11px] font-semibold text-[#DC2626]">
                        {voiceError}
                      </div>
                    )}

                    <div className="text-[11px] text-[#78350F]">
                      Speak in Urdu, Roman Urdu, or English — or tap a sample voice note:
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {VOICE_PRESETS.map((vp) => (
                        <button
                          key={vp.label}
                          type="button"
                          onClick={() => {
                            stopVoiceRecording();
                            setVoiceError(null);
                            setInputText(vp.text);
                            setVoiceUsed(true);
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
                    <Send className="w-5 h-5 -translate-x-[1px] translate-y-[1px]" />
                  </button>
                </div>

                {/* Live Consumer Progress Indicator while checking rates & Ustads */}
                {isLoadingRequest && (
                  <div className="rounded-[14px] bg-[#EEF1FF] border border-[#C7D2FE] px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1E40AF]">
                      <span className="w-2 h-2 rounded-full bg-[#2F49F3] animate-ping" />
                      <span>
                        {loadingPhase === 0
                          ? 'Analyzing your issue & symptoms...'
                          : loadingPhase === 1
                          ? `Checking fair rates in ${selectedArea}...`
                          : 'Finding top-rated Ustads nearby...'}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#2F49F3]">
                      {loadingPhase === 0 ? '33%' : loadingPhase === 1 ? '68%' : '95%'}
                    </span>
                  </div>
                )}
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
              {/* Summary Header Row: Dynamic Urgency + Service Title + Complexity */}
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs font-extrabold ${
                      intentData.urgency === 'high'
                        ? 'bg-[#FFF6D6] border-[#EAB308] text-[#854D0E]'
                        : intentData.urgency === 'medium'
                        ? 'bg-[#EEF1FF] border-[#C7D2FE] text-[#2F49F3]'
                        : 'bg-[#EAFBF3] border-[#A7F0BA] text-[#05A66B]'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    {intentData.urgency === 'high'
                      ? 'High Urgency'
                      : intentData.urgency === 'medium'
                      ? 'Standard Urgency'
                      : 'Flexible'}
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
                    •{' '}
                    {intentData.urgency.charAt(0).toUpperCase() + intentData.urgency.slice(1)}{' '}
                    urgency •{' '}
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
                    <span>
                      {intentData.category === 'AC Technician' ||
                      intentData.category === 'Geyser Technician'
                        ? 'Est. Consumables / Gas / Minor Parts'
                        : 'Est. Spare Parts / Materials'}
                    </span>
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
                    onClick={() => {
                      setUnreadChatCount(0);
                      setShowChatSheet(true);
                    }}
                    className="relative py-3 px-2 rounded-[14px] bg-[#EEF1FF] border border-[#3B5BFF] text-[#2F49F3] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#E0E7FF] transition whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Quick Chat</span>
                    {unreadChatCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#05A66B] text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs">
                        {unreadChatCount}
                      </span>
                    )}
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
                        {autoSimulateRoute && routeProgress < 100 && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#EAFBF3] text-[#05A66B] text-[9px] font-extrabold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#05A66B] animate-pulse" />
                            LIVE
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-bold text-[#05A66B] tabular-nums">
                        {liveDistanceKm === 0
                          ? 'At Your Gate'
                          : `${liveDistanceKm} km away · ${liveEtaMinutes}m`}
                      </span>
                    </div>

                    {/* Smooth Route Progress Bar */}
                    <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2F49F3] transition-all duration-300"
                        style={{ width: `${routeProgress}%` }}
                      />
                    </div>

                    {/* Interactive Vector Neighborhood Street Map */}
                    <div className="relative w-full h-48 rounded-2xl bg-[#EEF2F7] border border-slate-200 overflow-hidden shadow-inner">
                      {/* Floating Turn-by-Turn GPS Pill */}
                      <div className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs border border-slate-200/90 shadow-xs text-[10.5px] font-extrabold text-[#0F172A]">
                        <Navigation className="w-3 h-3 text-[#2F49F3]" />
                        <span>{turnInstruction}</span>
                      </div>

                      <svg
                        viewBox="0 0 360 192"
                        className="w-full h-full"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        {/* Base Map Land */}
                        <rect x="0" y="0" width="360" height="192" fill="#EEF2F6" />

                        {/* Greenbelts & Sector Park */}
                        <rect x="136" y="16" width="84" height="66" rx="10" fill="#D1FAE5" />
                        <circle cx="155" cy="34" r="6" fill="#A7F3D0" />
                        <circle cx="198" cy="30" r="7" fill="#A7F3D0" />
                        <circle cx="176" cy="58" r="8" fill="#A7F3D0" />
                        <text
                          x="156"
                          y="74"
                          fill="#047857"
                          fontSize="7.5"
                          fontWeight="700"
                          letterSpacing="0.4"
                        >
                          Sector Park
                        </text>

                        {/* Commercial Markaz Plaza Footprints */}
                        <rect x="18" y="118" width="86" height="58" rx="8" fill="#FEF3C7" fillOpacity="0.65" />
                        <rect x="26" y="126" width="22" height="14" rx="2" fill="#FDE68A" />
                        <rect x="54" y="126" width="26" height="14" rx="2" fill="#FDE68A" />
                        <rect x="26" y="158" width="34" height="12" rx="2" fill="#FDE68A" />

                        {/* Residential Block Building Footprints */}
                        <g fill="#E2E8F0">
                          <rect x="20" y="20" width="34" height="18" rx="3" />
                          <rect x="64" y="20" width="42" height="18" rx="3" />
                          <rect x="20" y="50" width="44" height="22" rx="3" />
                          <rect x="74" y="50" width="32" height="22" rx="3" />
                          <rect x="254" y="18" width="28" height="18" rx="3" />
                          <rect x="292" y="18" width="46" height="18" rx="3" />
                          <rect x="254" y="68" width="38" height="16" rx="3" />
                          <rect x="302" y="68" width="36" height="16" rx="3" />
                          <rect x="138" y="120" width="36" height="20" rx="3" />
                          <rect x="184" y="120" width="36" height="20" rx="3" />
                          <rect x="254" y="120" width="42" height="22" rx="3" />
                          <rect x="306" y="120" width="34" height="22" rx="3" />
                        </g>

                        {/* Secondary Streets (Casings + White Fill) */}
                        <path
                          d="M 0 54 L 360 54 M 0 150 L 360 150 M 122 0 L 122 192 M 236 0 L 236 192 M 306 0 L 306 192"
                          fill="none"
                          stroke="#CBD5E1"
                          strokeWidth="12"
                        />
                        <path
                          d="M 0 54 L 360 54 M 0 150 L 360 150 M 122 0 L 122 192 M 236 0 L 236 192 M 306 0 L 306 192"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="9.5"
                        />

                        {/* Main Boulevard (Wider Arterial Road + Dashed Centerline) */}
                        <path
                          d="M 0 102 L 360 102"
                          fill="none"
                          stroke="#CBD5E1"
                          strokeWidth="18"
                        />
                        <path
                          d="M 0 102 L 360 102"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="15"
                        />
                        <path
                          d="M 0 102 L 360 102"
                          fill="none"
                          stroke="#E2E8F0"
                          strokeWidth="1.2"
                          strokeDasharray="6 6"
                        />

                        {/* Sector Chowk Roundabout */}
                        <circle cx="180" cy="102" r="14" fill="#CBD5E1" />
                        <circle cx="180" cy="102" r="12" fill="#FFFFFF" />
                        <circle cx="180" cy="102" r="5.5" fill="#A7F3D0" stroke="#6EE7B7" strokeWidth="1" />

                        {/* Subtle Street Labels */}
                        <text x="16" y="96" fill="#64748B" fontSize="7.5" fontWeight="700">
                          MAIN BLVD
                        </text>
                        <text x="248" y="47" fill="#64748B" fontSize="7" fontWeight="700">
                          STREET 14
                        </text>
                        <text x="130" y="164" fill="#64748B" fontSize="7" fontWeight="700">
                          SERVICE RD
                        </text>

                        {/* Traveled Route (Soft Blue) */}
                        <polyline
                          points={traveledPoints}
                          fill="none"
                          stroke="#93C5FD"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Remaining Active GPS Route (White Casing + Royal Blue) */}
                        <polyline
                          points={remainingPoints}
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="8.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <polyline
                          points={remainingPoints}
                          fill="none"
                          stroke="#2F49F3"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Origin Pin: Sector Markaz */}
                        <circle cx="52" cy="150" r="5.5" fill="#475569" stroke="white" strokeWidth="2" />
                        <text
                          x="20"
                          y="168"
                          fill="#334155"
                          fontSize="9"
                          fontWeight="800"
                        >
                          {confirmedBooking.location} Markaz
                        </text>

                        {/* Destination Pin: Customer Home */}
                        <circle cx="306" cy="54" r="11" fill="#05A66B" fillOpacity="0.18" />
                        <circle cx="306" cy="54" r="6.5" fill="#05A66B" stroke="white" strokeWidth="2" />
                        <rect x="275" y="25" width="62" height="16" rx="8" fill="#065F46" />
                        <text
                          x="306"
                          y="35.5"
                          textAnchor="middle"
                          fill="white"
                          fontSize="8.5"
                          fontWeight="800"
                        >
                          Your Home
                        </text>

                        {/* Moving Ustad Marker with Pulsing Radar Halo & Floating ETA */}
                        <g
                          transform={`translate(${bikeCoordinates.x}, ${bikeCoordinates.y})`}
                          className="transition-transform duration-300"
                        >
                          <circle cx="0" cy="0" r="16" fill="#2F49F3" fillOpacity="0.16" />
                          <circle cx="0" cy="0" r="11" fill="#2F49F3" fillOpacity="0.28" />
                          <circle
                            cx="0"
                            cy="0"
                            r="9"
                            fill="#2F49F3"
                            stroke="white"
                            strokeWidth="2.5"
                          />
                          <text
                            x="0"
                            y="3"
                            textAnchor="middle"
                            fill="white"
                            fontSize="7.5"
                            fontWeight="800"
                          >
                            {confirmedBooking.initials}
                          </text>

                          {liveEtaMinutes > 0 && (
                            <g transform="translate(0, -19)">
                              <rect
                                x="-16"
                                y="-9"
                                width="32"
                                height="14"
                                rx="7"
                                fill="#0F172A"
                              />
                              <text
                                x="0"
                                y="1"
                                textAnchor="middle"
                                fill="white"
                                fontSize="7.5"
                                fontWeight="800"
                              >
                                {liveEtaMinutes}m
                              </text>
                            </g>
                          )}
                        </g>
                      </svg>
                    </div>

                    {/* Interactive Live Auto-Tracking & Fast-Forward Controls */}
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
                      <div className="flex items-center gap-1.5">
                        {routeProgress < 100 && (
                          <button
                            type="button"
                            onClick={() => setAutoSimulateRoute((v) => !v)}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-extrabold transition cursor-pointer ${
                              autoSimulateRoute
                                ? 'bg-[#EAFBF3] border-[#A7F0BA] text-[#05A66B]'
                                : 'bg-white border-slate-200 text-[#64748B]'
                            }`}
                          >
                            {autoSimulateRoute ? 'Pause Live' : 'Resume Live'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (routeStage < 2) {
                              setRouteStage(2);
                              setRouteProgress(100);
                            } else if (routeStage === 2) {
                              setRouteStage(3);
                              setRouteProgress(100);
                            } else {
                              announcedMilestonesRef.current.clear();
                              setRouteStage(0);
                              setRouteProgress(4);
                              setAutoSimulateRoute(true);
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white border border-[#C7D2FE] text-[#2F49F3] text-[11px] font-extrabold hover:bg-[#EEF1FF] transition cursor-pointer"
                        >
                          {routeStage < 2
                            ? 'Fast-Forward Arrival →'
                            : routeStage === 2
                            ? 'Mark Complete →'
                            : 'Replay Route ↺'}
                        </button>
                      </div>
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
                className="w-full py-3.5 px-4 rounded-[16px] bg-[#EEF1FF] border border-[#C7D2FE] text-[#2F49F3] text-[13.5px] font-extrabold flex items-center justify-center gap-2 cursor-pointer hover:bg-[#E0E7FF] transition"
              >
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>Delayed or Cancelled? Instant Replacement</span>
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
                    {replacementProvider?.initials || confirmedBooking.initials}
                  </div>
                  <div>
                    <div className="text-[16px] font-extrabold text-[#0F172A]">
                      {replacementProvider?.name || confirmedBooking.provider_name}
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-[#05A66B] mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{replacementProvider?.eta_mins || 18} min ETA</span>
                    </div>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      ★ {replacementProvider?.rating || 4.9} rating · No extra charges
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
            <main className="flex-1 overflow-y-auto px-4 pt-5 pb-24 space-y-4">
              {/* Top Page Header */}
              <div className="flex items-start justify-between px-0.5">
                <div>
                  <h1 className="text-[26px] font-extrabold text-[#0F172A] tracking-tight leading-tight">
                    Profile
                  </h1>
                  <p className="text-[13.5px] text-[#8E95A5] mt-0.5">
                    Manage your account and settings
                  </p>
                </div>
                <PWAInstallButton />
              </div>

              {/* Hero Profile Card */}
              <div className="rounded-[24px] bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] px-5 pt-7 pb-6 text-center">
                <div className="w-18 h-18 rounded-full bg-[#2F49F3] text-white flex items-center justify-center mx-auto text-[24px] font-extrabold tracking-tight shadow-sm">
                  {profileName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>

                <div className="mt-4 text-[20px] font-extrabold text-[#0F172A] tracking-tight">
                  {profileName}
                </div>
                <div className="text-[13.5px] text-[#8E95A5] mt-0.5">{profileEmail}</div>

                <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 divide-x divide-slate-100">
                  <div className="px-2">
                    <div className="text-[22px] font-extrabold text-[#0F172A] tabular-nums">
                      {12 + Math.max(0, bookingsHistory.length - 1)}
                    </div>
                    <div className="text-xs font-medium text-[#8E95A5] mt-0.5">
                      Total Bookings
                    </div>
                  </div>

                  <div className="px-2 relative">
                    <Star className="w-3.5 h-3.5 text-[#FFC83D] fill-[#FFC83D] absolute top-0.5 right-4" />
                    <div className="text-[22px] font-extrabold text-[#0F172A] tabular-nums">
                      {450 + Math.max(0, bookingsHistory.length - 1) * 25}
                    </div>
                    <div className="text-xs font-medium text-[#8E95A5] mt-0.5">
                      GoPoints
                    </div>
                  </div>
                </div>
              </div>

              {/* ACCOUNT SETTINGS Card */}
              <div className="rounded-[24px] bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] px-5 py-4 space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-[0.12em] text-[#2F49F3] uppercase pb-1">
                  <Settings className="w-3.5 h-3.5" />
                  <span>ACCOUNT SETTINGS</span>
                </div>

                <div className="divide-y divide-slate-100">
                  {[
                    {
                      id: 'personal' as const,
                      label: 'Personal Details',
                      icon: <User className="w-4 h-4 text-[#94A3B8]" />,
                    },
                    {
                      id: 'payment' as const,
                      label: 'Payment Methods',
                      icon: <CreditCard className="w-4 h-4 text-[#94A3B8]" />,
                    },
                    {
                      id: 'addresses' as const,
                      label: 'Saved Addresses',
                      icon: <MapPin className="w-4 h-4 text-[#94A3B8]" />,
                    },
                    {
                      id: 'notifications' as const,
                      label: 'Notifications',
                      icon: <Bell className="w-4 h-4 text-[#94A3B8]" />,
                    },
                  ].map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => setActiveAccountModal(row.id)}
                      className="w-full py-3.5 flex items-center justify-between text-left hover:bg-slate-50/70 -mx-2 px-2 rounded-xl transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-[#F8FAFC] flex items-center justify-center">
                          {row.icon}
                        </div>
                        <span className="text-[14.5px] font-semibold text-[#0F172A]">
                          {row.label}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Log Out Button */}
              <button
                type="button"
                onClick={() => setScreen('SPLASH')}
                className="w-full py-3.5 rounded-[16px] bg-white border border-[#FECACA] text-[#EF4444] text-[15px] font-extrabold hover:bg-red-50 transition cursor-pointer shadow-2xs"
              >
                Log Out
              </button>
            </main>
          </>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            MODAL 0: ACCOUNT SETTINGS DETAIL SHEET
           ════════════════════════════════════════════════════════════════════ */}
        {activeAccountModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center">
            <div className="w-full max-w-[430px] bg-white rounded-t-[24px] shadow-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  {activeAccountModal === 'personal'
                    ? 'Personal Details'
                    : activeAccountModal === 'payment'
                    ? 'Payment Methods'
                    : activeAccountModal === 'addresses'
                    ? 'Saved Addresses'
                    : 'Notifications'}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveAccountModal(null)}
                  className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {activeAccountModal === 'personal' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-[#64748B]">Full Name</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-[#F1F5F9] border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:outline-none focus:border-[#2F49F3]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#64748B]">Email Address</label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-[#F1F5F9] border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:outline-none focus:border-[#2F49F3]"
                    />
                  </div>
                </div>
              )}

              {activeAccountModal === 'payment' && (
                <div className="space-y-2">
                  {(
                    [
                      'JazzCash Escrow',
                      'Easypaisa Escrow',
                      'NayaPay Escrow',
                      'Cash on Verification',
                    ] as const
                  ).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPreferredPayment(method)}
                      className={`w-full px-3.5 py-3 rounded-xl border text-left text-sm font-bold flex items-center justify-between cursor-pointer transition ${
                        preferredPayment === method
                          ? 'bg-[#EEF1FF] border-[#2F49F3] text-[#2F49F3]'
                          : 'bg-white border-slate-200 text-[#0F172A]'
                      }`}
                    >
                      <span>{method}</span>
                      {preferredPayment === method && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              )}

              {activeAccountModal === 'addresses' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-[#64748B]">Default Sector</label>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {['G-13', 'F-10', 'F-7', 'DHA', 'Johar Town', 'Gulberg', 'Wapda Town'].map(
                        (area) => (
                          <button
                            key={area}
                            type="button"
                            onClick={() => setSelectedArea(area)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                              selectedArea === area
                                ? 'bg-[#2F49F3] text-white'
                                : 'bg-[#F1F5F9] text-[#334155]'
                            }`}
                          >
                            {area}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#64748B]">Street / House</label>
                    <input
                      type="text"
                      value={savedStreet}
                      onChange={(e) => setSavedStreet(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-[#F1F5F9] border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:outline-none focus:border-[#2F49F3]"
                    />
                  </div>
                </div>
              )}

              {activeAccountModal === 'notifications' && (
                <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5">
                  <div>
                    <div className="text-sm font-bold text-[#0F172A]">
                      Live Arrival & Ustad Alerts
                    </div>
                    <div className="text-xs text-[#64748B]">
                      Notify when your Ustad dispatches or arrives at your gate
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotificationsEnabled((v) => !v)}
                    className={`w-12 h-7 rounded-full p-1 transition cursor-pointer ${
                      notificationsEnabled ? 'bg-[#2F49F3]' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setActiveAccountModal(null)}
                className="w-full py-3 rounded-xl bg-[#2F49F3] text-white font-extrabold text-sm cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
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

                {isSendingChat && (
                  <div className="flex flex-col items-start">
                    <div className="rounded-[16px] rounded-bl-xs bg-white border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-[#64748B] flex items-center gap-1.5 shadow-2xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2F49F3] animate-bounce" />
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#2F49F3] animate-bounce"
                        style={{ animationDelay: '120ms' }}
                      />
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#2F49F3] animate-bounce"
                        style={{ animationDelay: '240ms' }}
                      />
                      <span className="ml-1">{confirmedBooking.provider_name.split(' ')[0]} typing...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* 1-Tap Roman Urdu Quick Reply Chips (Dynamic per Booked Service) */}
              <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
                {[...BASE_CHAT_CHIPS, getServiceChatContext(confirmedBooking.service_type).extraChip].map(
                  (chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleSendChatMessage(chip)}
                      className="text-[11px] font-bold text-[#2F49F3] bg-[#EEF1FF] hover:bg-[#E0E7FF] px-2.5 py-1.5 rounded-full transition cursor-pointer"
                    >
                      {chip}
                    </button>
                  )
                )}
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
                  {callStatus === 'ringing'
                    ? 'Ringing...'
                    : `${String(Math.floor(callSeconds / 60)).padStart(2, '0')}:${String(
                        callSeconds % 60
                      ).padStart(2, '0')} · Connected`}
                </div>
              </div>

              <div className="w-24 h-24 rounded-full bg-[#2F49F3] border-4 border-[#EEF1FF]/20 flex items-center justify-center mx-auto text-2xl font-extrabold shadow-lg">
                {confirmedBooking.initials}
              </div>

              {/* Live Ustad Spoken Audio Caption */}
              <div className="rounded-2xl bg-slate-800/90 border border-slate-700 p-3.5 text-xs text-slate-200 leading-relaxed">
                "{callCaption}"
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
