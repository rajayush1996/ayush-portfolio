import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { getRetroAudioCtx } from "../utils/contraAudio";
import VirtualJoystick from "./VirtualJoystick";
import RotatePrompt from "./RotatePrompt";
import {
  enterGameFullscreen,
  exitGameFullscreen,
  isPortraitPhone,
  isCurrentlyFullscreen,
} from "../utils/mobileGameMode";

const WORLD_WIDTH = 4150;
const CANVAS_W = 960;
const CANVAS_H = 468;
const GROUND_Y = 396;
const GRAVITY = 1750;
const FLAG_X = 3760;

/* ---- Cheerful original Mario-style Web Audio SFX + Overworld loop ---- */
const marioSfx = (kind, muted) => {
  if (muted) return;
  try {
    const ctx = getRetroAudioCtx();
    if (!ctx) return;
    const t = ctx.currentTime;

    const note = (type, f1, f2, dur, vol, delay = 0) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, t + delay);
      if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(24, f2), t + delay + dur);
      g.gain.setValueAtTime(0.001, t + delay);
      g.gain.linearRampToValueAtTime(vol, t + delay + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + delay + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t + delay);
      o.stop(t + delay + dur + 0.015);
    };

    switch (kind) {
      case "jump":
        note("square", 260, 620, 0.14, 0.055);
        break;
      case "coin":
        note("square", 987.77, 987.77, 0.07, 0.055, 0);
        note("square", 1318.51, 1318.51, 0.18, 0.055, 0.065);
        break;
      case "bump":
        note("triangle", 180, 90, 0.09, 0.09);
        break;
      case "stomp":
        note("sawtooth", 340, 120, 0.09, 0.07);
        note("triangle", 520, 260, 0.08, 0.06, 0.03);
        break;
      case "block":
        note("square", 523.25, 523.25, 0.06, 0.05, 0);
        note("square", 659.25, 659.25, 0.06, 0.05, 0.055);
        note("square", 783.99, 783.99, 0.12, 0.06, 0.11);
        break;
      case "hurt":
        note("sawtooth", 240, 80, 0.18, 0.09);
        break;
      case "flag":
        [523, 587, 659, 784, 880, 1046, 1318].forEach((f, i) =>
          note("square", f, f, i === 6 ? 0.35 : 0.08, 0.055, i * 0.075)
        );
        break;
      case "gameover":
        [523, 494, 440, 392, 330, 262].forEach((f, i) =>
          note("triangle", f, f * 0.94, 0.18, 0.08, i * 0.13)
        );
        break;
      default:
        break;
    }
  } catch {
    /* ignore */
  }
};

/* Cheerful original C-major bouncy overworld melody */
const MELODY = [
  523, 0, 659, 0, 784, 0, 659, 0,
  880, 0, 784, 0, 659, 587, 523, 0,
  587, 0, 784, 0, 659, 0, 523, 0,
  440, 0, 523, 587, 659, 0, 0, 0,
];
const BASS = [
  262, 0, 196, 0, 262, 0, 196, 0,
  220, 0, 196, 0, 262, 0, 196, 0,
  196, 0, 147, 0, 262, 0, 196, 0,
  220, 0, 175, 0, 196, 0, 196, 0,
];

/* ---- Career-Mapped Pipes (Checkpoints) ---- */
const CAREER_PIPES = [
  { id: "school", x: 360, h: 62, label: "KV School", year: "2012–2014", color: "#22c55e", note: "12th Science & first code!" },
  { id: "college", x: 960, h: 78, label: "ACE B.Tech", year: "2016–2020", color: "#16a34a", note: "Kurukshetra Univ • Code Jam Qualifier" },
  { id: "psych", x: 1560, h: 70, label: "Psych x86", year: "2021–2022", color: "#22c55e", note: "Mumbai • POS Loan APIs • 90% auto" },
  { id: "kore", x: 2180, h: 86, label: "Kore.ai", year: "2022–2024", color: "#16a34a", note: "SmartAssist • 350+ bugs • v2 routing" },
  { id: "xwola", x: 2800, h: 76, label: "Xwola", year: "2024–2025", color: "#22c55e", note: "RobertoBeach • 15K+ users • 3x scale" },
  { id: "ey", x: 3360, h: 90, label: "EY Lead", year: "2025–Now", color: "#15803d", note: "AWS Lambda 1.5K TPS • Team of 4" },
];

