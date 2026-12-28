import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import ContraGame from "../components/ContraGame";
import MarioGame from "../components/MarioGame";
import TerminalJourney from "../components/TerminalJourney";
import RotatePrompt from "../components/RotatePrompt";
import { enterGameFullscreen, exitGameFullscreen, isTouchOrMobile } from "../utils/mobileGameMode";

const GAME_TITLE = "My Journey";

const milestones = [
  {
    id: 0,
    type: "school",
    title: "Saraswati Sisu Vidya Mandir",
    year: "Foundation",
    icon: "🏫",
    color: "#38bdf8",
    description: "Where the journey began — first spark of curiosity.",
    achievements: ["Built strong fundamentals", "Discovered love for problem-solving"],
  },
  {
    id: 1,
    type: "school",
    title: "Central Academy (Till 7th)",
    year: "Early Days",
    icon: "🏫",
    color: "#818cf8",
    description: "Exploring academics and extra-curriculars.",
    achievements: ["Top performer in mathematics", "Inter-school competitions"],
  },
  {
    id: 2,
    type: "school",
    title: "PND Jain High School",
    year: "2012",
    icon: "🎓",
    color: "#c084fc",
    description: "Building discipline and academic excellence.",
    achievements: ["Board exam distinction", "Science olympiad participant"],
  },
  {
    id: 3,
    type: "school",
    title: "Kendriya Vidyalaya (12th)",
    year: "2014",
    icon: "🎓",
    color: "#f472b6",
    description: "Senior secondary — first encounter with programming.",
    achievements: ["Completed 12th with Science stream", "First lines of code written"],
  },
  {
    id: 4,
    type: "college",
    title: "Ambala College of Engineering",
    subtitle: "B.Tech in Computer Science (Kurukshetra University)",
    year: "Sep 2016 – May 2020",
    location: "Ambala Cantt, Haryana",
    icon: "🎓",
    color: "#fb923c",
    description: "Bachelor of Technology in Computer Science.",
    achievements: [
      "Google Code Jam Qualifier 2018 & 2019",
      "Rank 552 — HackerRank Performance Optimization",
      "HackerRank 5-Star Gold Badge (Python)",
      "NPTEL Fundamentals of Database Systems (IIT Kharagpur)",
    ],
    tech: ["Java", "Python", "Data Structures", "DBMS"],
  },
  {
    id: 5,
    type: "work",
    title: "Psych x86 Technologies LLP",
    subtitle: "Application Developer",
    year: "Mar 2021 – Mar 2022",
    location: "Mumbai, Maharashtra",
    icon: "💼",
    color: "#4ade80",
    description: "Developed APIs for a POS loan website within a microservices architecture.",
    achievements: [
      "90% efficiency automating financial document analysis",
      "Built secure APIs with Node, Angular, React & Docker",
      "Resolved WhiteSource & Checkmarx security issues",
      "Participated in architecture calls with product managers",
    ],
    tech: ["Node.js", "Angular", "React", "Docker", "Git"],
  },
  {
    id: 6,
    type: "work",
    title: "Kore.ai Software India Pvt Ltd",
    subtitle: "Software Engineer",
    year: "Mar 2022 – Apr 2024",
    location: "Hyderabad, Telangana",
    icon: "🤖",
    color: "#22d3ee",
    description: "Contributed to the SmartAssist AI-based SaaS contact center platform.",
    achievements: [
      "Developed backend services & conversation workflows",
      "Implemented v2 & complex routing logic optimizations",
      "Resolved 350+ critical & medium production bugs",
      "Reduced latency by optimizing APIs & DB queries",
    ],
    tech: ["Node.js", "Angular", "Redis", "RabbitMQ", "MongoDB", "AWS"],
  },
  {
    id: 7,
    type: "work",
    title: "Xwola Pvt. Limited",
    subtitle: "Software Engineer",
    year: "Apr 2024 – Nov 2025",
    location: "Hyderabad, Telangana",
    icon: "🚀",
    color: "#facc15",
    description: "High-availability booking platform serving 1,000+ concurrent users & 15K+ monthly users.",
    achievements: [
      "RobertoBeach — 3x booking throughput, 90% automated",
      "Improved API latency by 40% using Redis caching",
      "Integrated RabbitMQ for async processing",
      "Built CI/CD pipelines cutting manual deploys by 60%",
    ],
    tech: ["Node.js", "React", "Redis", "RabbitMQ", "MongoDB", "AWS"],
  },
  {
    id: 8,
    type: "work",
    title: "Ernst & Young (EY)",
    subtitle: "Senior Technical Lead",
    year: "Nov 2025 – Ongoing",
    location: "Hyderabad, Telangana",
    icon: "⚡",
    color: "#f97316",
    description: "Leading event-driven serverless architecture & mentoring a team of 4 engineers.",
    achievements: [
      "AWS Lambda microservices — 1.5K TPS, p95 < 120ms",
      "Deploy CoE CI/CD — 40% fewer deployment failures",
      "Unit & integration testing with Jest",
      "Led team of 4 engineers with code reviews & mentoring",
    ],
    tech: ["AWS Lambda", "Node.js", "Jest", "CI/CD", "Microservices"],
  },
];