/* ---- Every Brick & `?` Block Belongs to Ayush's Career (wider, super clear labels!) ---- */
const createBlocks = () => [
  /* Cluster 1 — School & College Foundations */
  { id: 1, x: 205, y: 268, w: 62, h: 46, kind: "q", tag: "DSA", color: "#38bdf8", hit: false, bounce: 0, info: "300+ LeetCode problems & strong DSA" },
  { id: 2, x: 500, y: 268, w: 58, h: 46, kind: "brick", tag: "JS", color: "#d97706", hit: false, bounce: 0, info: "JavaScript ES2024+" },
  { id: 3, x: 562, y: 268, w: 60, h: 46, kind: "q", tag: "PY", color: "#facc15", hit: false, bounce: 0, info: "5⭐ Gold Badge in Python (HackerRank)" },
  { id: 4, x: 626, y: 268, w: 58, h: 46, kind: "brick", tag: "TS", color: "#d97706", hit: false, bounce: 0, info: "TypeScript type-safe apps" },
  { id: 5, x: 745, y: 194, w: 64, h: 46, kind: "q", tag: "GCJ", color: "#fb923c", hit: false, bounce: 0, info: "Google Code Jam Qualifier (2018 & 2019)" },

  /* Cluster 2 — Psych x86 & Mswipe */
  { id: 6, x: 1120, y: 268, w: 66, h: 46, kind: "brick", tag: "NODE", color: "#d97706", hit: false, bounce: 0, info: "Node.js microservices" },
  { id: 7, x: 1190, y: 268, w: 64, h: 46, kind: "q", tag: "KYC", color: "#4ade80", hit: false, bounce: 0, info: "Mswipe Mob2.0 & Razorpay eNACH KYC" },
  { id: 8, x: 1258, y: 268, w: 60, h: 46, kind: "brick", tag: "NG", color: "#d97706", hit: false, bounce: 0, info: "Angular enterprise web apps" },
  { id: 9, x: 1365, y: 198, w: 68, h: 46, kind: "q", tag: "LINK", color: "#22d3ee", hit: false, bounce: 0, info: "Mswipe Pay By Link payment API" },

  /* Cluster 3 — Kore.ai & SmartAssist */
  { id: 10, x: 1735, y: 268, w: 66, h: 46, kind: "q", tag: "AI", color: "#a855f7", hit: false, bounce: 0, info: "SmartAssist AI Contact Center features" },
  { id: 11, x: 1805, y: 268, w: 60, h: 46, kind: "brick", tag: "DB", color: "#d97706", hit: false, bounce: 0, info: "MongoDB indexing & aggregations" },
  { id: 12, x: 1869, y: 268, w: 70, h: 46, kind: "q", tag: "350+", color: "#fb7185", hit: false, bounce: 0, info: "350+ critical & medium bugs resolved" },
  { id: 13, x: 1990, y: 194, w: 64, h: 46, kind: "q", tag: "1UP", color: "#22c55e", hit: false, bounce: 0, info: "Rank 552 HackerRank! +1 Extra Life" },

  /* Cluster 4 — Xwola & RobertoBeach */
  { id: 14, x: 2350, y: 268, w: 62, h: 46, kind: "brick", tag: "MQ", color: "#d97706", hit: false, bounce: 0, info: "RabbitMQ async queues" },
  { id: 15, x: 2416, y: 268, w: 74, h: 46, kind: "q", tag: "REDIS", color: "#ef4444", hit: false, bounce: 0, info: "Redis caching — 40% lower latency" },
  { id: 16, x: 2494, y: 268, w: 72, h: 46, kind: "brick", tag: "REACT", color: "#d97706", hit: false, bounce: 0, info: "React modern frontend architecture" },
  { id: 17, x: 2605, y: 194, w: 72, h: 46, kind: "q", tag: "15K+", color: "#facc15", hit: false, bounce: 0, info: "RobertoBeach — 15K+ monthly users, 3x throughput" },

  /* Cluster 5 — Ernst & Young (Senior Tech Lead) */
  { id: 18, x: 2960, y: 268, w: 66, h: 46, kind: "q", tag: "AWS", color: "#f97316", hit: false, bounce: 0, info: "AWS Lambda — 1.5K TPS, p95 < 120ms" },
  { id: 19, x: 3030, y: 268, w: 66, h: 46, kind: "brick", tag: "JEST", color: "#d97706", hit: false, bounce: 0, info: "Unit & integration testing with Jest" },
  { id: 20, x: 3100, y: 268, w: 74, h: 46, kind: "q", tag: "CI/CD", color: "#38bdf8", hit: false, bounce: 0, info: "Deploy CoE — 40% fewer failures" },
  { id: 21, x: 3200, y: 194, w: 72, h: 46, kind: "q", tag: "LEAD", color: "#ec4899", hit: false, bounce: 0, info: "Leading & mentoring a team of 4 engineers" },
  { id: 22, x: 3520, y: 268, w: 80, h: 46, kind: "q", tag: "COPILOT", color: "#a78bfa", hit: false, bounce: 0, info: "GitHub Copilot AI-assisted dev velocity" },
];

const SKILL_COIN_LABELS = [
  "JS", "TS", "NODE", "REACT", "NG", "JAVA", "SB", "PY",
  "MONGO", "REDIS", "MQ", "AWS", "DOCKER", "CI", "JEST", "GIT",
];

const createInitialState = () => ({
  player: {
    x: 90,
    y: GROUND_Y - 42,
    vx: 0,
    vy: 0,
    w: 28,
    h: 42,
    onGround: true,
    facing: 1,
    hp: 3,
    invuln: 0,
    coyote: 0,
    runFrame: 0,
  },
  blocks: createBlocks(),
  coins: SKILL_COIN_LABELS.map((label, i) => ({
    id: i,
    label,
    x: 280 + i * 210 + (i % 2) * 30,
    y: i % 3 === 0 ? 235 : 330,
    taken: false,
  })),
  enemies: [
    { id: 1, tag: "BUG", x: 670, y: GROUND_Y - 28, vx: -65, minX: 440, maxX: 900, dead: false, deadTimer: 0, color: "#92400e" },
    { id: 2, tag: "409", x: 1320, y: GROUND_Y - 28, vx: -75, minX: 1050, maxX: 1500, dead: false, deadTimer: 0, color: "#7c2d12" },
    { id: 3, tag: "BUG", x: 1920, y: GROUND_Y - 28, vx: -85, minX: 1650, maxX: 2120, dead: false, deadTimer: 0, color: "#991b1b" },
    { id: 4, tag: "503", x: 2540, y: GROUND_Y - 28, vx: -90, minX: 2260, maxX: 2740, dead: false, deadTimer: 0, color: "#581c87" },
    { id: 5, tag: "LAG", x: 3140, y: GROUND_Y - 28, vx: -95, minX: 2880, maxX: 3300, dead: false, deadTimer: 0, color: "#9a3412" },
    { id: 6, tag: "BUG", x: 3580, y: GROUND_Y - 28, vx: -80, minX: 3440, maxX: 3700, dead: false, deadTimer: 0, color: "#be123c" },
  ],
  popups: [],
  reachedPipes: [],
  cameraX: 0,
  score: 0,
  coinCount: 0,
  time: 0,
  flagY: 138,
  flagSliding: false,
  phase: "playing", /* playing | won | over */
});