/* ---- Starfield ---- */
const Starfield = () => {
  const ref = useRef(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    let id = null;
    let stars = [];
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    };
    const init = () => {
      stars = Array.from({ length: 160 }, () => ({
        x: Math.random() * c.width,
        y: Math.random() * c.height,
        r: Math.random() * 1.4 + 0.4,
        sp: Math.random() * 0.4 + 0.08,
        o: Math.random() * 0.85 + 0.15,
        ts: Math.random() * 0.015 + 0.004,
      }));
    };
    const renderFrame = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      stars.forEach((s) => {
        if (!prefersReduced) {
          s.o += s.ts;
          if (s.o > 1 || s.o < 0.15) s.ts *= -1;
          s.y += s.sp;
          if (s.y > c.height) {
            s.y = 0;
            s.x = Math.random() * c.width;
          }
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.o})`;
        ctx.fill();
      });
      if (!prefersReduced) {
        id = requestAnimationFrame(renderFrame);
      }
    };

    const onResize = () => {
      resize();
      init();
      if (prefersReduced) renderFrame();
    };

    resize();
    init();
    renderFrame();
    window.addEventListener("resize", onResize);
    return () => {
      if (id) cancelAnimationFrame(id);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none" />;
};

/* ---- Detail Card Modal ---- */
const MilestoneCard = ({ milestone: m, onClose }) => {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <Motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="milestone-modal-title"
      initial={{ opacity: 0, scale: 0.88, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.88, y: 20 }}
      transition={{ type: "spring", damping: 22, stiffness: 280 }}
      className="bg-[#0f172a]/95 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border border-white/10 shadow-[0_0_60px_-15px_rgba(56,189,248,0.3)] max-w-lg w-full mx-4 max-h-[85vh] overflow-y-auto"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-center gap-4">
          <Motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center text-3xl md:text-4xl shrink-0"
            style={{ background: `${m.color}20`, border: `2px solid ${m.color}40` }}
          >
            {m.icon}
          </Motion.div>
          <div>
            <h3 id="milestone-modal-title" className="text-xl md:text-2xl font-black text-white">
              {m.title}
            </h3>
            {m.subtitle && <p className="text-sm text-white/50 font-medium">{m.subtitle}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close milestone details"
          className="text-white/40 hover:text-white text-2xl transition-colors leading-none p-1"
        >
          ✕
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span
          className="text-xs px-3 py-1 rounded-full font-medium"
          style={{ background: `${m.color}20`, color: m.color }}
        >
          {m.year}
        </span>
        {m.location && (
          <span className="text-xs px-3 py-1 rounded-full bg-white/5 text-white/50">
            📍 {m.location}
          </span>
        )}
      </div>
      <p className="text-white/70 text-sm mb-5 leading-relaxed">{m.description}</p>
      {m.achievements && (
        <div className="mb-5 bg-white/[0.03] rounded-2xl p-4 border border-white/5">
          <h4 className="text-[10px] uppercase tracking-[0.2em] text-white/40 mb-3 font-bold">
            Key Achievements
          </h4>
          <ul className="space-y-2">
            {m.achievements.map((a, i) => (
              <Motion.li
                key={i}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.12 + i * 0.06 }}
                className="text-sm text-white/65 flex items-start gap-2.5"
              >
                <span
                  className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ background: m.color }}
                />
                {a}
              </Motion.li>
            ))}
          </ul>
        </div>
      )}
      {m.tech && (
        <div className="flex flex-wrap gap-2">
          {m.tech.map((t, i) => (
            <Motion.span
              key={t}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25 + i * 0.04 }}
              className="text-xs px-3 py-1.5 rounded-full font-medium border"
              style={{
                background: `${m.color}10`,
                borderColor: `${m.color}25`,
                color: m.color,
              }}
            >
              {t}
            </Motion.span>
          ))}
        </div>
      )}
    </Motion.div>
  );
};

/* ---- Progress Bar ---- */
const ProgressBar = ({ current, total }) => {
  const pct = ((current + 1) / total) * 100;
  return (
    <div className="w-full max-w-xs mx-auto mb-1">
      <div className="flex justify-between text-[10px] text-white/40 mb-1 font-medium">
        <span>
          Level {current + 1} / {total}
        </span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
        <Motion.div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-pink-500 to-yellow-400"
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};

/* ---- Exhaust Particles (memoized so 60fps flight never jitters) ---- */
const ExhaustParticles = () => {
  const flames = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        id: i,
        size: 4 + Math.random() * 6,
        left: -6 + Math.random() * 12,
        travelY: 28 + Math.random() * 36,
        driftXStart: -4 + Math.random() * 8,
        driftXEnd: -8 + Math.random() * 16,
        duration: 0.4 + Math.random() * 0.3,
        color: i < 3 ? "#f97316" : i < 5 ? "#facc15" : "#fb923c",
      })),
    []
  );

  const puffs = useMemo(
    () =>
      Array.from({ length: 4 }, (_, i) => ({
        id: i,
        left: -4 + Math.random() * 8,
        travelY: 50 + Math.random() * 20,
        duration: 0.7 + Math.random() * 0.3,
      })),
    []
  );

  return (
    <div
      className="absolute pointer-events-none"
      style={{ left: -2, bottom: -2, transform: "rotate(-45deg)", transformOrigin: "top center" }}
    >
      {flames.map((f) => (
        <Motion.div
          key={f.id}
          className="absolute rounded-full"
          style={{ width: f.size, height: f.size, left: f.left, background: f.color }}
          animate={{
            y: [0, f.travelY],
            opacity: [0.9, 0],
            scale: [1, 0.2],
            x: [f.driftXStart, f.driftXEnd],
          }}
          transition={{ duration: f.duration, repeat: Infinity, delay: f.id * 0.06, ease: "easeOut" }}
        />
      ))}
      <Motion.div
        className="absolute left-1/2 -translate-x-1/2 w-3 rounded-full bg-gradient-to-b from-white via-yellow-300 to-orange-500"
        animate={{ height: [10, 18, 10], opacity: [1, 0.8, 1] }}
        transition={{ duration: 0.15, repeat: Infinity }}
      />
      {puffs.map((p) => (
        <Motion.div
          key={`s${p.id}`}
          className="absolute rounded-full bg-white/10"
          style={{ width: 6, height: 6, left: p.left }}
          animate={{ y: [18, p.travelY], opacity: [0.3, 0], scale: [0.8, 2] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: 0.2 + p.id * 0.1 }}
        />
      ))}
    </div>
  );
};

/* ---- Synthesized Web Audio SFX ---- */
let _audioCtx = null;
const getAudioCtx = () => {
  if (!_audioCtx || _audioCtx.state === "closed") {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    _audioCtx = new AudioCtx();
  }
  if (_audioCtx.state === "suspended") {
    _audioCtx.resume().catch(() => {});
  }
  return _audioCtx;
};

/* ---- Cinematic Web Audio SFX (brown-noise rocket rumble + warm chimes) ---- */
let _brownBuf = null;
const getBrownNoiseBuffer = (ctx) => {
  if (_brownBuf && _brownBuf.sampleRate === ctx.sampleRate) return _brownBuf;
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = Math.max(-1, Math.min(1, last * 3.5));
  }
  _brownBuf = buf;
  return buf;
};

const playThruster = (muted) => {
  if (muted) return () => {};
  try {
    const ctx = getAudioCtx();
    if (!ctx) return () => {};
    const t = ctx.currentTime;

    /* Layer 1: Deep brown-noise rocket rumble shaped by sweeping low-pass filter */
    const rumble = ctx.createBufferSource();
    rumble.buffer = getBrownNoiseBuffer(ctx);
    rumble.loop = true;

    const lpf = ctx.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.setValueAtTime(140, t);
    lpf.frequency.exponentialRampToValueAtTime(420, t + 0.9);
    lpf.frequency.exponentialRampToValueAtTime(220, t + 2.4);
    lpf.Q.setValueAtTime(1.4, t);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.001, t);
    rumbleGain.gain.linearRampToValueAtTime(0.45, t + 0.35);

    /* Layer 2: Soft air-rush band-pass whoosh */
    const whoosh = ctx.createBufferSource();
    whoosh.buffer = getBrownNoiseBuffer(ctx);
    whoosh.loop = true;

    const bpf = ctx.createBiquadFilter();
    bpf.type = "bandpass";
    bpf.frequency.setValueAtTime(260, t);
    bpf.frequency.exponentialRampToValueAtTime(760, t + 1.0);
    bpf.frequency.exponentialRampToValueAtTime(340, t + 2.5);
    bpf.Q.setValueAtTime(0.85, t);

    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0.001, t);
    whooshGain.gain.linearRampToValueAtTime(0.16, t + 0.4);

    /* Layer 3: Warm sub-bass body */
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(46, t);
    sub.frequency.exponentialRampToValueAtTime(64, t + 0.7);
    sub.frequency.exponentialRampToValueAtTime(42, t + 2.4);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.001, t);
    subGain.gain.linearRampToValueAtTime(0.11, t + 0.3);

    const master = ctx.createGain();
    master.gain.setValueAtTime(1, t);

    rumble.connect(lpf).connect(rumbleGain).connect(master);
    whoosh.connect(bpf).connect(whooshGain).connect(master);
    sub.connect(subGain).connect(master);
    master.connect(ctx.destination);

    rumble.start(t);
    whoosh.start(t, 0.7);
    sub.start(t);

    let stopped = false;
    return () => {
      if (stopped) return;
      stopped = true;
      try {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      } catch {
        /* ignore */
      }
      setTimeout(() => {
        try {
          rumble.stop();
          whoosh.stop();
          sub.stop();
        } catch {
          /* already stopped */
        }
      }, 420);
    };
  } catch {
    return () => {};
  }
};

/* Warm harmonic landing chime + gentle cushion thump */
const playRocketLand = (muted) => {
  if (muted) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const t = ctx.currentTime;

    /* Soft low cushion */
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(92, t);
    thump.frequency.exponentialRampToValueAtTime(38, t + 0.28);
    thumpGain.gain.setValueAtTime(0.12, t);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    thump.connect(thumpGain).connect(ctx.destination);
    thump.start(t);
    thump.stop(t + 0.35);

    /* Ascending major triad shimmer (C5 - E5 - G5) */
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = t + i * 0.065;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.075, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  } catch {
    /* ignore */
  }
};

/* Mellow mission-control telemetry pip */
const playCountBeep = (final, muted) => {
  if (muted) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const t = ctx.currentTime;

    if (final) {
      /* Warm liftoff chord (C5 + G5 + C6) */
      [523.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + idx * 0.02);
        gain.gain.setValueAtTime(0.001, t + idx * 0.02);
        gain.gain.linearRampToValueAtTime(0.08, t + idx * 0.02 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t + idx * 0.02);
        osc.stop(t + 0.75);
      });
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.085, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  } catch {
    /* ignore */
  }
};

/* ---- Synced IVR Voice Countdown (5 -> 4 -> 3 -> 2 -> 1 -> Liftoff!) ---- */
const COUNTDOWN_STEPS = [
  { num: 5, say: "Five", label: "Navigation online" },
  { num: 4, say: "Four", label: "Thrusters armed" },
  { num: 3, say: "Three", label: "Systems nominal" },
  { num: 2, say: "Two", label: "Ignition ready" },
  { num: 1, say: "One", label: "Final check" },
];

const pickFemaleVoice = () => {
  const voices = window.speechSynthesis?.getVoices() || [];
  return (
    voices.find((v) => /neerja|aditi|raveena|priya|kajal|lekha/i.test(v.name)) ||
    voices.find((v) => /female/i.test(v.name) && /en[-_]IN/i.test(v.lang)) ||
    voices.find((v) => /google.*india|google.*hindi/i.test(v.name)) ||
    voices.find((v) => /en[-_]IN/i.test(v.lang)) ||
    voices.find((v) => /hi[-_]IN/i.test(v.lang)) ||
    voices.find(
      (v) => /samantha|zira|susan|hazel|jenny|aria|emma|amy/i.test(v.name) && v.lang.startsWith("en")
    ) ||
    voices.find((v) => v.lang.startsWith("en"))
  );
};

/* Speak a single short cue cleanly — cancels any queued line so cues never drift/overlap */
const speakCue = (text, muted, { onStart, onDone }) => {
  if (muted || !window.speechSynthesis) {
    onStart?.();
    const fallbackId = setTimeout(() => onDone?.(), 850);
    return () => clearTimeout(fallbackId);
  }

  let finished = false;
  let guardId = null;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (guardId) clearTimeout(guardId);
    onDone?.();
  };

  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.02;
    u.pitch = 1.08;
    u.volume = 0.95;
    const voice = pickFemaleVoice();
    if (voice) u.voice = voice;
    u.onstart = () => onStart?.();
    u.onend = finish;
    u.onerror = finish;
    onStart?.();
    window.speechSynthesis.speak(u);
    guardId = setTimeout(finish, 1250);
  } catch {
    onStart?.();
    guardId = setTimeout(finish, 850);
  }

  return () => {
    finished = true;
    if (guardId) clearTimeout(guardId);
  };
};

/* ---- Countdown Launch Screen ---- */
const CountdownLaunch = ({ onComplete, muted, onToggleMute }) => {
  const [phase, setPhase] = useState("ready"); /* ready | counting | go */
  const [stepIdx, setStepIdx] = useState(0);
  const [caption, setCaption] = useState("");

  const timersRef = useRef([]);
  const cancelCueRef = useRef(null);
  const completedRef = useRef(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const schedule = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const finishLaunch = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearTimers();
    if (cancelCueRef.current) cancelCueRef.current();
    window.speechSynthesis?.cancel();
    onComplete();
  }, [clearTimers, onComplete]);

  /* Preload voices on mount & clean up on unmount */
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return () => {
      clearTimers();
      if (cancelCueRef.current) cancelCueRef.current();
      window.speechSynthesis?.cancel();
    };
  }, [clearTimers]);

  /* Reliable user-gesture start — unlocks both Web Audio & Speech Synthesis on beat 0 */
  const handleStart = useCallback(() => {
    if (phase !== "ready") return;
    if (!mutedRef.current) getAudioCtx();
    setStepIdx(0);
    setPhase("counting");
  }, [phase]);

  /* Drive each beat strictly in sync with voice + telemetry pip */
  useEffect(() => {
    if (phase !== "counting") return;
    const step = COUNTDOWN_STEPS[stepIdx];
    if (!step) return;

    let cancelled = false;
    const beatStart = performance.now();
    playCountBeep(false, mutedRef.current);

    cancelCueRef.current = speakCue(step.say, mutedRef.current, {
      onStart: () => {
        if (!cancelled) setCaption(step.label);
      },
      onDone: () => {
        if (cancelled) return;
        const elapsed = performance.now() - beatStart;
        const pad = Math.max(120, 920 - elapsed);
        schedule(() => {
          if (cancelled) return;
          if (stepIdx < COUNTDOWN_STEPS.length - 1) {
            setStepIdx((i) => i + 1);
          } else {
            setPhase("go");
            playCountBeep(true, mutedRef.current);
            setCaption("Liftoff! Enjoy the journey");
            speakCue("Liftoff!", mutedRef.current, {});
            schedule(finishLaunch, 1150);
          }
        }, pad);
      },
    });

    return () => {
      cancelled = true;
      if (cancelCueRef.current) cancelCueRef.current();
    };
  }, [phase, stepIdx, schedule, finishLaunch]);

  const currentStep = COUNTDOWN_STEPS[stepIdx];

  return (
    <Motion.div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#060a14]/95"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.45 }}
    >
      {/* Pulsing rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {[1, 2, 3].map((r) => (
          <Motion.div
            key={r}
            className="absolute rounded-full border border-white/[0.06]"
            style={{ width: r * 180, height: r * 180 }}
            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.08, 0.3] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: r * 0.3, ease: "easeInOut" }}
          />
        ))}
      </div>

      {/* Central glow */}
      <Motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: 300,
          height: 300,
          background: "radial-gradient(circle, rgba(139,92,246,0.25), transparent 70%)",
        }}
        animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0.2, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      />

      {/* Content */}
      <div className="relative z-10 text-center px-6">
        <Motion.p
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs md:text-sm uppercase tracking-[0.3em] text-white/45 font-bold mb-6"
        >
          {phase === "go"
            ? `${GAME_TITLE} — Engines Ignited`
            : phase === "ready"
            ? `Welcome to ${GAME_TITLE}`
            : "Mission Control Countdown"}
        </Motion.p>

        {phase === "ready" && (
          <Motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-6"
          >
            <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-400 bg-clip-text text-transparent">
              {GAME_TITLE}
            </h1>
            <p className="text-white/55 text-sm md:text-base max-w-md">
              Fly through my school, college &amp; engineering milestones — with synced voice &amp; sound.
            </p>
            <Motion.button
              type="button"
              onClick={handleStart}
              whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(236,72,153,0.35)" }}
              whileTap={{ scale: 0.96 }}
              className="px-9 py-4 rounded-full bg-gradient-to-r from-cyan-500 via-pink-500 to-yellow-400 text-slate-950 font-black text-lg shadow-2xl inline-flex items-center gap-2.5"
            >
              <span>🚀</span> Start Launch
            </Motion.button>
          </Motion.div>
        )}

        <AnimatePresence mode="wait">
          {phase === "counting" && currentStep ? (
            <Motion.div
              key={currentStep.num}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <span className="text-[clamp(6rem,20vw,12rem)] font-black bg-gradient-to-b from-white via-white/95 to-white/35 bg-clip-text text-transparent leading-none select-none tabular-nums">
                {currentStep.num}
              </span>
              <Motion.div
                className="absolute inset-0 m-auto rounded-full border-2 pointer-events-none"
                style={{
                  width: 200,
                  height: 200,
                  borderColor: milestones[currentStep.num % milestones.length]?.color || "#38bdf8",
                }}
                initial={{ scale: 0.5, opacity: 0.8 }}
                animate={{ scale: 2.3, opacity: 0 }}
                transition={{ duration: 0.75, ease: "easeOut" }}
              />
            </Motion.div>
          ) : phase === "go" ? (
            <Motion.div
              key="go"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", damping: 12, stiffness: 200 }}
              className="relative"
            >
              <span className="text-[clamp(3rem,12vw,7rem)] font-black bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-400 bg-clip-text text-transparent leading-none select-none">
                LIFTOFF!
              </span>
              <Motion.div
                className="text-6xl mt-4"
                animate={{ y: [0, -18, 0] }}
                transition={{ duration: 0.5, repeat: 2 }}
              >
                🚀
              </Motion.div>
            </Motion.div>
          ) : null}
        </AnimatePresence>

        {phase === "counting" && (
          <div className="flex justify-center gap-2 mt-8">
            {COUNTDOWN_STEPS.map((s, i) => (
              <Motion.div
                key={s.num}
                className="w-2 h-2 rounded-full"
                animate={{
                  background: i <= stepIdx ? "#ec4899" : "rgba(255,255,255,0.18)",
                  scale: i === stepIdx ? 1.4 : 1,
                }}
                transition={{ duration: 0.25 }}
              />
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {phase !== "ready" && caption && (
            <Motion.p
              key={caption}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="text-white/60 text-sm md:text-base mt-6 max-w-md mx-auto font-medium"
            >
              {caption}
            </Motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Mute & Skip controls */}
      <div className="fixed bottom-8 right-8 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? "Unmute sound" : "Mute sound"}
          className="px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/10 text-white/60 text-xs font-medium hover:text-white hover:bg-white/10 transition-all"
        >
          {muted ? "🔇 Muted" : "🔊 Sound"}
        </button>
        <button
          type="button"
          onClick={finishLaunch}
          className="px-4 py-2 rounded-full bg-white/[0.06] border border-white/10 text-white/70 text-xs font-medium hover:text-white hover:bg-white/10 transition-all"
        >
          Skip →
        </button>
      </div>
    </Motion.div>
  );
};

/* ============ MAIN ============ */
const MyJourney = () => {
  const [mode, setMode] = useState("hub"); /* hub | mario | contra | map | terminal */
  const [mapRotateDismissed, setMapRotateDismissed] = useState(false);
  const [launched, setLaunched] = useState(false);
  const [muted, setMuted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [isFlying, setIsFlying] = useState(false);
  const [unlockedIndices, setUnlockedIndices] = useState([0]);
  const [isMobile, setIsMobile] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [rocketPos, setRocketPos] = useState(null);
  const [lineProgress, setLineProgress] = useState({});
  const [exhaustActive, setExhaustActive] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);

  const scrollRef = useRef(null);
  const animFrameRef = useRef(null);
  const thrusterStopRef = useRef(null);
  const portraitTimerRef = useRef(null);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const stopThruster = useCallback(() => {
    if (thrusterStopRef.current) {
      thrusterStopRef.current();
      thrusterStopRef.current = null;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (next) {
        stopThruster();
        window.speechSynthesis?.cancel();
      }
      return next;
    });
  }, [stopThruster]);

  /* Cleanup on unmount: cancel rAF, timeouts, thruster audio, speech, fullscreen */
  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (portraitTimerRef.current) clearTimeout(portraitTimerRef.current);
      stopThruster();
      window.speechSynthesis?.cancel();
      exitGameFullscreen();
    };
  }, [stopThruster]);

  /* Viewport detection (matches Navbar breakpoint) */
  useEffect(() => {
    let orientTimer = null;
    const check = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsMobile(w < 768 || (w < 1024 && h < 500));
      setIsPortrait(w < 768 && h > w);
    };
    const onOrientationChange = () => {
      clearTimeout(orientTimer);
      orientTimer = setTimeout(check, 150);
    };
    check();
    window.addEventListener("resize", check);
    window.addEventListener("orientationchange", onOrientationChange);
    return () => {
      clearTimeout(orientTimer);
      window.removeEventListener("resize", check);
      window.removeEventListener("orientationchange", onOrientationChange);
    };
  }, []);

  /* Auto-hide header on scroll */
  useEffect(() => {
    if (!launched) return;
    let lastPos = 0;

    const onScroll = () => {
      const el = scrollRef.current;
      const pos = el ? (isPortrait ? window.scrollY : el.scrollLeft) : window.scrollY;
      setHeaderVisible(pos <= lastPos || pos < 24);
      lastPos = pos;
    };

    let attachedEl = null;
    const timer = setTimeout(() => {
      attachedEl = scrollRef.current;
      if (attachedEl && !isPortrait) attachedEl.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
    }, 100);

    return () => {
      clearTimeout(timer);
      if (attachedEl) attachedEl.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
    };
  }, [launched, isPortrait]);

  /* --- Layout constants --- */
  const mLandscape = isMobile && !isPortrait;
  const CIRCLE_SIZE = mLandscape ? 72 : 112;
  const CIRCLE_R = CIRCLE_SIZE / 2;
  const LEFT_PAD = mLandscape ? 80 : 140;

  const nodeLayouts = useMemo(
    () =>
      mLandscape
        ? [
            { x: 80, y: 70 },
            { x: 260, y: 140 },
            { x: 460, y: 55 },
            { x: 650, y: 160 },
            { x: 860, y: 60 },
            { x: 1040, y: 150 },
            { x: 1240, y: 50 },
            { x: 1420, y: 155 },
            { x: 1620, y: 65 },
          ]
        : [
            { x: 140, y: 200 },
            { x: 480, y: 440 },
            { x: 780, y: 140 },
            { x: 1140, y: 480 },
            { x: 1420, y: 160 },
            { x: 1780, y: 500 },
            { x: 2060, y: 180 },
            { x: 2420, y: 460 },
            { x: 2720, y: 200 },
          ],
    [mLandscape]
  );

  const getCenter = useCallback((i) => nodeLayouts[i] || { x: 0, y: 0 }, [nodeLayouts]);

  /* Smooth horizontal S-curve constellation paths — balanced, zero label overlap */
  const edgePaths = useMemo(() => {
    return milestones.slice(0, -1).map((_, i) => {
      const c1 = getCenter(i);
      const c2 = getCenter(i + 1);
      const dx = c2.x - c1.x;
      const dy = c2.y - c1.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const sx = c1.x + ux * (CIRCLE_R + 4);
      const sy = c1.y + uy * (CIRCLE_R + 4);
      const ex = c2.x - ux * (CIRCLE_R + 4);
      const ey = c2.y - uy * (CIRCLE_R + 4);

      /* Horizontal tangent Bezier produces a silky sinusoidal S-curve between peaks & valleys */
      const spanX = ex - sx;
      const cp1x = sx + spanX * 0.45;
      const cp1y = sy;
      const cp2x = sx + spanX * 0.55;
      const cp2y = ey;
      return `M${sx},${sy} C${cp1x},${cp1y} ${cp2x},${cp2y} ${ex},${ey}`;
    });
  }, [getCenter, CIRCLE_R]);

  /* Animate rocket smoothly along curve with tangent-aligned heading */
  const animateTransition = useCallback(
    (segIndex) => {
      const d = edgePaths[segIndex];
      const tempPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      tempPath.setAttribute("d", d);
      const totalLen = tempPath.getTotalLength();
      const duration = 2400;
      const startTime = performance.now();
      setExhaustActive(true);
      stopThruster();
      thrusterStopRef.current = playThruster(mutedRef.current);

      const getPose = (len) => {
        const pt = tempPath.getPointAtLength(len);
        const ahead = tempPath.getPointAtLength(Math.min(totalLen, len + 2));
        const behind = tempPath.getPointAtLength(Math.max(0, len - 2));
        const angleDeg = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
        /* 🚀 emoji points up-right (-45°), so +45° aligns nose straight along path tangent */
        return { x: pt.x, y: pt.y, angle: angleDeg + 45 };
      };

      setRocketPos(getPose(0));

      const step = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const pose = getPose(eased * totalLen);
        setRocketPos(pose);
        setLineProgress((prev) => ({ ...prev, [segIndex]: eased }));

        if (scrollRef.current) {
          const container = scrollRef.current;
          const vw = container.clientWidth;
          const vh = container.clientHeight;
          const targetScrollLeft = pose.x - vw / 2;
          const targetScrollTop = pose.y - vh / 2;
          container.scrollLeft += (targetScrollLeft - container.scrollLeft) * 0.14;
          container.scrollTop += (targetScrollTop - container.scrollTop) * 0.14;
        }

        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
          const next = segIndex + 1;
          setActiveIndex(next);
          setUnlockedIndices((prev) => (prev.includes(next) ? prev : [...prev, next]));
          setIsFlying(false);
          setRocketPos(null);
          setExhaustActive(false);
          stopThruster();
          playRocketLand(mutedRef.current);
          const landEl = document.querySelector(`[data-milestone="${next}"]`);
          const landRect = landEl?.getBoundingClientRect();
          const ox = landRect ? (landRect.left + landRect.width / 2) / window.innerWidth : 0.5;
          const oy = landRect ? (landRect.top + landRect.height / 2) / window.innerHeight : 0.5;
          confetti({
            particleCount: 80 + next * 10,
            spread: 80,
            origin: { x: ox, y: oy },
            colors: [milestones[next].color, "#fff", "#38bdf8"],
          });
        }
      };
      animFrameRef.current = requestAnimationFrame(step);
    },
    [edgePaths, stopThruster]
  );

  const handleAdvance = useCallback(() => {
    if (activeIndex >= milestones.length - 1 || isFlying) return;
    if (!mutedRef.current) getAudioCtx();
    setIsFlying(true);

    if (!isPortrait) {
      animateTransition(activeIndex);
    } else {
      setExhaustActive(true);
      stopThruster();
      thrusterStopRef.current = playThruster(mutedRef.current);
      portraitTimerRef.current = setTimeout(() => {
        const next = activeIndex + 1;
        setActiveIndex(next);
        setUnlockedIndices((prev) => (prev.includes(next) ? prev : [...prev, next]));
        setIsFlying(false);
        setExhaustActive(false);
        stopThruster();
        playRocketLand(mutedRef.current);
        const mEl = document.querySelector(`[data-milestone="${next}"]`);
        const mRect = mEl?.getBoundingClientRect();
        const mx = mRect ? (mRect.left + mRect.width / 2) / window.innerWidth : 0.5;
        const my = mRect ? (mRect.top + mRect.height / 2) / window.innerHeight : 0.6;
        confetti({
          particleCount: 70 + next * 10,
          spread: 70,
          origin: { x: mx, y: my },
          colors: [milestones[next].color, "#fff", "#38bdf8"],
        });
        if (mEl) mEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 750);
    }
  }, [activeIndex, isFlying, isPortrait, animateTransition, stopThruster]);

  const handleReset = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (portraitTimerRef.current) {
      clearTimeout(portraitTimerRef.current);
      portraitTimerRef.current = null;
    }
    stopThruster();
    setActiveIndex(0);
    setUnlockedIndices([0]);
    setLineProgress({});
    setRocketPos(null);
    setIsFlying(false);
    setExhaustActive(false);
    setSelectedMilestone(null);
    setHeaderVisible(true);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, top: 0, behavior: "smooth" });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stopThruster]);

  /* Keyboard shortcut: Space / ArrowRight to advance */
  useEffect(() => {
    if (!launched || selectedMilestone) return;
    const onKey = (e) => {
      if (e.target.tagName === "BUTTON" || e.target.tagName === "A") return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [launched, selectedMilestone, handleAdvance]);

  const typeColors = {
    school: "from-blue-500 to-purple-500",
    college: "from-orange-500 to-red-500",
    work: "from-green-500 to-cyan-500",
  };
  const lastNode = nodeLayouts[nodeLayouts.length - 1];
  const totalW = lastNode.x + LEFT_PAD + CIRCLE_SIZE;
  const maxY = Math.max(...nodeLayouts.map((n) => n.y));
  const curveExtra = mLandscape ? 120 : 280;
  const totalH = maxY + CIRCLE_SIZE + curveExtra;

  if (mode === "hub") {
    const games = [
      {
        id: "mario",
        badge: "Platformer",
        title: "Super Ayush Bros",
        icon: "🍄",
        accent: "from-sky-500/25 via-green-500/15 to-yellow-500/20",
        border: "border-yellow-400/35 hover:border-green-300/70",
        desc: "Classic Mario vibes! Bonk `?` career blocks (DSA, AWS, Redis, Lead), stomp BUG/409/503 enemies, clear labeled company pipes & reach the EY Lead Castle flagpole!",
        tag: "Every Tile = Your Career",
      },
      {
        id: "contra",
        badge: "Run & Gun Arcade",
        title: "Contra: Career Ops",
        icon: "🎮",
        accent: "from-red-500/25 via-orange-500/15 to-yellow-500/20",
        border: "border-red-400/35 hover:border-yellow-300/70",
        desc: "Classic NES-style action! Virtual 8-way joystick on mobile, flip jumps, prone dodge, Falcon pods (S/L/R), exploding bridges & Outage Wall Boss.",
        tag: "Mobile Joystick + NES Audio",
      },
      {
        id: "map",
        badge: "Space Adventure",
        title: "Rocket Timeline Map",
        icon: "🚀",
        accent: "from-cyan-500/25 via-purple-500/15 to-pink-500/20",
        border: "border-cyan-400/35 hover:border-pink-400/70",
        desc: "Fly a rocket along a smooth orbital S-curve from School to EY with a synced 5s voice countdown, brown-noise thrusters & milestone modals.",
        tag: "Voice Countdown + Interactive",
      },
      {
        id: "terminal",
        badge: "Hacker CLI Quest",
        title: "Terminal Journey",
        icon: "💻",
        accent: "from-emerald-500/25 via-teal-500/15 to-cyan-500/20",
        border: "border-emerald-400/35 hover:border-emerald-300/70",
        desc: "Fast retro terminal where you run commands (or tap chips) like `cat ey`, `projects`, `skills`, `awards`, and `cv` to unlock all 6 logs.",
        tag: "Super Fast on Mobile",
      },
    ];

    return (
      <div className="relative min-h-screen bg-[#060a14] text-white overflow-x-hidden">
        <Starfield />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 pt-24 pb-16">
          <div className="text-center mb-12">
            <span className="inline-block text-[11px] uppercase tracking-[0.28em] px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-cyan-300 font-bold mb-4">
              Choose Your Experience
            </span>
            <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-400 bg-clip-text text-transparent mb-4">
              My Journey Arcade
            </h1>
            <p className="text-white/60 text-sm md:text-base max-w-xl mx-auto">
              Every mode tells my real career story (School → ACE → Psych x86 → Kore.ai → Xwola → EY). Pick your favorite way to play!
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {games.map((g, i) => (
              <Motion.button
                key={g.id}
                type="button"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setMode(g.id)}
                className={`text-left h-full rounded-3xl p-7 bg-gradient-to-br ${g.accent} backdrop-blur-md border ${g.border} transition-all flex flex-col cursor-pointer shadow-xl`}
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="text-5xl">{g.icon}</span>
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/50 text-white/75 border border-white/10">
                    {g.badge}
                  </span>
                </div>
                <h2 className="text-2xl font-black text-white mb-2">{g.title}</h2>
                <p className="text-sm text-white/70 leading-relaxed flex-1 mb-5">{g.desc}</p>
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="text-[11px] font-mono text-yellow-300/90">{g.tag}</span>
                  <span className="text-sm font-black text-white">Play →</span>
                </div>
              </Motion.button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === "terminal") {
    return (
      <div className="relative min-h-screen bg-[#060a14] text-white overflow-x-hidden">
        <Starfield />
        <div className="relative z-10 w-full px-4 md:px-8 pt-20 pb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Terminal Journey
            </h1>
            <p className="text-white/50 text-xs">Explore all 6 career logs via CLI or quick chips</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode("hub")}
              className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold"
            >
              🕹️ All Games
            </button>
            <button
              type="button"
              onClick={() => setMode("contra")}
              className="px-3.5 py-2 rounded-full bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-xs font-semibold text-red-200"
            >
              🎮 Contra
            </button>
            <button
              type="button"
              onClick={() => setMode("map")}
              className="px-3.5 py-2 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-semibold text-cyan-200"
            >
              🚀 Space Map
            </button>
          </div>
        </div>
        <TerminalJourney onSwitchMode={(m) => setMode(m)} />
      </div>
    );
  }

  if (mode === "mario") {
    return (
      <div className="relative min-h-screen bg-[#060a14] text-white overflow-x-hidden">
        <Starfield />
        <MarioGame
          muted={muted}
          onToggleMute={toggleMute}
          onSwitchHub={() => setMode("hub")}
        />
      </div>
    );
  }

  if (mode === "contra") {
    return (
      <div className="relative min-h-screen bg-[#060a14] text-white overflow-x-hidden">
        <Starfield />
        <ContraGame
          muted={muted}
          onToggleMute={toggleMute}
          onSwitchToMap={() => setMode("hub")}
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#060a14] text-white overflow-x-hidden">
      <Starfield />

      {/* iOS / portrait rotate prompt for Rocket Map */}
      {isPortrait && !mapRotateDismissed && (
        <RotatePrompt
          title="Rocket Timeline Map"
          onContinue={() => setMapRotateDismissed(true)}
          onBack={async () => {
            stopThruster();
            window.speechSynthesis?.cancel();
            await exitGameFullscreen();
            setMode("hub");
          }}
        />
      )}

      {/* Countdown launch gate */}
      <AnimatePresence>
        {!launched && (
          <CountdownLaunch
            onComplete={() => {
              if (isTouchOrMobile()) {
                enterGameFullscreen(document.documentElement);
              }
              setLaunched(true);
            }}
            muted={muted}
            onToggleMute={toggleMute}
          />
        )}
      </AnimatePresence>

      {launched && (
        <>
          <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <Motion.div
              className="absolute top-1/4 -left-40 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[120px]"
              animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
              transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
            />
            <Motion.div
              className="absolute bottom-1/4 -right-40 w-[400px] h-[400px] bg-cyan-600/15 rounded-full blur-[120px]"
              animate={{ x: [0, -50, 0], y: [0, -60, 0] }}
              transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>

          {/* Header */}
          <Motion.div
            className={`fixed left-0 right-0 z-20 bg-[#060a14]/80 backdrop-blur-md border-b border-white/[0.04] ${
              mLandscape ? "top-0" : "top-[68px]"
            }`}
            initial={{ y: 0 }}
            animate={{ y: mLandscape ? -200 : headerVisible ? 0 : -200 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <div className={`${mLandscape ? "pt-2 pb-1 px-4" : "pt-3 pb-2.5 px-6"} text-center relative`}>
              {!mLandscape && (
                <div className="absolute right-4 top-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      stopThruster();
                      window.speechSynthesis?.cancel();
                      setMode("hub");
                    }}
                    className="px-3 py-1.5 rounded-full bg-red-500/20 border border-red-400/40 text-red-200 hover:bg-red-500/30 text-xs font-semibold transition-colors"
                  >
                    🕹️ All Games
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? "Unmute sound" : "Mute sound"}
                    className="px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-white/60 hover:text-white text-xs transition-colors"
                  >
                    {muted ? "🔇" : "🔊"}
                  </button>
                </div>
              )}
              {!mLandscape && (
                <div className="inline-block mb-1">
                  <span className="text-[10px] px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-white/50 font-medium tracking-wider uppercase">
                    Interactive Career Game
                  </span>
                </div>
              )}
              <h1
                className={`${
                  mLandscape ? "text-lg" : "text-2xl md:text-4xl"
                } font-black bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-400 bg-clip-text text-transparent ${
                  mLandscape ? "mb-0" : "mb-1"
                }`}
              >
                {GAME_TITLE}
              </h1>
              {!mLandscape && (
                <p className="text-white/40 text-xs max-w-sm mx-auto mb-2">
                  Unlock each milestone &amp; tap any unlocked planet to inspect details
                </p>
              )}
              {!mLandscape && <ProgressBar current={activeIndex} total={milestones.length} />}
            </div>
          </Motion.div>

          {/* Compact landscape floating controls */}
          {mLandscape && (
            <div className="fixed top-3 left-3 right-3 z-50 flex items-center justify-between pointer-events-none">
              <button
                type="button"
                onClick={async () => {
                  stopThruster();
                  window.speechSynthesis?.cancel();
                  await exitGameFullscreen();
                  setMode("hub");
                }}
                className="pointer-events-auto px-3 py-1.5 rounded-full bg-[#060a14]/85 border border-white/20 text-white text-xs font-bold backdrop-blur-md"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute sound" : "Mute sound"}
                className="pointer-events-auto px-3 py-1.5 rounded-full bg-[#060a14]/85 border border-white/15 text-white/80 text-xs backdrop-blur-md"
              >
                {muted ? "🔇" : "🔊"}
              </button>
            </div>
          )}

          {/* Spacer below fixed navbar + header */}
          {!mLandscape && <div className="h-[205px]" />}

          {isPortrait ? (
            /* ======== MOBILE PORTRAIT: Vertical Timeline ======== */
            <div ref={scrollRef} className="relative z-10 px-6 pb-36">
              <div className="relative ml-6">
                <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-cyan-500/30 via-pink-500/30 to-yellow-500/30" />
                {milestones.map((m, i) => {
                  const unlocked = unlockedIndices.includes(i);
                  const active = i === activeIndex;
                  return (
                    <Motion.div
                      key={m.id}
                      data-milestone={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: unlocked ? 1 : 0.3, x: 0 }}
                      transition={{ duration: 0.45, delay: i * 0.04 }}
                      className="relative pl-10 pb-7"
                    >
                      <Motion.div
                        className={`absolute left-0 top-2 w-10 h-10 -translate-x-1/2 rounded-full flex items-center justify-center text-xl border-2 transition-all duration-500 ${
                          active
                            ? "border-yellow-400 bg-yellow-500/20 shadow-[0_0_20px_rgba(250,204,21,0.3)]"
                            : unlocked
                            ? "bg-white/[0.06] border-white/15"
                            : "bg-white/[0.02] border-white/10"
                        }`}
                        style={
                          unlocked && !active
                            ? { borderColor: `${m.color}50`, background: `${m.color}15` }
                            : {}
                        }
                        animate={active ? { scale: [1, 1.12, 1] } : {}}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        {active && isFlying ? (
                          <span className="relative">
                            <Motion.span
                              animate={{ y: [0, -5, 0], rotate: [0, 8, -8, 0] }}
                              transition={{ duration: 0.5, repeat: Infinity }}
                              className="text-xl block"
                            >
                              🚀
                            </Motion.span>
                            {exhaustActive && <ExhaustParticles />}
                          </span>
                        ) : unlocked ? (
                          m.icon
                        ) : (
                          "🔒"
                        )}
                      </Motion.div>
                      <Motion.button
                        type="button"
                        disabled={!unlocked}
                        whileTap={unlocked ? { scale: 0.98 } : {}}
                        onClick={() => unlocked && setSelectedMilestone(m)}
                        className={`w-full text-left rounded-2xl p-4 border backdrop-blur-sm transition-all ${
                          active
                            ? "bg-white/[0.08] border-white/15 shadow-lg"
                            : unlocked
                            ? "bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06]"
                            : "bg-white/[0.01] border-white/[0.03] cursor-not-allowed"
                        }`}
                        style={
                          active
                            ? {
                                borderColor: `${m.color}40`,
                                boxShadow: `0 8px 40px -10px ${m.color}25`,
                              }
                            : {}
                        }
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full bg-gradient-to-r ${typeColors[m.type]} text-white font-bold uppercase tracking-wider`}
                          >
                            {m.type}
                          </span>
                          <span className="text-[11px] text-white/35 font-medium">{m.year}</span>
                        </div>
                        <h3 className={`font-bold text-base ${unlocked ? "text-white" : "text-white/30"}`}>
                          {m.title}
                        </h3>
                        {m.subtitle && <p className="text-xs text-white/45 mt-0.5">{m.subtitle}</p>}
                        {unlocked && (
                          <p className="text-xs text-white/35 mt-2 line-clamp-2 leading-relaxed">
                            {m.description}
                          </p>
                        )}
                        {unlocked && m.tech && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {m.tech.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-white/50"
                              >
                                {t}
                              </span>
                            ))}
                            {m.tech.length > 3 && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-white/35">
                                +{m.tech.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </Motion.button>
                    </Motion.div>
                  );
                })}
              </div>

              {activeIndex < milestones.length - 1 ? (
                <Motion.div
                  className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
                  initial={{ y: 80 }}
                  animate={{ y: 0 }}
                >
                  <Motion.button
                    type="button"
                    onClick={handleAdvance}
                    disabled={isFlying}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-pink-500 to-yellow-500 text-white font-bold text-base shadow-2xl shadow-pink-500/20 flex items-center gap-2.5 disabled:opacity-40 whitespace-nowrap"
                  >
                    {isFlying ? (
                      <>
                        <Motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                        >
                          ✨
                        </Motion.span>
                        Warping...
                      </>
                    ) : (
                      <>🚀 Next Level</>
                    )}
                  </Motion.button>
                </Motion.div>
              ) : (
                <Motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center mt-6 p-7 bg-gradient-to-br from-yellow-500/[0.08] via-pink-500/[0.06] to-cyan-500/[0.08] rounded-3xl border border-yellow-500/15"
                >
                  <span className="text-5xl block mb-3">🏆</span>
                  <h3 className="text-2xl font-black bg-gradient-to-r from-yellow-400 to-pink-400 bg-clip-text text-transparent">
                    Journey Complete!
                  </h3>
                  <p className="text-white/45 text-sm mt-2">5+ years of engineering excellence</p>
                  <Motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleReset}
                    className="mt-4 px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-white/80 text-sm font-semibold hover:bg-white/10 transition-colors"
                  >
                    🔄 Play Again
                  </Motion.button>
                </Motion.div>
              )}
            </div>
          ) : (
            /* ======== DESKTOP & MOBILE LANDSCAPE: Rocket Map ======== */
            <div ref={scrollRef} className="relative z-10 overflow-auto pb-36 hide-scrollbar">
              <div style={{ width: totalW, height: totalH, position: "relative" }}>
                {/* SVG lines layer using pathLength={1} */}
                <svg
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: totalW,
                    height: totalH,
                    pointerEvents: "none",
                  }}
                >
                  <defs>
                    <linearGradient id="lg" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="50%" stopColor="#ec4899" />
                      <stop offset="100%" stopColor="#facc15" />
                    </linearGradient>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  {/* Subtle dotted preview tracks ahead */}
                  {edgePaths.map((d, i) => (
                    <path
                      key={`bg-${i}`}
                      d={d}
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="2"
                      strokeDasharray="6 10"
                      strokeLinecap="round"
                    />
                  ))}
                  {edgePaths.map((d, i) => {
                    const lp = lineProgress[i];
                    const isCompleted = lp === undefined && unlockedIndices.includes(i + 1);
                    const isAnimating = lp !== undefined;
                    if (!isCompleted && !isAnimating) return null;
                    if (isCompleted) {
                      return (
                        <path
                          key={`c-${i}`}
                          d={d}
                          fill="none"
                          stroke="url(#lg)"
                          strokeWidth="3"
                          strokeLinecap="round"
                          opacity="0.7"
                          filter="url(#glow)"
                        />
                      );
                    }
                    return (
                      <path
                        key={`a-${i}`}
                        d={d}
                        fill="none"
                        stroke="url(#lg)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        opacity="0.9"
                        filter="url(#glow)"
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={1 - (lp || 0)}
                      />
                    );
                  })}
                </svg>

                {/* Nodes layer */}
                {milestones.map((m, i) => {
                  const c = getCenter(i);
                  const unlocked = unlockedIndices.includes(i);
                  const active = i === activeIndex && !rocketPos;
                  return (
                    <Motion.div
                      key={m.id}
                      data-milestone={i}
                      className="absolute flex flex-col items-center"
                      style={{
                        left: c.x - CIRCLE_SIZE / 2,
                        top: c.y - CIRCLE_SIZE / 2,
                        width: CIRCLE_SIZE,
                      }}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: unlocked ? 1 : 0.22, scale: unlocked ? 1 : 0.65 }}
                      transition={{ duration: 0.55, delay: i * 0.05, type: "spring" }}
                    >
                      <Motion.button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => unlocked && setSelectedMilestone(m)}
                        aria-label={unlocked ? `Inspect ${m.title}` : `Locked milestone ${i + 1}`}
                        className={`relative rounded-full flex items-center justify-center transition-all duration-500 border-2 ${
                          unlocked ? "cursor-pointer" : "cursor-not-allowed"
                        }`}
                        style={{
                          width: CIRCLE_SIZE,
                          height: CIRCLE_SIZE,
                          borderColor: active
                            ? m.color
                            : unlocked
                            ? `${m.color}40`
                            : "rgba(255,255,255,0.08)",
                          background: active
                            ? `linear-gradient(135deg, ${m.color}25, ${m.color}10)`
                            : unlocked
                            ? `${m.color}10`
                            : "rgba(255,255,255,0.02)",
                          boxShadow: active
                            ? `0 0 40px ${m.color}30, 0 0 80px ${m.color}15`
                            : "none",
                        }}
                        whileHover={unlocked ? { scale: 1.1 } : {}}
                        whileTap={unlocked ? { scale: 0.95 } : {}}
                      >
                        {active && (
                          <Motion.div
                            className="absolute inset-[-12px] rounded-full border border-dashed pointer-events-none"
                            style={{ borderColor: `${m.color}35` }}
                            animate={{ rotate: 360 }}
                            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                          />
                        )}
                        {active && (
                          <Motion.div
                            className="absolute inset-0 rounded-full pointer-events-none"
                            style={{ background: `${m.color}15` }}
                            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
                            transition={{ duration: 2.5, repeat: Infinity }}
                          />
                        )}
                        <span
                          className={`${
                            mLandscape ? "text-2xl" : "text-4xl"
                          } select-none relative z-10`}
                        >
                          {unlocked ? m.icon : "🔒"}
                        </span>
                      </Motion.button>
                    </Motion.div>
                  );
                })}

                {/* Labels */}
                {milestones.map((m, i) => {
                  const c = getCenter(i);
                  const unlocked = unlockedIndices.includes(i);
                  return (
                    <div
                      key={`lbl-${i}`}
                      className="absolute text-center pointer-events-none"
                      style={{
                        left: c.x - (mLandscape ? 55 : 80),
                        top: c.y + CIRCLE_R + (mLandscape ? 6 : 12),
                        width: mLandscape ? 110 : 160,
                      }}
                    >
                      <span
                        className={`${
                          mLandscape ? "text-[8px]" : "text-[10px]"
                        } px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider inline-block`}
                        style={{ background: `${m.color}20`, color: m.color }}
                      >
                        {m.year}
                      </span>
                      <h3
                        className={`${
                          mLandscape ? "text-[9px]" : "text-xs"
                        } font-bold mt-1 leading-tight ${
                          unlocked ? "text-white/90" : "text-white/25"
                        }`}
                      >
                        {m.title}
                      </h3>
                      {m.subtitle && (
                        <p className={`${mLandscape ? "text-[8px]" : "text-[10px]"} text-white/35 mt-0.5`}>
                          {m.subtitle}
                        </p>
                      )}
                    </div>
                  );
                })}

                {/* Rocket centered on curve with tangent-aligned nose */}
                {rocketPos && (
                  <div
                    className="absolute z-30 pointer-events-none"
                    style={{
                      left: rocketPos.x,
                      top: rocketPos.y,
                      transform: `translate(-50%, -50%) rotate(${rocketPos.angle ?? 45}deg)`,
                      transformOrigin: "center center",
                    }}
                  >
                    <div className={`${mLandscape ? "text-2xl" : "text-4xl"} relative leading-none`}>
                      🚀
                      {exhaustActive && <ExhaustParticles />}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom action button */}
              <div
                className={`fixed ${mLandscape ? "bottom-3" : "bottom-8"} left-1/2 -translate-x-1/2 z-50`}
              >
                {activeIndex < milestones.length - 1 ? (
                  <Motion.button
                    type="button"
                    onClick={handleAdvance}
                    disabled={isFlying}
                    whileHover={{ scale: 1.04, boxShadow: "0 0 50px 10px rgba(236,72,153,0.2)" }}
                    whileTap={{ scale: 0.96 }}
                    className={`${
                      mLandscape ? "px-6 py-2.5 rounded-xl text-sm" : "px-9 py-4 rounded-2xl text-lg"
                    } bg-gradient-to-r from-cyan-500 via-pink-500 to-yellow-500 text-white font-bold shadow-2xl flex items-center gap-3 backdrop-blur-sm disabled:opacity-40 transition-all whitespace-nowrap`}
                  >
                    {isFlying ? (
                      <>
                        <Motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                        >
                          ✨
                        </Motion.span>
                        Warping...
                      </>
                    ) : (
                      <>
                        🚀 Launch to Next Level
                        <span className="text-sm opacity-70 ml-1 hidden sm:inline">
                          ({milestones[activeIndex + 1].title.split(" ").slice(0, 2).join(" ")})
                        </span>
                      </>
                    )}
                  </Motion.button>
                ) : (
                  <Motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`flex ${mLandscape ? "flex-col gap-2" : "flex-row gap-3"} items-center`}
                  >
                    <div
                      className={`${
                        mLandscape ? "px-5 py-2.5 rounded-xl text-sm" : "px-8 py-3.5 rounded-2xl text-base"
                      } bg-gradient-to-r from-yellow-500/15 via-pink-500/15 to-cyan-500/15 border border-yellow-500/20 text-white font-bold backdrop-blur-xl text-center`}
                    >
                      🏆 Journey Complete
                    </div>
                    <Motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleReset}
                      className={`${
                        mLandscape ? "px-5 py-2.5 rounded-xl text-sm" : "px-8 py-3.5 rounded-2xl text-base"
                      } bg-white/[0.06] border border-white/15 text-white font-semibold backdrop-blur-xl hover:bg-white/10 transition-colors flex items-center gap-2`}
                    >
                      🔄 Play Again
                    </Motion.button>
                  </Motion.div>
                )}
              </div>
            </div>
          )}

          {/* Modal */}
          <AnimatePresence>
            {selectedMilestone && (
              <Motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md"
                onClick={() => setSelectedMilestone(null)}
              >
                <MilestoneCard
                  milestone={selectedMilestone}
                  onClose={() => setSelectedMilestone(null)}
                />
              </Motion.div>
            )}
          </AnimatePresence>

          <style>{`
            .hide-scrollbar::-webkit-scrollbar { display: none; }
            .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
          `}</style>
        </>
      )}
    </div>
  );
};

export default MyJourney;