const MarioGame = ({ muted, onToggleMute, onSwitchHub }) => {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const toggleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };
  const gameRef = useRef(createInitialState());
  const keysRef = useRef({ left: false, right: false, jump: false, jumpHeld: false, run: false });
  const rafRef = useRef(null);
  const musicTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [bootPct, setBootPct] = useState(1);
  const [bootDone, setBootDone] = useState(false);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [showJoystick, setShowJoystick] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [needsRotate, setNeedsRotate] = useState(false);
  const [rotateDismissed, setRotateDismissed] = useState(false);
  const [toast, setToast] = useState(null);
  const [hud, setHud] = useState({
    hp: 3,
    score: 0,
    coins: 0,
    pipes: 0,
    phase: "playing",
    progressPct: 0,
  });

  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const musicOnRef = useRef(musicOn);
  musicOnRef.current = musicOn;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  /* Auto-detect touch/mobile + portrait rotate check + fullscreen sync */
  useEffect(() => {
    const check = () => {
      const touch =
        window.matchMedia("(pointer: coarse)").matches ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 1024;
      setIsTouchDevice(touch);
      if (touch) setShowJoystick(true);
      setNeedsRotate(isPortraitPhone());
      if (!isPortraitPhone()) setRotateDismissed(false);
    };
    const onFsChange = () => setIsFullscreen(isCurrentlyFullscreen());
    check();
    onFsChange();
    window.addEventListener("resize", check);
    window.addEventListener("orientationchange", check);
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      window.removeEventListener("resize", check);
      window.removeEventListener("orientationchange", check);
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, []);

  const handleBackToHub = useCallback(async () => {
    await exitGameFullscreen();
    onSwitchHub();
  }, [onSwitchHub]);

  /* Fast honest 1% -> 100% loader */
  useEffect(() => {
    let cancelled = false;
    let p = 1;
    const id = setInterval(() => {
      if (cancelled) return;
      p = Math.min(100, p + Math.ceil((100 - p) / 4) + 3);
      setBootPct(p);
      if (p >= 100) {
        clearInterval(id);
        setTimeout(() => !cancelled && setBootDone(true), 160);
      }
    }, 32);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  /* Overworld bouncy melody loop */
  useEffect(() => {
    if (musicTimerRef.current) {
      clearInterval(musicTimerRef.current);
      musicTimerRef.current = null;
    }
    if (!started || paused || !musicOn || muted || hud.phase !== "playing") return;

    let step = 0;
    musicTimerRef.current = setInterval(() => {
      if (mutedRef.current || !musicOnRef.current || pausedRef.current) return;
      try {
        const ctx = getRetroAudioCtx();
        if (!ctx || ctx.state !== "running") return;
        const t = ctx.currentTime;
        const m = MELODY[step % MELODY.length];
        const b = BASS[step % BASS.length];
        if (m > 0) {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "square";
          o.frequency.setValueAtTime(m, t);
          g.gain.setValueAtTime(0.018, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
          o.connect(g).connect(ctx.destination);
          o.start(t);
          o.stop(t + 0.14);
        }
        if (b > 0) {
          const o2 = ctx.createOscillator();
          const g2 = ctx.createGain();
          o2.type = "triangle";
          o2.frequency.setValueAtTime(b, t);
          g2.gain.setValueAtTime(0.045, t);
          g2.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
          o2.connect(g2).connect(ctx.destination);
          o2.start(t);
          o2.stop(t + 0.15);
        }
        step += 1;
      } catch {
        /* ignore */
      }
    }, 150);

    return () => {
      if (musicTimerRef.current) clearInterval(musicTimerRef.current);
    };
  }, [started, paused, musicOn, muted, hud.phase]);

  const showToast = useCallback((info) => {
    setToast(info);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const syncHud = useCallback((g) => {
    setHud({
      hp: g.player.hp,
      score: g.score,
      coins: g.coinCount,
      pipes: g.reachedPipes.length,
      phase: g.phase,
      progressPct: Math.min(100, Math.round((g.player.x / FLAG_X) * 100)),
    });
  }, []);

  const restart = useCallback(
    (requestMobileFs = false) => {
      getRetroAudioCtx();
      if (requestMobileFs && isTouchDevice && stageRef.current) {
        enterGameFullscreen(stageRef.current);
      }
      gameRef.current = createInitialState();
      setPaused(false);
      setToast(null);
      setStarted(true);
      syncHud(gameRef.current);
    },
    [syncHud, isTouchDevice]
  );

  const handleJoystick = useCallback((dirs) => {
    keysRef.current.left = dirs.left;
    keysRef.current.right = dirs.right;
  }, []);

  /* Clear keys on blur */
  useEffect(() => {
    const clear = () => {
      keysRef.current = { left: false, right: false, jump: false, jumpHeld: false, run: false };
    };
    window.addEventListener("blur", clear);
    return () => window.removeEventListener("blur", clear);
  }, []);

  /* Keyboard */
  useEffect(() => {
    const onDown = (e) => {
      if (e.code === "KeyP" || e.code === "Escape") {
        if (started && gameRef.current.phase === "playing") {
          e.preventDefault();
          setPaused((p) => !p);
        }
        return;
      }
      if (e.code === "KeyM") {
        onToggleMute();
        return;
      }
      if (["ArrowLeft", "KeyA"].includes(e.code)) keysRef.current.left = true;
      if (["ArrowRight", "KeyD"].includes(e.code)) keysRef.current.right = true;
      if (["ShiftLeft", "ShiftRight"].includes(e.code)) keysRef.current.run = true;
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
        e.preventDefault();
        keysRef.current.jump = true;
        keysRef.current.jumpHeld = true;
      }
    };
    const onUp = (e) => {
      if (["ArrowLeft", "KeyA"].includes(e.code)) keysRef.current.left = false;
      if (["ArrowRight", "KeyD"].includes(e.code)) keysRef.current.right = false;
      if (["ShiftLeft", "ShiftRight"].includes(e.code)) keysRef.current.run = false;
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
        keysRef.current.jump = false;
        keysRef.current.jumpHeld = false;
      }
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [started, onToggleMute]);

  /* 60fps Game Loop */
  useEffect(() => {
    if (!started) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const addPopup = (g, x, y, text, color = "#fff") => {
      g.popups.push({ x, y, text, color, life: 1.0, maxLife: 1.0 });
    };

    const drawSky = (g) => {
      const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      sky.addColorStop(0, "#3b82f6");
      sky.addColorStop(0.65, "#60a5fa");
      sky.addColorStop(1, "#bae6fd");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      /* Puffy clouds */
      for (let i = 0; i < 12; i++) {
        const cx = (((i * 220 - g.cameraX * 0.22) % (CANVAS_W + 260)) + (CANVAS_W + 260)) % (CANVAS_W + 260) - 90;
        const cy = 58 + (i % 3) * 34;
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.beginPath();
        ctx.arc(cx, cy, 20, 0, Math.PI * 2);
        ctx.arc(cx + 22, cy - 8, 24, 0, Math.PI * 2);
        ctx.arc(cx + 46, cy, 19, 0, Math.PI * 2);
        ctx.fill();
      }

      /* Rolling green hills */
      for (let i = 0; i < 10; i++) {
        const hx = (((i * 340 - g.cameraX * 0.35) % (CANVAS_W + 380)) + (CANVAS_W + 380)) % (CANVAS_W + 380) - 160;
        ctx.fillStyle = i % 2 === 0 ? "#16a34a" : "#22c55e";
        ctx.beginPath();
        ctx.arc(hx, GROUND_Y, 95 + (i % 2) * 35, Math.PI, 0);
        ctx.fill();
      }
    };

    const drawGround = (g) => {
      const startTile = Math.floor(g.cameraX / 40) * 40;
      for (let wx = startTile; wx < g.cameraX + CANVAS_W + 40; wx += 40) {
        const sx = wx - g.cameraX;
        /* Classic terracotta brick ground */
        ctx.fillStyle = "#c2410c";
        ctx.fillRect(sx, GROUND_Y, 40, CANVAS_H - GROUND_Y);
        ctx.strokeStyle = "#7c2d12";
        ctx.lineWidth = 2;
        ctx.strokeRect(sx, GROUND_Y, 40, 26);
        ctx.strokeRect(sx, GROUND_Y + 26, 40, 26);
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(sx, GROUND_Y - 3, 40, 8);
      }
    };

    const drawPipes = (g) => {
      for (const pipe of CAREER_PIPES) {
        const sx = pipe.x - g.cameraX;
        if (sx < -110 || sx > CANVAS_W + 110) continue;
        const done = g.reachedPipes.includes(pipe.id);
        const py = GROUND_Y - pipe.h;

        /* Pipe shaft */
        ctx.fillStyle = done ? "#15803d" : "#22c55e";
        ctx.fillRect(sx + 6, py + 20, 56, pipe.h - 20);
        ctx.fillStyle = "#86efac";
        ctx.fillRect(sx + 12, py + 20, 10, pipe.h - 20);
        ctx.strokeStyle = "#052e16";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(sx + 6, py + 20, 56, pipe.h - 20);

        /* Pipe rim */
        ctx.fillStyle = done ? "#16a34a" : "#4ade80";
        ctx.fillRect(sx, py, 68, 22);
        ctx.strokeRect(sx, py, 68, 22);

        /* Company / Milestone badge above pipe */
        ctx.fillStyle = done ? "#facc15" : "rgba(15,23,42,0.88)";
        ctx.beginPath();
        ctx.roundRect(sx - 10, py - 30, 88, 22, 6);
        ctx.fill();
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = done ? "#0f172a" : "#fff";
        ctx.fillText(done ? `✓ ${pipe.label}` : pipe.label, sx + 34, py - 15);
        ctx.textAlign = "left";
      }
    };

    const drawBlocks = (g) => {
      for (const bl of g.blocks) {
        const sx = bl.x - g.cameraX;
        if (sx < -100 || sx > CANVAS_W + 100) continue;
        const by = bl.y - bl.bounce;
        const cx = sx + bl.w / 2;

        if (bl.kind === "q") {
          /* Bright, unmistakable career `?` block with ALWAYS-visible crisp label */
          ctx.fillStyle = bl.hit ? "#334155" : bl.color;
          ctx.beginPath();
          ctx.roundRect(sx, by, bl.w, bl.h, 8);
          ctx.fill();
          ctx.strokeStyle = bl.hit ? "#64748b" : "#0f172a";
          ctx.lineWidth = 3;
          ctx.stroke();

          /* Highlight top strip */
          ctx.fillStyle = bl.hit ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.35)";
          ctx.fillRect(sx + 6, by + 4, bl.w - 12, 6);

          /* Small corner `?` or checkmark badge */
          ctx.font = "900 10px monospace";
          ctx.textAlign = "right";
          ctx.fillStyle = bl.hit ? "#4ade80" : "#0f172a";
          ctx.fillText(bl.hit ? "✓" : "?", sx + bl.w - 6, by + 13);

          /* Bold high-contrast tile name centered with crisp pill backing */
          ctx.font = "900 13px Arial, sans-serif";
          ctx.textAlign = "center";
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = "#0f172a";
          ctx.strokeText(bl.tag, cx, by + bl.h / 2 + 8);
          ctx.fillStyle = "#ffffff";
          ctx.fillText(bl.tag, cx, by + bl.h / 2 + 8);
          ctx.textAlign = "left";
        } else {
          /* Warm brick tile with clear centered name */
          ctx.fillStyle = "#b45309";
          ctx.beginPath();
          ctx.roundRect(sx, by, bl.w, bl.h, 6);
          ctx.fill();
          ctx.strokeStyle = "#451a03";
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = "#fb923c";
          ctx.fillRect(sx + 5, by + 4, bl.w - 10, 5);
          ctx.fillStyle = "rgba(0,0,0,0.22)";
          ctx.fillRect(sx + 2, by + bl.h - 6, bl.w - 4, 4);

          ctx.font = "900 13px Arial, sans-serif";
          ctx.textAlign = "center";
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = "#0f172a";
          ctx.strokeText(bl.tag, cx, by + bl.h / 2 + 6);
          ctx.fillStyle = "#fef3c7";
          ctx.fillText(bl.tag, cx, by + bl.h / 2 + 6);
          ctx.textAlign = "left";
        }
      }
    };

    const drawCoins = (g) => {
      for (const coin of g.coins) {
        if (coin.taken) continue;
        const sx = coin.x - g.cameraX;
        if (sx < -40 || sx > CANVAS_W + 40) continue;
        const bob = Math.sin(g.time * 5 + coin.id) * 4;
        const w = 14 + Math.abs(Math.sin(g.time * 4 + coin.id)) * 12;

        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.ellipse(sx, coin.y + bob, w * 0.5, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#a16207";
        ctx.lineWidth = 2;
        ctx.stroke();

        if (w > 18) {
          ctx.font = "bold 8px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#713f12";
          ctx.fillText(coin.label, sx, coin.y + bob + 3);
          ctx.textAlign = "left";
        }
      }
    };

    const drawFlagAndCastle = (g) => {
      const fx = FLAG_X - g.cameraX;
      if (fx > -220 && fx < CANVAS_W + 300) {
        /* Flagpole */
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(fx, 118, 8, GROUND_Y - 118);
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(fx + 4, 114, 9, 0, Math.PI * 2);
        ctx.fill();

        /* EY Victory Flag */
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.moveTo(fx, g.flagY);
        ctx.lineTo(fx - 64, g.flagY + 18);
        ctx.lineTo(fx, g.flagY + 36);
        ctx.closePath();
        ctx.fill();
        ctx.font = "900 10px monospace";
        ctx.fillStyle = "#0f172a";
        ctx.fillText("EY", fx - 32, g.flagY + 22);

        /* Castle */
        const cx = fx + 95;
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(cx, GROUND_Y - 130, 150, 130);
        ctx.fillStyle = "#64748b";
        ctx.fillRect(cx + 32, GROUND_Y - 185, 86, 60);
        /* Battlements */
        for (let bx = cx; bx < cx + 150; bx += 30) {
          ctx.fillStyle = "#cbd5e1";
          ctx.fillRect(bx, GROUND_Y - 144, 18, 16);
        }
        /* Door */
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(cx + 75, GROUND_Y - 40, 26, Math.PI, 0);
        ctx.lineTo(cx + 101, GROUND_Y);
        ctx.lineTo(cx + 49, GROUND_Y);
        ctx.closePath();
        ctx.fill();
        ctx.font = "bold 12px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#facc15";
        ctx.fillText("EY LEAD CASTLE", cx + 75, GROUND_Y - 155);
        ctx.textAlign = "left";
      }
    };

    const drawEnemies = (g) => {
      for (const e of g.enemies) {
        if (e.dead && e.deadTimer <= 0) continue;
        const sx = e.x - g.cameraX;
        if (sx < -50 || sx > CANVAS_W + 50) continue;

        if (e.dead) {
          ctx.fillStyle = e.color;
          ctx.fillRect(sx, GROUND_Y - 10, 32, 10);
          continue;
        }
        /* Classic Goomba-shaped bug enemy */
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(sx + 15, e.y + 12, 15, Math.PI, 0);
        ctx.lineTo(sx + 30, e.y + 22);
        ctx.lineTo(sx, e.y + 22);
        ctx.closePath();
        ctx.fill();
        /* Angry eyes */
        ctx.fillStyle = "#fff";
        ctx.fillRect(sx + 6, e.y + 9, 6, 5);
        ctx.fillRect(sx + 18, e.y + 9, 6, 5);
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(sx + 8, e.y + 10, 3, 3);
        ctx.fillRect(sx + 19, e.y + 10, 3, 3);
        /* Tag */
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fde047";
        ctx.fillText(e.tag, sx + 15, e.y - 4);
        ctx.textAlign = "left";
        /* Feet */
        const step = Math.sin(g.time * 12 + e.id) * 3;
        ctx.fillStyle = "#1c1917";
        ctx.fillRect(sx + 2 + step, e.y + 22, 10, 6);
        ctx.fillRect(sx + 18 - step, e.y + 22, 10, 6);
      }
    };

    const drawPlayer = (g) => {
      const p = g.player;
      if (p.invuln > 0 && Math.floor(g.time * 16) % 2 === 0) return;
      const sx = p.x - g.cameraX;
      const sy = p.y;
      const dir = p.facing;

      ctx.save();
      ctx.translate(sx + p.w / 2, sy + p.h / 2);

      /* Legs / overalls */
      const stride = p.onGround && Math.abs(p.vx) > 20 ? Math.sin(p.runFrame * 14) * 6 : 0;
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(-8 + stride, 8, 8, 13);
      ctx.fillRect(1 - stride, 8, 8, 13);
      /* Torso */
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(-10, -6, 20, 14);
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(-7, 0, 14, 10);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-5, 1, 3, 3);
      ctx.fillRect(2, 1, 3, 3);
      /* Head */
      ctx.fillStyle = "#fdba74";
      ctx.fillRect(-8, -20, 16, 15);
      /* Eye & mustache */
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(dir > 0 ? 2 : -5, -14, 3, 4);
      ctx.fillRect(dir > 0 ? 1 : -8, -9, 8, 3);
      /* Classic red cap */
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(-9, -22, 18, 6);
      ctx.fillRect(dir > 0 ? -4 : -12, -17, 16, 3);
      ctx.restore();
    };

    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const g = gameRef.current;

      if (!pausedRef.current) {
        g.time += dt;
        const p = g.player;
        const k = keysRef.current;

        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);

        /* Animate bounced blocks */
        for (const bl of g.blocks) {
          if (bl.bounce > 0) bl.bounce = Math.max(0, bl.bounce - 65 * dt);
        }

        if (g.phase === "playing") {
          const speed = k.run ? 350 : 255;
          let mx = 0;
          if (k.left) mx -= 1;
          if (k.right) mx += 1;
          p.vx = mx * speed;
          if (mx !== 0) {
            p.facing = mx;
            p.runFrame += dt;
          }

          if (k.jump && (p.onGround || p.coyote > 0)) {
            p.vy = -685;
            p.onGround = false;
            p.coyote = 0;
            marioSfx("jump", mutedRef.current);
          }
          if (!k.jumpHeld && p.vy < -280) {
            p.vy *= 0.85;
          }

          p.coyote = p.onGround ? 0.1 : Math.max(0, p.coyote - dt);

          /* Horizontal move & pipe side collision */
          p.x = Math.max(g.cameraX + 4, Math.min(WORLD_WIDTH - 40, p.x + p.vx * dt));
          p.y += p.vy * dt;
          p.vy += GRAVITY * dt;

          p.onGround = false;

          /* Ground collision */
          if (p.y + p.h >= GROUND_Y) {
            p.y = GROUND_Y - p.h;
            p.vy = 0;
            p.onGround = true;
          }

          /* Career Pipes (stand on top & unlock milestone!) */
          for (const pipe of CAREER_PIPES) {
            const py = GROUND_Y - pipe.h;
            if (p.x + p.w > pipe.x && p.x < pipe.x + 68 && p.y + p.h > py) {
              const prevBottom = p.y + p.h - p.vy * dt;
              if (p.vy >= 0 && prevBottom <= py + 18) {
                p.y = py - p.h;
                p.vy = 0;
                p.onGround = true;
              } else if (p.x + p.w / 2 < pipe.x + 34) {
                p.x = pipe.x - p.w;
              } else {
                p.x = pipe.x + 68;
              }
            }
            if (!g.reachedPipes.includes(pipe.id) && p.x + p.w / 2 >= pipe.x + 10) {
              g.reachedPipes.push(pipe.id);
              g.score += 300;
              marioSfx("block", mutedRef.current);
              addPopup(g, pipe.x + 34, py - 38, `✓ ${pipe.label}`, "#facc15");
              showToast({ title: `${pipe.label} (${pipe.year})`, note: pipe.note });
              syncHud(g);
            }
          }

          /* Career Bricks & `?` Blocks (bonk from below OR stand on top!) */
          for (const bl of g.blocks) {
            if (p.x + p.w > bl.x + 2 && p.x < bl.x + bl.w - 2) {
              const prevTop = p.y - p.vy * dt;
              const prevBottom = p.y + p.h - p.vy * dt;
              /* Land on top */
              if (p.vy >= 0 && prevBottom <= bl.y + 14 && p.y + p.h >= bl.y) {
                p.y = bl.y - p.h;
                p.vy = 0;
                p.onGround = true;
              } else if (p.vy < 0 && prevTop >= bl.y + bl.h - 14 && p.y <= bl.y + bl.h) {
                /* Head-bonk from below! */
                p.y = bl.y + bl.h;
                p.vy = 80;
                bl.bounce = 10;
                if (!bl.hit) {
                  bl.hit = true;
                  g.score += bl.kind === "q" ? 200 : 100;
                  if (bl.tag === "1UP") {
                    p.hp += 1;
                    addPopup(g, bl.x + 20, bl.y - 16, "+1 LIFE!", "#4ade80");
                  } else {
                    addPopup(g, bl.x + 20, bl.y - 16, `${bl.tag}! +200`, "#fef08a");
                  }
                  showToast({ title: bl.tag, note: bl.info });
                  marioSfx("block", mutedRef.current);
                  syncHud(g);
                } else {
                  marioSfx("bump", mutedRef.current);
                }
              }
            }
          }

          /* Skill Coins */
          for (const coin of g.coins) {
            if (coin.taken) continue;
            if (Math.hypot(p.x + p.w / 2 - coin.x, p.y + p.h / 2 - coin.y) < 30) {
              coin.taken = true;
              g.coinCount += 1;
              g.score += 100;
              addPopup(g, coin.x, coin.y - 12, coin.label, "#fde047");
              marioSfx("coin", mutedRef.current);
              syncHud(g);
            }
          }

          /* Enemies (stomp from above to squish!) */
          for (const e of g.enemies) {
            if (e.dead) {
              e.deadTimer = Math.max(0, e.deadTimer - dt);
              continue;
            }
            e.x += e.vx * dt;
            if (e.x < e.minX) e.vx = Math.abs(e.vx);
            if (e.x > e.maxX) e.vx = -Math.abs(e.vx);

            if (p.x + p.w > e.x && p.x < e.x + 30 && p.y + p.h > e.y && p.y < e.y + 28) {
              if (p.vy > 0 && p.y + p.h - p.vy * dt <= e.y + 14) {
                /* Stomp! */
                e.dead = true;
                e.deadTimer = 0.7;
                p.vy = -440;
                g.score += 200;
                addPopup(g, e.x + 15, e.y - 10, `FIXED ${e.tag}! +200`, "#4ade80");
                marioSfx("stomp", mutedRef.current);
                syncHud(g);
              } else if (p.invuln <= 0) {
                p.hp -= 1;
                p.invuln = 1.4;
                p.vy = -340;
                addPopup(g, p.x, p.y - 14, "-1 LIFE", "#fb7185");
                marioSfx("hurt", mutedRef.current);
                if (p.hp <= 0) {
                  g.phase = "over";
                  marioSfx("gameover", mutedRef.current);
                }
                syncHud(g);
              }
            }
          }

          /* Flagpole Victory! */
          if (p.x + p.w >= FLAG_X) {
            g.phase = "won";
            g.flagSliding = true;
            g.score += 1000;
            marioSfx("flag", mutedRef.current);
            confetti({ particleCount: 180, spread: 100, origin: { y: 0.45 } });
            syncHud(g);
          }

          /* Camera follow */
          const targetCam = Math.max(0, Math.min(WORLD_WIDTH - CANVAS_W, p.x - CANVAS_W * 0.35));
          g.cameraX += (targetCam - g.cameraX) * Math.min(1, dt * 6);
        } else if (g.flagSliding && g.flagY < GROUND_Y - 52) {
          g.flagY += 180 * dt;
        }

        /* Floating popups */
        for (let i = g.popups.length - 1; i >= 0; i--) {
          const pop = g.popups[i];
          pop.y -= 42 * dt;
          pop.life -= dt;
          if (pop.life <= 0) g.popups.splice(i, 1);
        }
      }

      /* Draw Frame */
      drawSky(g);
      drawGround(g);
      drawPipes(g);
      drawBlocks(g);
      drawCoins(g);
      drawFlagAndCastle(g);
      drawEnemies(g);
      drawPlayer(g);

      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      for (const pop of g.popups) {
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = "#0f172a";
        ctx.fillText(pop.text, pop.x - g.cameraX + 1, pop.y + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x - g.cameraX, pop.y);
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = "left";

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [started, showToast, syncHud]);

  const setKey = (key, val) => (e) => {
    e.preventDefault();
    if (key === "jump") keysRef.current.jumpHeld = val;
    keysRef.current[key] = val;
  };

  return (
    <div className="relative z-10 w-full pt-16 pb-16">
      {/* iOS / portrait phone soft rotate prompt */}
      {needsRotate && !rotateDismissed && (
        <RotatePrompt
          title="Super Ayush Bros"
          onContinue={() => setRotateDismissed(true)}
          onBack={handleBackToHub}
        />
      )}

      {/* Compact edge-to-edge toolbar */}
      <div className="w-full px-4 md:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-[#060a14]/90 border-b border-white/10">
        <div className="flex items-center gap-3">
          <h1 className="text-lg md:text-xl font-black bg-gradient-to-r from-red-400 via-yellow-300 to-green-400 bg-clip-text text-transparent">
            Super Ayush Bros
          </h1>
          <span className="hidden lg:inline text-white/50 text-xs">
            Every tile, pipe &amp; coin belongs to my career
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSwitchHub}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold"
          >
            🕹️ All Games
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold"
          >
            ⛶ Fullscreen
          </button>
          <button
            type="button"
            onClick={() => setShowJoystick((s) => !s)}
            className={`px-3 py-1.5 rounded-full border text-xs font-semibold ${
              showJoystick
                ? "bg-purple-500/20 border-purple-400/40 text-purple-200"
                : "bg-white/5 border-white/15 text-white/60"
            }`}
          >
            🕹️ {showJoystick ? "Stick ON" : "Stick OFF"}
          </button>
          <button
            type="button"
            onClick={() => setMusicOn((m) => !m)}
            className={`px-3 py-1.5 rounded-full border text-xs font-semibold ${
              musicOn
                ? "bg-green-500/20 border-green-400/40 text-green-200"
                : "bg-white/5 border-white/15 text-white/50"
            }`}
          >
            🎵 {musicOn ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "Unmute sound" : "Mute sound"}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs"
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </div>
      </div>

      {/* Full-viewport game stage */}
      <div
        ref={stageRef}
        className={`game-stage relative w-full bg-[#3b82f6] overflow-hidden flex items-center justify-center ${
          isFullscreen ? "h-screen" : "h-[calc(100vh-128px)] min-h-[380px]"
        }`}
      >
        {/* Floating translucent HUD with built-in Back/Exit button */}
        {started && (
          <div className="absolute top-2.5 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 bg-black/55 backdrop-blur-md border border-white/15 rounded-xl px-3 py-1.5 text-xs font-mono pointer-events-auto">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
              <button
                type="button"
                onClick={handleBackToHub}
                aria-label="Exit game and return to hub"
                className="px-2.5 py-0.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold"
              >
                ← Back
              </button>
              <span className="text-rose-400 font-bold">{"❤️".repeat(Math.max(0, hud.hp))}</span>
              <span className="text-yellow-300 font-bold">COINS {hud.coins}/{SKILL_COIN_LABELS.length}</span>
              <span className="text-cyan-300 font-bold">SCORE {hud.score}</span>
              <span className="text-green-300 font-bold">PIPES {hud.pipes}/{CAREER_PIPES.length}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white/90"
              >
                {paused ? "Resume" : "Pause"}
              </button>
              <button type="button" onClick={() => restart(false)} className="text-white/80 hover:text-white underline">
                Restart
              </button>
            </div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="w-full h-full object-fill md:object-contain block select-none"
        />

        {/* Progress strip pinned at bottom edge of stage */}
        {started && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/30 z-20">
            <div
              className="h-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-400 transition-all duration-150"
              style={{ width: `${hud.progressPct}%` }}
            />
          </div>
        )}

        {/* Overlay Ergonomic Horizontal Joystick + Arcade Buttons */}
        {started && showJoystick && hud.phase === "playing" && (
          <div className="game-safe-area absolute bottom-3 left-0 right-0 z-30 flex items-end justify-between pointer-events-none select-none">
            <div className="pointer-events-auto opacity-95">
              <VirtualJoystick
                onDirectionChange={handleJoystick}
                size={isTouchDevice ? 138 : 122}
                mode="horizontal"
              />
            </div>
            <div className="pointer-events-auto flex items-end gap-4 opacity-95 pb-1">
              <button
                type="button"
                onPointerDown={setKey("run", true)}
                onPointerUp={setKey("run", false)}
                onPointerLeave={setKey("run", false)}
                onPointerCancel={setKey("run", false)}
                onContextMenu={(e) => e.preventDefault()}
                style={{ touchAction: "none", WebkitTouchCallout: "none" }}
                className="w-[70px] h-[70px] sm:w-[76px] sm:h-[76px] rounded-full bg-orange-500/85 active:scale-95 border-2 border-yellow-300 font-black text-xs text-white shadow-xl"
              >
                RUN
              </button>
              <button
                type="button"
                onPointerDown={setKey("jump", true)}
                onPointerUp={setKey("jump", false)}
                onPointerLeave={setKey("jump", false)}
                onPointerCancel={setKey("jump", false)}
                onContextMenu={(e) => e.preventDefault()}
                style={{ touchAction: "none", WebkitTouchCallout: "none" }}
                className="w-[82px] h-[82px] sm:w-[88px] sm:h-[88px] mb-5 rounded-full bg-green-500/90 active:scale-95 border-2 border-green-200 font-black text-sm text-white shadow-xl"
              >
                JUMP
              </button>
            </div>
          </div>
        )}

        {/* Floating career block toast */}
        <AnimatePresence>
          {toast && (
            <Motion.div
              key={toast.title}
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl bg-black/85 backdrop-blur-md border border-yellow-400/60 text-center max-w-[92%]"
            >
              <div className="text-xs font-black text-yellow-300">⭐ {toast.title}</div>
              <div className="text-[11px] text-white/85">{toast.note}</div>
            </Motion.div>
          )}
        </AnimatePresence>

        {/* 1% -> 100% Preloader & Start */}
        {!started && (
          <div className="absolute inset-0 bg-[#0b1f3a]/92 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <span className="text-[11px] font-mono tracking-[0.3em] text-yellow-300 uppercase mb-2">
              Career Tile Platformer
            </span>
            <h2 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-red-400 via-yellow-300 to-green-400 bg-clip-text text-transparent mb-4">
              SUPER AYUSH BROS
            </h2>

            {!bootDone ? (
              <div className="w-full max-w-md space-y-2.5">
                <div className="flex justify-between text-xs font-mono text-yellow-300">
                  <span>Loading career blocks, pipes &amp; audio...</span>
                  <span className="tabular-nums font-black">{bootPct}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden border border-white/20">
                  <div
                    className="h-full bg-gradient-to-r from-green-400 via-yellow-300 to-red-400 transition-all duration-100"
                    style={{ width: `${bootPct}%` }}
                  />
                </div>
              </div>
            ) : (
              <>
                <p className="text-white/75 text-xs sm:text-sm max-w-lg mb-5">
                  Bonk every <strong className="text-yellow-300">?</strong> block (DSA, PY, AWS, Redis, Lead), stomp{" "}
                  <strong className="text-rose-300">BUG / 409 / 503</strong> enemies, collect skill coins, and reach the{" "}
                  <strong className="text-green-300">EY Lead Castle</strong> flagpole!
                </p>
                <Motion.button
                  type="button"
                  onClick={() => restart(true)}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.96 }}
                  className="px-9 py-3.5 rounded-full bg-gradient-to-r from-yellow-300 via-orange-400 to-red-500 text-slate-950 font-black text-lg shadow-2xl"
                >
                  ▶ START CAREER RUN
                </Motion.button>
              </>
            )}
          </div>
        )}

        {/* Pause */}
        {started && paused && hud.phase === "playing" && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-30">
            <h3 className="text-4xl font-black text-yellow-300 mb-4">PAUSED</h3>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="px-8 py-2.5 rounded-full bg-gradient-to-r from-green-400 to-yellow-300 text-slate-950 font-black"
            >
              ▶ Resume
            </button>
          </div>
        )}

        {/* Game Over */}
        {started && hud.phase === "over" && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <h3 className="text-4xl font-black text-rose-400 mb-2">GAME OVER</h3>
            <p className="text-white/75 font-mono text-sm mb-5">
              Score: {hud.score} &bull; Coins: {hud.coins} &bull; Pipes: {hud.pipes}/{CAREER_PIPES.length}
            </p>
            <button
              type="button"
              onClick={() => restart(false)}
              className="px-8 py-3 rounded-full bg-gradient-to-r from-yellow-300 to-red-500 text-slate-950 font-black"
            >
              ↻ Try Again
            </button>
          </div>
        )}

        {/* Victory */}
        {started && hud.phase === "won" && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <span className="text-5xl mb-2">🚩</span>
            <h3 className="text-3xl md:text-5xl font-black bg-gradient-to-r from-yellow-300 via-green-300 to-cyan-300 bg-clip-text text-transparent mb-2">
              STAGE CLEAR!
            </h3>
            <p className="text-white/80 font-mono text-sm mb-5">
              Reached EY Lead Castle &bull; Score: {hud.score} &bull; Coins: {hud.coins}/{SKILL_COIN_LABELS.length}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => restart(false)}
                className="px-7 py-2.5 rounded-full bg-gradient-to-r from-yellow-300 to-green-400 text-slate-950 font-black"
              >
                ↻ Play Again
              </button>
              <button
                type="button"
                onClick={onSwitchHub}
                className="px-7 py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-semibold"
              >
                🕹️ All Games
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Career Tile Legend below full-page stage */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-7 grid md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
          <h2 className="text-sm font-black uppercase tracking-wider text-yellow-300 mb-3">
            ⌨️ Controls
          </h2>
          <ul className="space-y-2 text-xs text-white/75 font-mono">
            <li><span className="text-cyan-300 font-bold">A/D or ←/→</span> — Run Left / Right</li>
            <li><span className="text-cyan-300 font-bold">Space / W / ↑</span> — Jump (hold = higher)</li>
            <li><span className="text-cyan-300 font-bold">Shift</span> — Sprint faster</li>
            <li><span className="text-cyan-300 font-bold">P / Esc</span> — Pause • <span className="text-cyan-300 font-bold">M</span> — Mute</li>
            <li><span className="text-green-300 font-bold">Stomp</span> — Jump on top of BUG / 409 / 503 to squash!</li>
          </ul>
        </div>

        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
          <h2 className="text-sm font-black uppercase tracking-wider text-green-300 mb-3">
            🟩 Career Pipes (Every Pipe = A Milestone)
          </h2>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {CAREER_PIPES.map((pipe) => (
              <div key={pipe.id} className="rounded-lg bg-white/[0.04] border border-white/10 p-2">
                <div className="font-bold text-green-300">{pipe.label}</div>
                <div className="text-[10px] text-white/50">{pipe.year}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* All Bricks & ? Blocks Directory */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-5 rounded-2xl bg-white/[0.04] border border-white/10 p-5">
        <h2 className="text-sm font-black uppercase tracking-wider text-orange-300 mb-3">
          🟨 Every Career Tile &amp; `?` Block in the Level
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {createBlocks().map((bl) => (
            <div key={bl.id} className="flex items-start gap-2.5 p-2 rounded-lg bg-black/30 border border-white/5">
              <span
                className="px-1.5 py-0.5 rounded font-mono font-black text-[10px] text-slate-950 shrink-0"
                style={{ background: bl.kind === "q" ? bl.color : "#f59e0b" }}
              >
                {bl.tag}
              </span>
              <span className="text-white/75 leading-snug">{bl.info}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MarioGame;
