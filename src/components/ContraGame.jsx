import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  getRetroAudioCtx,
  initRetroAudioBuffers,
  playRetroSfx,
  startRetroMusic,
  stopRetroMusic,
} from "../utils/contraAudio";
import VirtualJoystick from "./VirtualJoystick";
import RotatePrompt from "./RotatePrompt";
import {
  enterGameFullscreen,
  exitGameFullscreen,
  isPortraitPhone,
  isCurrentlyFullscreen,
} from "../utils/mobileGameMode";

const WORLD_WIDTH = 4920;
const GROUND_Y = 392;
const CANVAS_W = 960;
const CANVAS_H = 468;
const GRAVITY = 1720;

/* ---- Konami Code sequence (↑ ↑ ↓ ↓ ← → ← → B A) ---- */
const KONAMI_SEQ = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "KeyB",
  "KeyA",
];

/* ---- Career Checkpoint Beacons ---- */
const CHECKPOINTS = [
  {
    id: "school",
    x: 320,
    label: "School",
    title: "KV & Foundations",
    year: "2012–2014",
    color: "#38bdf8",
    note: "Science stream & first lines of code",
  },
  {
    id: "college",
    x: 1020,
    label: "B.Tech CS",
    title: "ACE, Kurukshetra Univ.",
    year: "2016–2020",
    color: "#fb923c",
    note: "Google Code Jam • Rank 552 HackerRank • 5⭐ Python",
  },
  {
    id: "psych",
    x: 1760,
    label: "Psych x86",
    title: "Psych x86 Technologies",
    year: "2021–2022 • Mumbai",
    color: "#4ade80",
    note: "POS Loan APIs • 90% doc automation • Docker",
  },
  {
    id: "kore",
    x: 2660,
    label: "Kore.ai",
    title: "Kore.ai (SmartAssist)",
    year: "2022–2024 • Hyderabad",
    color: "#22d3ee",
    note: "v2 routing • 350+ bugs resolved • AI SaaS",
  },
  {
    id: "xwola",
    x: 3420,
    label: "Xwola",
    title: "Xwola (RobertoBeach)",
    year: "2024–2025 • Hyderabad",
    color: "#facc15",
    note: "15K+ monthly users • 3x throughput • Redis -40%",
  },
  {
    id: "ey",
    x: 4160,
    label: "EY",
    title: "Ernst & Young — Lead",
    year: "Nov 2025 – Ongoing",
    color: "#f97316",
    note: "AWS Lambda 1.5K TPS • Team of 4 • Deploy CoE",
  },
];

/* ---- Jungle & Base elevated platforms (jump-through from below) ---- */
const PLATFORMS = [
  { x: 460, y: 300, w: 175 },
  { x: 720, y: 242, w: 165 },
  { x: 1150, y: 298, w: 185 },
  { x: 1410, y: 238, w: 165 },
  { x: 2440, y: 296, w: 160 },
  { x: 2800, y: 295, w: 195 },
  { x: 3060, y: 236, w: 175 },
  { x: 4240, y: 295, w: 145 },
  { x: 4440, y: 245, w: 120 },
];

const getZoneName = (x) => {
  if (x < 1860) return "SECTOR 1: JUNGLE OUTPOST";
  if (x < 2450) return "SECTOR 2: BRIDGE ALPHA";
  if (x < 3550) return "SECTOR 3: SAAS RIDGE";
  if (x < 4050) return "SECTOR 4: BRIDGE OMEGA";
  return "FINAL SECTOR: OUTAGE CORE";
};

const createBridges = () => [
  ...Array.from({ length: 7 }, (_, i) => ({
    id: `b1-${i}`,
    x: 1920 + i * 70,
    y: GROUND_Y,
    w: 70,
    state: "intact",
    timer: 0,
  })),
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `b2-${i}`,
    x: 3600 + i * 70,
    y: GROUND_Y,
    w: 70,
    state: "intact",
    timer: 0,
  })),
];

const isOverBridgeGap = (x) =>
  (x >= 1920 && x < 2410) || (x >= 3600 && x < 4020);

const createInitialState = (lives = 5) => ({
  player: {
    x: 110,
    y: GROUND_Y - 46,
    vx: 0,
    vy: 0,
    w: 26,
    h: 46,
    onGround: true,
    wasOnGround: true,
    facing: 1,
    aimX: 1,
    aimY: 0,
    prone: false,
    flipAngle: 0,
    hp: lives,
    maxHp: Math.max(5, lives),
    invuln: 0,
    shootCd: 0,
    weapon: "NORMAL",
    coyote: 0,
    runFrame: 0,
    dropTimer: 0,
    flash: 0,
    safeX: 110,
  },
  boss: {
    active: false,
    x: 4700,
    y: 120,
    w: 170,
    h: GROUND_Y - 120,
    coreHp: 42,
    coreMaxHp: 42,
    topCannonHp: 14,
    botCannonHp: 14,
    topCd: 1.3,
    botCd: 1.9,
    coreCd: 2.2,
    flash: 0,
    dead: false,
  },
  bridges: createBridges(),
  bullets: [],
  enemyBullets: [],
  enemies: [
    { id: 1, kind: "runner", x: 580, y: GROUND_Y - 26, vx: -90, hp: 1, flash: 0, minX: 430, maxX: 740, fireCd: 0, aimTimer: 0 },
    { id: 2, kind: "turret", x: 535, y: 274, vx: 0, hp: 2, flash: 0, minX: 535, maxX: 535, fireCd: 1.4, aimAngle: Math.PI },
    { id: 3, kind: "sniper", x: 860, y: GROUND_Y - 40, vx: 0, hp: 2, flash: 0, minX: 860, maxX: 860, fireCd: 1.6, aimTimer: 0 },
    { id: 4, kind: "runner", x: 1180, y: GROUND_Y - 26, vx: -100, hp: 1, flash: 0, minX: 1000, maxX: 1360, fireCd: 0, aimTimer: 0 },
    { id: 5, kind: "turret", x: 1480, y: 212, vx: 0, hp: 2, flash: 0, minX: 1480, maxX: 1480, fireCd: 1.2, aimAngle: Math.PI },
    { id: 6, kind: "sniper", x: 1680, y: GROUND_Y - 40, vx: 0, hp: 2, flash: 0, minX: 1680, maxX: 1680, fireCd: 1.5, aimTimer: 0 },
    { id: 7, kind: "runner", x: 2560, y: GROUND_Y - 26, vx: -110, hp: 2, flash: 0, minX: 2440, maxX: 2740, fireCd: 0, aimTimer: 0 },
    { id: 8, kind: "runner", x: 2890, y: 269, vx: 80, hp: 1, flash: 0, minX: 2805, maxX: 2965, fireCd: 0, aimTimer: 0 },
    { id: 9, kind: "turret", x: 3130, y: 210, vx: 0, hp: 3, flash: 0, minX: 3130, maxX: 3130, fireCd: 1.0, aimAngle: Math.PI },
    { id: 10, kind: "sniper", x: 3320, y: GROUND_Y - 40, vx: 0, hp: 2, flash: 0, minX: 3320, maxX: 3320, fireCd: 1.45, aimTimer: 0 },
    { id: 11, kind: "runner", x: 4220, y: GROUND_Y - 26, vx: -115, hp: 2, flash: 0, minX: 4050, maxX: 4380, fireCd: 0, aimTimer: 0 },
    { id: 12, kind: "turret", x: 4480, y: 219, vx: 0, hp: 3, flash: 0, minX: 4480, maxX: 4480, fireCd: 1.1, aimAngle: Math.PI },
  ],
  pods: [
    { id: 1, x: 420, baseY: 118, y: 118, type: "S", state: "flying", vy: 0, hint: true },
    { id: 2, x: 1320, baseY: 110, y: 110, type: "R", state: "flying", vy: 0, hint: false },
    { id: 3, x: 2460, baseY: 108, y: 108, type: "L", state: "flying", vy: 0, hint: false },
    { id: 4, x: 3250, baseY: 115, y: 115, type: "S", state: "flying", vy: 0, hint: false },
    { id: 5, x: 4180, baseY: 110, y: 110, type: "L", state: "flying", vy: 0, hint: false },
  ],
  particles: [],
  popups: [], /* floating +100 / +1 LIFE / SPREAD! */
  casings: [], /* ejected brass shells */
  reached: [],
  cameraX: 0,
  score: 0,
  time: 0,
  shake: 0,
  paused: false,
  phase: "playing",
});

const BOOT_STAGES = [
  { pct: 22, label: "Booting 60fps Canvas 2D engine..." },
  { pct: 48, label: "Synthesizing NES-chip audio & noise buffers..." },
  { pct: 74, label: "Building jungle, waterfalls & exploding bridges..." },
  { pct: 92, label: "Arming Outage Wall Boss & Falcon weapon pods..." },
  { pct: 100, label: "All systems ready — Mission Armed!" },
];

const CONTROL_ROWS = [
  { keys: ["A", "←"], action: "Move Left" },
  { keys: ["D", "→"], action: "Move Right" },
  { keys: ["W", "↑"], action: "Aim Up (hold with ←/→ for Diagonal Up!)" },
  { keys: ["Space", "K"], action: "Somersault Flip Jump (hold = higher)" },
  { keys: ["S", "↓"], action: "Prone / Lay Flat (dodge Sniper shots!)" },
  { keys: ["↓", "Space"], action: "Drop down through elevated platform" },
  { keys: ["J", "Z", "X", "Enter"], action: "Fire Weapon (hold or use Auto-Fire)" },
  { keys: ["P", "Esc"], action: "Pause / Resume" },
  { keys: ["M"], action: "Mute / Unmute Sound & Music" },
  { keys: ["↑↑↓↓←→←→BA"], action: "Konami Code — Unlock 30 Lives!" },
];

const WEAPON_INFO = [
  { badge: "S", name: "Spread Gun", color: "#facc15", desc: "Iconic 5-way fan — best for crowds & boss" },
  { badge: "L", name: "Laser Beam", color: "#22d3ee", desc: "Piercing high-speed energy bolt (2x dmg)" },
  { badge: "R", name: "Rapid Fire", color: "#fb7185", desc: "Ultra-fast stream for steady suppression" },
];

const KeyCap = ({ children }) => (
  <kbd className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-800 border border-white/20 border-b-2 text-[11px] font-mono font-bold text-cyan-200 shadow-sm">
    {children}
  </kbd>
);

const ContraGame = ({ muted, onToggleMute, onSwitchToMap }) => {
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
  const keysRef = useRef({
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    jumpHeld: false,
    fire: false,
  });
  const rafRef = useRef(null);
  const konamiIdxRef = useRef(0);
  const toastTimerRef = useRef(null);

  const [bootPct, setBootPct] = useState(1);
  const [bootLabel, setBootLabel] = useState("Initializing game modules...");
  const [bootDone, setBootDone] = useState(false);

  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [showJoystick, setShowJoystick] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [needsRotate, setNeedsRotate] = useState(false);
  const [rotateDismissed, setRotateDismissed] = useState(false);
  const [autoFire, setAutoFire] = useState(false);
  const [toast, setToast] = useState(null);

  /* Auto-detect mobile / touch devices + portrait rotate check + fullscreen sync */
  useEffect(() => {
    const checkTouch = () => {
      const touch =
        window.matchMedia("(pointer: coarse)").matches ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 1024;
      setIsTouchDevice(touch);
      if (touch) {
        setShowJoystick(true);
        setAutoFire(true);
      }
      setNeedsRotate(isPortraitPhone());
      if (!isPortraitPhone()) setRotateDismissed(false);
    };
    const onFsChange = () => setIsFullscreen(isCurrentlyFullscreen());
    checkTouch();
    onFsChange();
    window.addEventListener("resize", checkTouch);
    window.addEventListener("orientationchange", checkTouch);
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      window.removeEventListener("resize", checkTouch);
      window.removeEventListener("orientationchange", checkTouch);
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, []);

  const handleBackToHub = useCallback(async () => {
    await exitGameFullscreen();
    onSwitchToMap();
  }, [onSwitchToMap]);

  const handleJoystickChange = useCallback((dirs) => {
    keysRef.current.left = dirs.left;
    keysRef.current.right = dirs.right;
    keysRef.current.up = dirs.up;
    keysRef.current.down = dirs.down;
  }, []);
  const [hud, setHud] = useState({
    hp: 5,
    score: 0,
    weapon: "NORMAL",
    reachedCount: 0,
    phase: "playing",
    zone: "SECTOR 1: JUNGLE OUTPOST",
    progressPct: 0,
    bossActive: false,
    bossHpPct: 100,
    konami: false,
  });

  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const musicOnRef = useRef(musicOn);
  musicOnRef.current = musicOn;
  const autoFireRef = useRef(autoFire);
  autoFireRef.current = autoFire;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  /* 1% -> 100% Real Staged Preloader */
  useEffect(() => {
    let cancelled = false;
    const stepDelay = (ms) => new Promise((r) => setTimeout(r, ms));

    const runBoot = async () => {
      let current = 1;
      const animateTo = async (target, label) => {
        if (cancelled) return;
        setBootLabel(label);
        while (current < target && !cancelled) {
          current = Math.min(target, current + Math.max(1, Math.ceil((target - current) / 4)));
          setBootPct(current);
          await stepDelay(28);
        }
      };

      await animateTo(BOOT_STAGES[0].pct, BOOT_STAGES[0].label);
      await initRetroAudioBuffers();
      await animateTo(BOOT_STAGES[1].pct, BOOT_STAGES[1].label);
      gameRef.current = createInitialState();
      await animateTo(BOOT_STAGES[2].pct, BOOT_STAGES[2].label);
      await animateTo(BOOT_STAGES[3].pct, BOOT_STAGES[3].label);
      await animateTo(BOOT_STAGES[4].pct, BOOT_STAGES[4].label);
      await stepDelay(180);
      if (!cancelled) setBootDone(true);
    };

    runBoot();
    return () => {
      cancelled = true;
    };
  }, []);

  /* Start/stop background chiptune loop */
  useEffect(() => {
    if (started && !paused && musicOn && !muted && hud.phase === "playing") {
      startRetroMusic(() => mutedRef.current || !musicOnRef.current || pausedRef.current);
    } else {
      stopRetroMusic();
    }
    return () => stopRetroMusic();
  }, [started, paused, musicOn, muted, hud.phase]);

  const showToast = useCallback((info) => {
    setToast(info);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const syncHud = useCallback((g) => {
    const totalBoss = g.boss.coreMaxHp + 28;
    const remBoss =
      Math.max(0, g.boss.coreHp) +
      Math.max(0, g.boss.topCannonHp) +
      Math.max(0, g.boss.botCannonHp);
    setHud((prev) => ({
      ...prev,
      hp: g.player.hp,
      score: g.score,
      weapon: g.player.weapon,
      reachedCount: g.reached.length,
      phase: g.phase,
      zone: getZoneName(g.player.x),
      progressPct: Math.min(100, Math.round((g.player.x / 4680) * 100)),
      bossActive: g.boss.active && !g.boss.dead,
      bossHpPct: Math.max(0, Math.round((remBoss / totalBoss) * 100)),
    }));
  }, []);

  const togglePause = useCallback(() => {
    if (!started || gameRef.current.phase !== "playing") return;
    setPaused((p) => !p);
  }, [started]);

  const restartGame = useCallback(
    (lives = 5, requestMobileFs = false) => {
      getRetroAudioCtx();
      if (requestMobileFs && isTouchDevice && stageRef.current) {
        enterGameFullscreen(stageRef.current);
      }
      gameRef.current = createInitialState(lives);
      setPaused(false);
      setToast(null);
      setStarted(true);
      setHud((prev) => ({ ...prev, konami: lives >= 30 }));
      syncHud(gameRef.current);
    },
    [syncHud, isTouchDevice]
  );

  /* Clear held keys on window blur so movement never gets stuck */
  useEffect(() => {
    const clearKeys = () => {
      keysRef.current = {
        left: false,
        right: false,
        up: false,
        down: false,
        jump: false,
        jumpHeld: false,
        fire: false,
      };
    };
    window.addEventListener("blur", clearKeys);
    return () => window.removeEventListener("blur", clearKeys);
  }, []);

  /* Keyboard bindings (accurate Contra separation: W/↑ = Aim Up, Space/K = Jump!) */
  useEffect(() => {
    const mapKey = (code) => {
      switch (code) {
        case "ArrowLeft":
        case "KeyA":
          return "left";
        case "ArrowRight":
        case "KeyD":
          return "right";
        case "ArrowUp":
        case "KeyW":
          return "up";
        case "ArrowDown":
        case "KeyS":
          return "down";
        case "Space":
        case "KeyK":
          return "jump";
        case "KeyJ":
        case "KeyZ":
        case "KeyX":
        case "Enter":
          return "fire";
        default:
          return null;
      }
    };

    const onDown = (e) => {
      /* Global hotkeys: Pause (P/Esc) & Mute (M) */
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

      /* Konami Code detector */
      if (e.code === KONAMI_SEQ[konamiIdxRef.current]) {
        konamiIdxRef.current += 1;
        if (konamiIdxRef.current === KONAMI_SEQ.length) {
          konamiIdxRef.current = 0;
          const g = gameRef.current;
          g.player.hp = 30;
          g.player.maxHp = 30;
          playRetroSfx("konami", mutedRef.current);
          confetti({ particleCount: 120, spread: 90, origin: { y: 0.45 } });
          showToast({
            id: "konami",
            title: "KONAMI CODE! 30 LIVES UNLOCKED",
            year: "LEGEND",
            color: "#facc15",
            note: "Classic ↑↑↓↓←→←→BA activated!",
          });
          setHud((prev) => ({ ...prev, hp: 30, konami: true }));
        }
      } else {
        konamiIdxRef.current = e.code === KONAMI_SEQ[0] ? 1 : 0;
      }

      const k = mapKey(e.code);
      if (!k) return;
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
      }
      if (k === "jump") {
        keysRef.current.jumpHeld = true;
      }
      keysRef.current[k] = true;
    };

    const onUp = (e) => {
      const k = mapKey(e.code);
      if (!k) return;
      if (k === "jump") {
        keysRef.current.jumpHeld = false;
      }
      keysRef.current[k] = false;
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [started, showToast, onToggleMute]);

  /* Main 60fps Game Loop */
  useEffect(() => {
    if (!started) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const addPopup = (g, x, y, text, color = "#fef08a") => {
      g.popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
    };

    const spawnBurst = (g, x, y, color, count = 14) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 70 + Math.random() * 220;
        g.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 50,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          size: 2.5 + Math.random() * 4,
        });
      }
    };

    const spawnDust = (g, x, y) => {
      for (let i = 0; i < 6; i++) {
        g.particles.push({
          x: x + (Math.random() - 0.5) * 16,
          y,
          vx: (Math.random() - 0.5) * 90,
          vy: -20 - Math.random() * 40,
          life: 0.25,
          maxLife: 0.25,
          color: "rgba(226,232,240,0.65)",
          size: 3 + Math.random() * 2,
        });
      }
    };

    const hurtPlayer = (g) => {
      const p = g.player;
      if (p.invuln > 0 || g.phase !== "playing") return;
      p.hp -= 1;
      p.invuln = 1.5;
      g.shake = 0.24;
      spawnBurst(g, p.x + p.w / 2, p.y + p.h / 2, "#f43f5e", 16);
      addPopup(g, p.x, p.y - 12, "-1 LIFE", "#fb7185");
      playRetroSfx("hit", mutedRef.current);
      if (p.hp <= 0) {
        g.phase = "over";
        playRetroSfx("gameover", mutedRef.current);
      }
      syncHud(g);
    };

    const drawBackground = (g) => {
      const inBase = g.cameraX > 3800;
      const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      if (inBase) {
        sky.addColorStop(0, "#120718");
        sky.addColorStop(0.55, "#2b1025");
        sky.addColorStop(1, "#0f172a");
      } else {
        sky.addColorStop(0, "#040814");
        sky.addColorStop(0.45, "#0d253d");
        sky.addColorStop(1, "#0b3d2f");
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      /* Glowing moon / red alert sun */
      const moonX = CANVAS_W - 140 - g.cameraX * 0.02;
      const moonGrad = ctx.createRadialGradient(moonX, 78, 8, moonX, 78, 65);
      moonGrad.addColorStop(0, inBase ? "rgba(248,113,113,0.9)" : "rgba(226,232,240,0.9)");
      moonGrad.addColorStop(0.45, inBase ? "rgba(239,68,68,0.22)" : "rgba(186,230,253,0.2)");
      moonGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(moonX, 78, 65, 0, Math.PI * 2);
      ctx.fill();

      /* Stars */
      ctx.fillStyle = "#fff";
      for (let i = 0; i < 65; i++) {
        const sx = (((i * 191 - g.cameraX * 0.1) % CANVAS_W) + CANVAS_W) % CANVAS_W;
        const sy = (i * 47) % 210;
        ctx.globalAlpha = 0.25 + 0.5 * Math.sin(g.time * 2.5 + i);
        ctx.fillRect(sx, sy, i % 6 === 0 ? 2 : 1.2, i % 6 === 0 ? 2 : 1.2);
      }
      ctx.globalAlpha = 1;

      /* Distant mountains */
      ctx.fillStyle = inBase ? "#1c1028" : "#0b2421";
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      for (let x = 0; x <= CANVAS_W + 80; x += 80) {
        const wx = x + g.cameraX * 0.2;
        const peak = 225 + Math.sin(wx * 0.007) * 52 + Math.cos(wx * 0.015) * 26;
        ctx.lineTo(x, peak);
      }
      ctx.lineTo(CANVAS_W, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      /* Animated background waterfall behind Jungle ridge */
      [1980, 3680].forEach((wfX) => {
        const sx = wfX - g.cameraX * 0.5;
        if (sx < -80 || sx > CANVAS_W + 80) return;
        const wfGrad = ctx.createLinearGradient(sx, 140, sx, GROUND_Y);
        wfGrad.addColorStop(0, "rgba(186,230,253,0.4)");
        wfGrad.addColorStop(1, "rgba(14,165,233,0.18)");
        ctx.fillStyle = wfGrad;
        ctx.fillRect(sx, 140, 56, GROUND_Y - 140);
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        for (let wy = 140; wy < GROUND_Y; wy += 24) {
          const drop = (wy + g.time * 110) % (GROUND_Y - 140);
          ctx.fillRect(sx + 10 + (wy % 3) * 14, 140 + drop, 4, 12);
        }
      });

      /* Jungle trees / steel base pillars parallax */
      for (let i = 0; i < 22; i++) {
        const bx =
          (((i * 130 - g.cameraX * 0.42) % (CANVAS_W + 240)) + (CANVAS_W + 240)) %
            (CANVAS_W + 240) -
          90;
        if (bx + g.cameraX < 4050) {
          ctx.fillStyle = "#3f2e21";
          ctx.fillRect(bx + 18, GROUND_Y - 118, 16, 118);
          ctx.fillStyle = i % 2 === 0 ? "#14532d" : "#166534";
          ctx.beginPath();
          ctx.arc(bx + 26, GROUND_Y - 126, 40, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(74,222,128,0.2)";
          ctx.beginPath();
          ctx.arc(bx + 18, GROUND_Y - 138, 20, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(bx, GROUND_Y - 165, 44, 165);
          ctx.fillStyle = i % 2 === 0 ? "rgba(249,115,22,0.38)" : "rgba(239,68,68,0.32)";
          ctx.fillRect(bx + 8, GROUND_Y - 145, 28, 7);
          ctx.fillRect(bx + 8, GROUND_Y - 108, 28, 7);
        }
      }

      /* Floating jungle fireflies / base embers */
      for (let i = 0; i < 16; i++) {
        const fx = ((i * 173 + g.time * (inBase ? 28 : 16) - g.cameraX * 0.6) % CANVAS_W + CANVAS_W) % CANVAS_W;
        const fy = 170 + Math.sin(g.time * 1.8 + i) * 70 + (i % 4) * 32;
        ctx.fillStyle = inBase ? "rgba(251,146,60,0.65)" : "rgba(250,204,21,0.55)";
        ctx.beginPath();
        ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawWorld = (g) => {
      const cx = g.cameraX;

      const drawGroundStrip = (x1, x2) => {
        const sx1 = Math.max(0, x1 - cx);
        const sx2 = Math.min(CANVAS_W, x2 - cx);
        if (sx2 <= sx1) return;
        /* Rocky earth strata */
        ctx.fillStyle = "#1c1917";
        ctx.fillRect(sx1, GROUND_Y, sx2 - sx1, CANVAS_H - GROUND_Y);
        ctx.fillStyle = "#292524";
        for (let rx = Math.floor(x1 / 40) * 40; rx < x2; rx += 40) {
          const rxs = rx - cx;
          if (rxs + 32 < 0 || rxs > CANVAS_W) continue;
          ctx.fillRect(rxs + 4, GROUND_Y + 22, 24, 14);
          ctx.fillRect(rxs + 16, GROUND_Y + 46, 20, 14);
        }
        /* Crisp grass / metallic deck top */
        const inBase = x1 >= 4000;
        ctx.fillStyle = inBase ? "#64748b" : "#22c55e";
        ctx.fillRect(sx1, GROUND_Y, sx2 - sx1, 7);
        ctx.fillStyle = inBase ? "#334155" : "#15803d";
        ctx.fillRect(sx1, GROUND_Y + 7, sx2 - sx1, 6);
        if (!inBase) {
          ctx.fillStyle = "#4ade80";
          for (let gx = Math.floor(x1 / 24) * 24; gx < x2; gx += 24) {
            const gxs = gx - cx;
            if (gxs < -8 || gxs > CANVAS_W + 8) continue;
            ctx.fillRect(gxs, GROUND_Y - 3, 4, 3);
            ctx.fillRect(gxs + 9, GROUND_Y - 2, 3, 2);
          }
        }
      };
      drawGroundStrip(0, 1920);
      drawGroundStrip(2410, 3600);
      drawGroundStrip(4020, WORLD_WIDTH);

      /* Deep rushing water beneath bridges */
      [
        [1920, 2410],
        [3600, 4020],
      ].forEach(([gx1, gx2]) => {
        const sx1 = gx1 - cx;
        const sw = gx2 - gx1;
        if (sx1 + sw < 0 || sx1 > CANVAS_W) return;
        const waterGrad = ctx.createLinearGradient(0, GROUND_Y + 18, 0, CANVAS_H);
        waterGrad.addColorStop(0, "#0284c7");
        waterGrad.addColorStop(1, "#082f49");
        ctx.fillStyle = waterGrad;
        ctx.fillRect(sx1, GROUND_Y + 18, sw, CANVAS_H - GROUND_Y - 18);
        ctx.fillStyle = "rgba(186,230,253,0.5)";
        for (let wx = sx1; wx < sx1 + sw; wx += 32) {
          const wave = Math.sin(g.time * 5 + wx * 0.05) * 3;
          ctx.fillRect(wx, GROUND_Y + 19 + wave, 22, 3.5);
        }
      });

      /* Exploding Bridge Planks */
      for (const br of g.bridges) {
        if (br.state === "gone") continue;
        const sx = br.x - cx;
        if (sx + br.w < -10 || sx > CANVAS_W + 10) continue;
        const blink = br.state === "armed" && Math.floor(g.time * 22) % 2 === 0;
        ctx.fillStyle = blink ? "#ef4444" : "#92400e";
        ctx.fillRect(sx + 1, br.y, br.w - 2, 16);
        ctx.fillStyle = blink ? "#fde047" : "#f59e0b";
        ctx.fillRect(sx + 1, br.y, br.w - 2, 4);
        ctx.fillStyle = "#475569";
        ctx.fillRect(sx + 32, br.y + 16, 6, 14);
      }

      /* Elevated steel platforms */
      for (const pl of PLATFORMS) {
        const px = pl.x - cx;
        if (px + pl.w < -20 || px > CANVAS_W + 20) continue;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(px, pl.y + 12, pl.w, 6);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(px, pl.y, pl.w, 13);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(px, pl.y, pl.w, 4);
        ctx.fillStyle = "rgba(250,204,21,0.4)";
        for (let sx = px + 8; sx < px + pl.w - 8; sx += 20) {
          ctx.fillRect(sx, pl.y + 7, 10, 4);
        }
      }

      /* Career Checkpoints */
      for (const cp of CHECKPOINTS) {
        const sx = cp.x - cx;
        if (sx < -110 || sx > CANVAS_W + 110) continue;
        const done = g.reached.includes(cp.id);
        ctx.fillStyle = done ? cp.color : "rgba(255,255,255,0.28)";
        ctx.fillRect(sx - 3, GROUND_Y - 122, 6, 122);
        if (done) {
          ctx.fillStyle = `${cp.color}33`;
          ctx.beginPath();
          ctx.arc(sx, GROUND_Y - 126, 22 + Math.sin(g.time * 6) * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(sx, GROUND_Y - 126, done ? 10 : 8, 0, Math.PI * 2);
        ctx.fillStyle = done ? cp.color : "rgba(148,163,184,0.5)";
        ctx.fill();
        ctx.fillStyle = done ? cp.color : "rgba(15,23,42,0.88)";
        ctx.fillRect(sx + 6, GROUND_Y - 116, 86, 22);
        ctx.strokeStyle = cp.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx + 6, GROUND_Y - 116, 86, 22);
        ctx.font = "bold 11px monospace";
        ctx.fillStyle = done ? "#0f172a" : "#e2e8f0";
        ctx.fillText(cp.label, sx + 13, GROUND_Y - 101);
      }
    };

    const drawPlayer = (g) => {
      const p = g.player;
      if (p.invuln > 0 && Math.floor(g.time * 16) % 2 === 0) return;

      const x = p.x - g.cameraX;
      const y = p.y;
      const dir = p.facing;

      ctx.save();
      ctx.translate(x + p.w / 2, y + p.h / 2);

      /* Spawn/hit halo */
      if (p.invuln > 0) {
        ctx.strokeStyle = "rgba(56,189,248,0.65)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.stroke();
      }

      /* Classic Contra mid-air somersault flip! */
      if (!p.onGround) {
        ctx.rotate(p.flipAngle);
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(-2, -10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(-10, -8, 20, 16);
        ctx.fillStyle = "#0ea5e9";
        ctx.fillRect(-8, 6, 16, 8);
        ctx.fillStyle = "#fdba74";
        ctx.fillRect(-6, -15, 12, 10);
        ctx.restore();
        return;
      }

      /* Prone (lay flat to dodge sniper shots) */
      if (p.prone) {
        ctx.fillStyle = "#0ea5e9";
        ctx.fillRect(-dir * 22, 11, 18, 10);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(-dir * 6, 9, 18, 11);
        ctx.fillStyle = "#fdba74";
        ctx.fillRect(dir * 10, 6, 11, 11);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(dir * 9, 5, 13, 4);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(dir > 0 ? 18 : -38, 11, 20, 5);
        if (p.flash > 0) {
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(dir > 0 ? 42 : -42, 13, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      /* Flowing Contra red bandana */
      ctx.fillStyle = "#ef4444";
      const wave = Math.sin(g.time * 15) * 3.5;
      ctx.beginPath();
      ctx.moveTo(-dir * 4, -15);
      ctx.lineTo(-dir * 23, -13 + wave);
      ctx.lineTo(-dir * 17, -7 + wave);
      ctx.lineTo(-dir * 4, -10);
      ctx.closePath();
      ctx.fill();

      /* Animated running legs */
      const stride = Math.abs(p.vx) > 20 ? Math.sin(p.runFrame * 14) * 7 : 0;
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(-7 + stride, 10, 7, 13);
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(1 - stride, 10, 7, 13);

      /* Torso + tactical belt */
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(-9, -6, 18, 18);
      ctx.fillStyle = "#2563eb";
      ctx.fillRect(-8, -4, 16, 8);
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-9, 7, 18, 3);

      /* Head */
      ctx.fillStyle = "#fdba74";
      ctx.fillRect(-7, -21, 14, 15);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(-8, -18, 16, 5);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(dir > 0 ? 2 : -5, -12, 3, 3);

      /* Aiming rifle */
      const aimAngle = Math.atan2(p.aimY, p.aimX);
      ctx.save();
      ctx.translate(dir * 2, -1);
      ctx.rotate(aimAngle);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(-2, -3, 25, 6);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(19, -2, 6, 4);
      if (p.flash > 0) {
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(29, 0, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.restore();
    };

    const drawPods = (g) => {
      for (const pod of g.pods) {
        if (pod.state === "taken") continue;
        const sx = pod.x - g.cameraX;
        if (sx < -60 || sx > CANVAS_W + 60) continue;

        if (pod.state === "flying") {
          /* Metallic Falcon capsule wings + glowing core */
          ctx.fillStyle = "#334155";
          ctx.fillRect(sx - 4, pod.y + 8, 40, 8);
          ctx.fillStyle = "#94a3b8";
          ctx.beginPath();
          ctx.ellipse(sx + 16, pod.y + 12, 18, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.ellipse(sx + 16, pod.y + 12, 11, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "bold 9px monospace";
          ctx.fillStyle = "#fff";
          ctx.textAlign = "center";
          ctx.fillText(pod.type, sx + 16, pod.y + 15);
          if (pod.hint) {
            ctx.fillStyle = "#fde047";
            ctx.fillText("SHOOT!", sx + 16, pod.y - 6);
          }
          ctx.textAlign = "left";
        } else {
          const col = pod.type === "S" ? "#facc15" : pod.type === "L" ? "#22d3ee" : "#fb7185";
          ctx.fillStyle = `${col}44`;
          ctx.beginPath();
          ctx.arc(sx + 14, pod.y + 14, 21 + Math.sin(g.time * 10) * 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.roundRect(sx, pod.y, 28, 28, 8);
          ctx.fill();
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.font = "900 15px monospace";
          ctx.fillStyle = "#0f172a";
          ctx.textAlign = "center";
          ctx.fillText(pod.type, sx + 14, pod.y + 19);
          ctx.textAlign = "left";
        }
      }
    };

    const drawEnemies = (g) => {
      const p = g.player;
      for (const e of g.enemies) {
        const sx = e.x - g.cameraX;
        if (sx < -60 || sx > CANVAS_W + 60) continue;
        const hitWhite = e.flash > 0;

        if (e.kind === "runner") {
          ctx.fillStyle = hitWhite ? "#ffffff" : "#f43f5e";
          ctx.fillRect(sx, e.y, 30, 22);
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(sx + (e.vx < 0 ? 4 : 18), e.y + 5, 7, 6);
          const leg = Math.sin(g.time * 16 + e.id) * 3;
          ctx.fillStyle = hitWhite ? "#ffffff" : "#be123c";
          ctx.fillRect(sx + 3, e.y + 22, 6, 4 + leg * 0.4);
          ctx.fillRect(sx + 21, e.y + 22, 6, 4 - leg * 0.4);
        } else if (e.kind === "turret") {
          ctx.fillStyle = hitWhite ? "#ffffff" : "#475569";
          ctx.fillRect(sx, e.y + 10, 30, 16);
          ctx.fillStyle = hitWhite ? "#ffffff" : "#ec4899";
          ctx.beginPath();
          ctx.arc(sx + 15, e.y + 10, 12, Math.PI, 0);
          ctx.fill();
          /* Rotating barrel */
          ctx.save();
          ctx.translate(sx + 15, e.y + 8);
          ctx.rotate(e.aimAngle ?? Math.PI);
          ctx.fillStyle = "#e2e8f0";
          ctx.fillRect(0, -2.5, 16, 5);
          ctx.restore();
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(sx + 15, e.y + 8, 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          /* Sniper with red laser sight telegraph! */
          const dirToPlayer = p.x < e.x ? -1 : 1;
          if (e.fireCd < 0.65 && Math.abs(e.x - p.x) < 680) {
            ctx.strokeStyle =
              Math.floor(g.time * 24) % 2 === 0
                ? "rgba(248,113,113,0.85)"
                : "rgba(248,113,113,0.28)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(sx + 10, GROUND_Y - 29);
            ctx.lineTo(sx + 10 + dirToPlayer * 520, GROUND_Y - 29);
            ctx.stroke();
          }
          ctx.fillStyle = hitWhite ? "#ffffff" : "#a855f7";
          ctx.fillRect(sx + 4, e.y + 14, 18, 26);
          ctx.fillStyle = hitWhite ? "#ffffff" : "#fdba74";
          ctx.fillRect(sx + 6, e.y + 2, 14, 12);
          ctx.fillStyle = "#94a3b8";
          ctx.fillRect(dirToPlayer < 0 ? sx - 12 : sx + 14, e.y + 16, 20, 5);
        }
      }
    };

    const drawWallBoss = (g) => {
      const b = g.boss;
      if (!b.active || b.dead) return;
      const sx = b.x - g.cameraX;

      ctx.fillStyle = "#334155";
      ctx.fillRect(sx, b.y, b.w, b.h);
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 4;
      ctx.strokeRect(sx, b.y, b.w, b.h);

      ctx.fillStyle = "#475569";
      for (let ry = b.y + 16; ry < GROUND_Y - 12; ry += 32) {
        ctx.fillRect(sx + 10, ry, b.w - 20, 6);
      }

      if (b.topCannonHp > 0) {
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(sx - 26, b.y + 62, 34, 18);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(sx - 30, b.y + 65, 8, 12);
      }
      if (b.botCannonHp > 0) {
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(sx - 26, b.y + 152, 34, 18);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(sx - 30, b.y + 155, 8, 12);
      }

      const coreOpen = b.topCannonHp <= 0 && b.botCannonHp <= 0;
      const coreX = sx + 22;
      const coreY = GROUND_Y - 58;
      if (coreOpen) {
        ctx.fillStyle = "rgba(239,68,68,0.3)";
        ctx.beginPath();
        ctx.arc(coreX, coreY, 36 + Math.sin(g.time * 12) * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = b.flash > 0 ? "#ffffff" : coreOpen ? "#ef4444" : "#991b1b";
      ctx.beginPath();
      ctx.arc(coreX, coreY, 24 + (coreOpen ? Math.sin(g.time * 10) * 3 : 0), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(coreX - 4, coreY - 4, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "bold 11px monospace";
      ctx.fillStyle = "#fef08a";
      ctx.textAlign = "center";
      ctx.fillText(coreOpen ? "DESTROY CORE!" : "OUTAGE WALL", sx + b.w / 2, b.y - 10);
      ctx.textAlign = "left";
    };

    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const g = gameRef.current;

      if (!pausedRef.current) {
        const p = g.player;
        const k = keysRef.current;

        g.time += dt;
        if (g.shake > 0) g.shake = Math.max(0, g.shake - dt);
        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
        if (p.shootCd > 0) p.shootCd = Math.max(0, p.shootCd - dt);
        if (p.flash > 0) p.flash = Math.max(0, p.flash - dt);
        if (p.dropTimer > 0) p.dropTimer = Math.max(0, p.dropTimer - dt);

        if (g.phase === "playing") {
          let mx = 0;
          if (k.left) mx -= 1;
          if (k.right) mx += 1;

          /* Prone when holding down on ground */
          p.prone = p.onGround && k.down && !k.jump;
          p.vx = p.prone ? 0 : mx * 285;
          if (mx !== 0) {
            p.facing = mx;
            if (!p.prone) p.runFrame += dt;
          }

          /* True 8-direction Contra aiming (W/↑ = Aim Up, never accidental jump!) */
          if (p.prone) {
            p.aimX = p.facing;
            p.aimY = 0;
          } else if (k.up && mx !== 0) {
            p.aimX = mx * 0.707;
            p.aimY = -0.707;
          } else if (k.up) {
            p.aimX = 0;
            p.aimY = -1;
          } else if (!p.onGround && k.down && mx !== 0) {
            p.aimX = mx * 0.707;
            p.aimY = 0.707;
          } else {
            p.aimX = p.facing;
            p.aimY = 0;
          }

          /* Drop through platform OR variable-height somersault flip jump */
          if (k.down && k.jump && p.y + p.h < GROUND_Y - 2) {
            p.dropTimer = 0.25;
            p.onGround = false;
            p.coyote = 0;
          } else if (k.jump && (p.onGround || p.coyote > 0)) {
            p.vy = -675;
            p.onGround = false;
            p.prone = false;
            p.coyote = 0;
            playRetroSfx("jump", mutedRef.current);
          }

          /* Variable jump height: release early for short crisp hop */
          if (!k.jumpHeld && p.vy < -280) {
            p.vy *= 0.86;
          }

          if (p.onGround) {
            p.coyote = 0.1;
            p.flipAngle = 0;
          } else {
            p.coyote = Math.max(0, p.coyote - dt);
            p.flipAngle += p.facing * 12.5 * dt;
          }

          const prevBottom = p.y + p.h;
          p.wasOnGround = p.onGround;
          p.vy += GRAVITY * dt;
          p.x = Math.max(g.cameraX + 8, Math.min(WORLD_WIDTH - p.w - 220, p.x + p.vx * dt));
          p.y += p.vy * dt;

          p.onGround = false;
          if (p.vy >= 0 && p.dropTimer <= 0) {
            for (const pl of PLATFORMS) {
              const withinX = p.x + p.w - 6 > pl.x && p.x + 6 < pl.x + pl.w;
              if (withinX && prevBottom <= pl.y + 8 && p.y + p.h >= pl.y) {
                p.y = pl.y - p.h;
                p.vy = 0;
                p.onGround = true;
                break;
              }
            }
            if (!p.onGround) {
              for (const br of g.bridges) {
                if (br.state === "gone") continue;
                const withinX = p.x + p.w - 6 > br.x && p.x + 6 < br.x + br.w;
                if (withinX && prevBottom <= br.y + 8 && p.y + p.h >= br.y) {
                  p.y = br.y - p.h;
                  p.vy = 0;
                  p.onGround = true;
                  if (br.state === "intact") {
                    br.state = "armed";
                    br.timer = 0.65;
                  }
                  break;
                }
              }
            }
          }

          const centerPx = p.x + p.w / 2;
          if (!p.onGround && !isOverBridgeGap(centerPx) && p.y + p.h >= GROUND_Y) {
            p.y = GROUND_Y - p.h;
            p.vy = 0;
            p.onGround = true;
            p.safeX = p.x;
          }

          /* Landing dust puff */
          if (!p.wasOnGround && p.onGround) {
            spawnDust(g, p.x + p.w / 2, p.y + p.h);
          }

          /* Fell into bridge river gap -> respawn cleanly at last safe spot */
          if (p.y > CANVAS_H + 30) {
            hurtPlayer(g);
            p.x = Math.max(g.cameraX + 20, p.safeX - 40);
            p.y = GROUND_Y - 120;
            p.vy = 0;
          }

          /* Update exploding bridges */
          for (const br of g.bridges) {
            if (br.state === "armed") {
              br.timer -= dt;
              if (br.timer <= 0) {
                br.state = "gone";
                g.shake = 0.16;
                spawnBurst(g, br.x + br.w / 2, br.y + 8, "#f97316", 18);
                playRetroSfx("bridge", mutedRef.current);
              }
            }
          }

          /* Shooting */
          const wantsFire = k.fire || autoFireRef.current;
          if (wantsFire && p.shootCd <= 0) {
            const baseAngle = Math.atan2(p.aimY, p.aimX);
            const ox = p.x + p.w / 2 + Math.cos(baseAngle) * (p.prone ? 28 : 22);
            const oy = p.y + (p.prone ? 36 : p.h / 2 - 2) + Math.sin(baseAngle) * 20;

            /* Eject shell casing */
            g.casings.push({
              x: p.x + p.w / 2,
              y: p.y + (p.prone ? 34 : 18),
              vx: -p.facing * (45 + Math.random() * 40),
              vy: -130 - Math.random() * 50,
              life: 0.45,
            });

            if (p.weapon === "SPREAD") {
              [-0.36, -0.18, 0, 0.18, 0.36].forEach((off) => {
                const a = baseAngle + off;
                g.bullets.push({
                  x: ox,
                  y: oy,
                  vx: Math.cos(a) * 650,
                  vy: Math.sin(a) * 650,
                  color: "#facc15",
                  r: 5,
                  pierce: false,
                  laser: false,
                });
              });
              p.shootCd = 0.23;
              playRetroSfx("spread", mutedRef.current);
            } else if (p.weapon === "LASER") {
              g.bullets.push({
                x: ox,
                y: oy,
                vx: Math.cos(baseAngle) * 940,
                vy: Math.sin(baseAngle) * 940,
                color: "#22d3ee",
                r: 6,
                pierce: true,
                laser: true,
                angle: baseAngle,
                dmg: 2,
              });
              p.shootCd = 0.22;
              playRetroSfx("laser", mutedRef.current);
            } else if (p.weapon === "RAPID") {
              g.bullets.push({
                x: ox,
                y: oy,
                vx: Math.cos(baseAngle) * 790,
                vy: Math.sin(baseAngle) * 790,
                color: "#fb7185",
                r: 4.5,
                pierce: false,
                laser: false,
              });
              p.shootCd = 0.1;
              playRetroSfx("rapid", mutedRef.current);
            } else {
              g.bullets.push({
                x: ox,
                y: oy,
                vx: Math.cos(baseAngle) * 650,
                vy: Math.sin(baseAngle) * 650,
                color: "#fef08a",
                r: 4,
                pierce: false,
                laser: false,
              });
              p.shootCd = 0.19;
              playRetroSfx("pew", mutedRef.current);
            }
            p.flash = 0.06;
          }

          /* Smooth camera follow */
          const targetCam = Math.max(0, Math.min(WORLD_WIDTH - CANVAS_W, p.x - CANVAS_W * 0.34));
          g.cameraX += (targetCam - g.cameraX) * Math.min(1, dt * 6.5);

          /* Falcon weapon pods */
          for (const pod of g.pods) {
            if (pod.state === "taken") continue;
            if (pod.state === "flying") {
              pod.x += 82 * dt;
              pod.y = pod.baseY + Math.sin(g.time * 4 + pod.id) * 28;
            } else if (pod.state === "dropped") {
              pod.vy += 900 * dt;
              pod.y += pod.vy * dt;
              if (pod.y + 28 >= GROUND_Y) {
                pod.y = GROUND_Y - 28;
                pod.vy = 0;
              }
              if (
                p.x < pod.x + 28 &&
                p.x + p.w > pod.x &&
                p.y < pod.y + 28 &&
                p.y + p.h > pod.y
              ) {
                pod.state = "taken";
                p.weapon = pod.type === "S" ? "SPREAD" : pod.type === "L" ? "LASER" : "RAPID";
                g.score += 200;
                spawnBurst(g, pod.x + 14, pod.y + 14, "#facc15", 16);
                addPopup(
                  g,
                  pod.x,
                  pod.y - 12,
                  pod.type === "S" ? "SPREAD!" : pod.type === "L" ? "LASER!" : "RAPID!",
                  pod.type === "S" ? "#facc15" : pod.type === "L" ? "#22d3ee" : "#fb7185"
                );
                playRetroSfx("powerup", mutedRef.current);
                syncHud(g);
              }
            }
          }

          /* Career checkpoints */
          for (const cp of CHECKPOINTS) {
            if (!g.reached.includes(cp.id) && p.x + p.w / 2 >= cp.x) {
              g.reached.push(cp.id);
              g.score += 250;
              p.hp = Math.min(p.maxHp, p.hp + 1);
              p.safeX = cp.x;
              spawnBurst(g, cp.x, GROUND_Y - 120, cp.color, 22);
              addPopup(g, cp.x - 20, GROUND_Y - 145, "+250  +1 LIFE", cp.color);
              playRetroSfx("checkpoint", mutedRef.current);
              showToast(cp);
              syncHud(g);
            }
          }

          if (!g.boss.active && p.x > 4060) {
            g.boss.active = true;
            syncHud(g);
          }

          /* Periodically update zone/progress bar */
          if (Math.floor(g.time * 4) !== Math.floor((g.time - dt) * 4)) {
            syncHud(g);
          }

          /* Enemies update */
          for (const e of g.enemies) {
            if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
            if (e.kind === "runner") {
              e.x += e.vx * dt;
              if (e.x < e.minX) e.vx = Math.abs(e.vx);
              if (e.x > e.maxX) e.vx = -Math.abs(e.vx);
            } else if (e.kind === "turret") {
              e.aimAngle = Math.atan2(p.y + p.h / 2 - (e.y + 8), p.x + p.w / 2 - (e.x + 15));
              e.fireCd -= dt;
              if (e.fireCd <= 0 && Math.abs(e.x - p.x) < 640) {
                g.enemyBullets.push({
                  x: e.x + 15,
                  y: e.y + 8,
                  vx: Math.cos(e.aimAngle) * 235,
                  vy: Math.sin(e.aimAngle) * 235,
                });
                e.fireCd = 1.65;
              }
            } else if (e.kind === "sniper") {
              e.fireCd -= dt;
              if (e.fireCd <= 0 && Math.abs(e.x - p.x) < 680) {
                const dirToPlayer = p.x < e.x ? -1 : 1;
                g.enemyBullets.push({
                  x: e.x + 4,
                  y: GROUND_Y - 29,
                  vx: dirToPlayer * 290,
                  vy: 0,
                });
                e.fireCd = 1.9;
              }
            }

            const pTop = p.prone ? p.y + 24 : p.y;
            if (p.x < e.x + 26 && p.x + p.w > e.x && pTop < e.y + 26 && p.y + p.h > e.y) {
              hurtPlayer(g);
            }
          }

          /* Wall Boss attacks */
          if (g.boss.active && !g.boss.dead) {
            const b = g.boss;
            if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);

            if (b.topCannonHp > 0) {
              b.topCd -= dt;
              if (b.topCd <= 0) {
                const a = Math.atan2(p.y + p.h / 2 - (b.y + 71), p.x - (b.x - 24));
                g.enemyBullets.push({
                  x: b.x - 24,
                  y: b.y + 71,
                  vx: Math.cos(a) * 240,
                  vy: Math.sin(a) * 240,
                });
                b.topCd = 1.75;
              }
            }
            if (b.botCannonHp > 0) {
              b.botCd -= dt;
              if (b.botCd <= 0) {
                g.enemyBullets.push({ x: b.x - 24, y: b.y + 161, vx: -255, vy: 28 });
                b.botCd = 2.0;
              }
            }
            if (b.topCannonHp <= 0 && b.botCannonHp <= 0) {
              b.coreCd -= dt;
              if (b.coreCd <= 0) {
                [-0.16, 0, 0.16].forEach((off) => {
                  g.enemyBullets.push({
                    x: b.x + 12,
                    y: GROUND_Y - 58,
                    vx: Math.cos(Math.PI + off) * 255,
                    vy: Math.sin(Math.PI + off) * 255,
                  });
                });
                b.coreCd = 1.9;
              }
            }
          }

          /* Player bullets */
          for (let i = g.bullets.length - 1; i >= 0; i--) {
            const bt = g.bullets[i];
            bt.x += bt.vx * dt;
            bt.y += bt.vy * dt;
            if (
              bt.x < g.cameraX - 40 ||
              bt.x > g.cameraX + CANVAS_W + 40 ||
              bt.y < -30 ||
              bt.y > CANVAS_H + 30
            ) {
              g.bullets.splice(i, 1);
              continue;
            }

            let consumed = false;

            /* Shoot flying Falcon Weapon Pod */
            for (const pod of g.pods) {
              if (pod.state !== "flying") continue;
              if (bt.x > pod.x - 4 && bt.x < pod.x + 40 && bt.y > pod.y - 4 && bt.y < pod.y + 28) {
                pod.state = "dropped";
                pod.vy = -120;
                spawnBurst(g, pod.x + 16, pod.y + 12, "#facc15", 14);
                playRetroSfx("pod", mutedRef.current);
                if (!bt.pierce) consumed = true;
                break;
              }
            }

            /* Hit enemies */
            if (!consumed) {
              for (let j = g.enemies.length - 1; j >= 0; j--) {
                const e = g.enemies[j];
                const eh = e.kind === "sniper" ? 40 : 26;
                if (bt.x > e.x && bt.x < e.x + 30 && bt.y > e.y && bt.y < e.y + eh) {
                  e.hp -= bt.dmg || 1;
                  e.flash = 0.08;
                  if (!bt.pierce) consumed = true;
                  spawnBurst(g, bt.x, bt.y, "#facc15", 5);
                  if (e.hp <= 0) {
                    spawnBurst(g, e.x + 15, e.y + 13, "#f97316", 16);
                    addPopup(g, e.x, e.y - 8, "+100", "#fef08a");
                    g.enemies.splice(j, 1);
                    g.score += 100;
                    playRetroSfx("boom", mutedRef.current);
                    syncHud(g);
                  }
                  if (consumed) break;
                }
              }
            }

            /* Hit Wall Boss */
            if (!consumed && g.boss.active && !g.boss.dead) {
              const b = g.boss;
              if (
                b.topCannonHp > 0 &&
                bt.x > b.x - 30 &&
                bt.x < b.x + 10 &&
                bt.y > b.y + 58 &&
                bt.y < b.y + 84
              ) {
                b.topCannonHp -= bt.dmg || 1;
                if (!bt.pierce) consumed = true;
                spawnBurst(g, bt.x, bt.y, "#f97316", 7);
                if (b.topCannonHp <= 0) {
                  g.score += 400;
                  addPopup(g, b.x - 20, b.y + 55, "+400 CANNON", "#fb923c");
                  playRetroSfx("boom", mutedRef.current);
                  spawnBurst(g, b.x - 10, b.y + 71, "#fde047", 24);
                }
                syncHud(g);
              } else if (
                b.botCannonHp > 0 &&
                bt.x > b.x - 30 &&
                bt.x < b.x + 10 &&
                bt.y > b.y + 148 &&
                bt.y < b.y + 174
              ) {
                b.botCannonHp -= bt.dmg || 1;
                if (!bt.pierce) consumed = true;
                spawnBurst(g, bt.x, bt.y, "#f97316", 7);
                if (b.botCannonHp <= 0) {
                  g.score += 400;
                  addPopup(g, b.x - 20, b.y + 145, "+400 CANNON", "#fb923c");
                  playRetroSfx("boom", mutedRef.current);
                  spawnBurst(g, b.x - 10, b.y + 161, "#fde047", 24);
                }
                syncHud(g);
              } else if (
                bt.x > b.x - 2 &&
                bt.x < b.x + 50 &&
                bt.y > GROUND_Y - 84 &&
                bt.y < GROUND_Y - 28
              ) {
                const coreOpen = b.topCannonHp <= 0 && b.botCannonHp <= 0;
                b.coreHp -= coreOpen ? bt.dmg || 1 : 0.25;
                b.flash = 0.06;
                if (!bt.pierce) consumed = true;
                spawnBurst(g, bt.x, bt.y, coreOpen ? "#fef08a" : "#94a3b8", 5);
                if (b.coreHp <= 0) {
                  b.dead = true;
                  g.score += 2000;
                  g.phase = "won";
                  g.shake = 0.65;
                  spawnBurst(g, b.x + 40, GROUND_Y - 60, "#facc15", 45);
                  spawnBurst(g, b.x + 70, b.y + 120, "#f97316", 35);
                  addPopup(g, b.x, b.y + 80, "+2000 CLEAR!", "#facc15");
                  playRetroSfx("bossBoom", mutedRef.current);
                  playRetroSfx("win", mutedRef.current);
                  confetti({ particleCount: 180, spread: 105, origin: { y: 0.45 } });
                }
                syncHud(g);
              }
            }

            if (consumed) g.bullets.splice(i, 1);
          }

          /* Enemy bullets */
          const pTop = p.prone ? p.y + 26 : p.y + 4;
          for (let i = g.enemyBullets.length - 1; i >= 0; i--) {
            const eb = g.enemyBullets[i];
            eb.x += eb.vx * dt;
            eb.y += eb.vy * dt;
            if (
              eb.x < g.cameraX - 40 ||
              eb.x > g.cameraX + CANVAS_W + 40 ||
              eb.y < -30 ||
              eb.y > CANVAS_H + 30
            ) {
              g.enemyBullets.splice(i, 1);
              continue;
            }
            if (eb.x > p.x + 4 && eb.x < p.x + p.w - 4 && eb.y > pTop && eb.y < p.y + p.h - 4) {
              g.enemyBullets.splice(i, 1);
              hurtPlayer(g);
            }
          }
        }

        /* Particles, shell casings & floating popups */
        for (let i = g.particles.length - 1; i >= 0; i--) {
          const pt = g.particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 340 * dt;
          pt.life -= dt;
          if (pt.life <= 0) g.particles.splice(i, 1);
        }
        for (let i = g.casings.length - 1; i >= 0; i--) {
          const c = g.casings[i];
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.vy += 580 * dt;
          c.life -= dt;
          if (c.life <= 0) g.casings.splice(i, 1);
        }
        for (let i = g.popups.length - 1; i >= 0; i--) {
          const pop = g.popups[i];
          pop.y -= 36 * dt;
          pop.life -= dt;
          if (pop.life <= 0) g.popups.splice(i, 1);
        }
      }

      /* Draw Frame */
      ctx.save();
      if (g.shake > 0) ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
      drawBackground(g);
      drawWorld(g);
      drawPods(g);
      drawEnemies(g);
      drawWallBoss(g);
      drawPlayer(g);

      /* Ejected shell casings */
      ctx.fillStyle = "#facc15";
      for (const c of g.casings) {
        ctx.fillRect(c.x - g.cameraX, c.y, 3, 2);
      }

      /* Player bullets & glowing laser bolts */
      for (const bt of g.bullets) {
        const bx = bt.x - g.cameraX;
        if (bt.laser) {
          ctx.save();
          ctx.translate(bx, bt.y);
          ctx.rotate(bt.angle || 0);
          ctx.fillStyle = "rgba(34,211,238,0.4)";
          ctx.fillRect(-20, -5, 36, 10);
          ctx.fillStyle = "#e0f2fe";
          ctx.fillRect(-16, -2, 30, 4);
          ctx.restore();
        } else {
          ctx.fillStyle = bt.color;
          ctx.beginPath();
          ctx.arc(bx, bt.y, bt.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* Enemy plasma orbs */
      for (const eb of g.enemyBullets) {
        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.arc(eb.x - g.cameraX, eb.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(eb.x - g.cameraX, eb.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      /* Particles */
      for (const pt of g.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - g.cameraX, pt.y, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      /* Floating popups */
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      for (const pop of g.popups) {
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x - g.cameraX, pop.y);
      }
      ctx.textAlign = "left";
      ctx.globalAlpha = 1;
      ctx.restore();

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
          title="Contra: Career Ops"
          onContinue={() => setRotateDismissed(true)}
          onBack={handleBackToHub}
        />
      )}

      {/* Compact edge-to-edge toolbar */}
      <div className="w-full px-4 md:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-[#060a14]/90 border-b border-white/10">
        <div className="flex items-center gap-3">
          <h1 className="text-lg md:text-xl font-black bg-gradient-to-r from-red-400 via-yellow-300 to-cyan-400 bg-clip-text text-transparent">
            Contra: Career Ops
          </h1>
          <span className="hidden lg:inline text-white/50 text-xs">
            Somersault flip • Prone dodge • Falcon pods (S/L/R) • Outage Wall Boss
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSwitchToMap}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors"
          >
            🕹️ All Games
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors"
          >
            ⛶ Fullscreen
          </button>
          <button
            type="button"
            onClick={() => setMusicOn((m) => !m)}
            className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
              musicOn
                ? "bg-cyan-500/20 border-cyan-400/40 text-cyan-200"
                : "bg-white/5 border-white/15 text-white/50"
            }`}
          >
            🎵 {musicOn ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={() => setShowJoystick((s) => !s)}
            className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
              showJoystick
                ? "bg-purple-500/20 border-purple-400/40 text-purple-200"
                : "bg-white/5 border-white/15 text-white/60"
            }`}
          >
            🕹️ {showJoystick ? "Stick ON" : "Stick OFF"}
          </button>
          <button
            type="button"
            onClick={() => setAutoFire((a) => !a)}
            className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
              autoFire
                ? "bg-yellow-400/20 border-yellow-400/50 text-yellow-300"
                : "bg-white/5 border-white/15 text-white/60"
            }`}
          >
            Auto: {autoFire ? "ON" : "OFF"}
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

      {/* Full-viewport game stage (edge-to-edge, native app feel!) */}
      <div
        ref={stageRef}
        className={`game-stage relative w-full bg-[#050816] overflow-hidden flex items-center justify-center ${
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
              <span className="text-rose-400 font-bold">
                {hud.konami ? `★ LIVES ${hud.hp}` : `LIVES ${"❤️".repeat(Math.max(0, hud.hp))}`}
              </span>
              <span className="text-cyan-300 font-bold">SCORE {hud.score}</span>
              <span className="px-2 py-0.5 rounded bg-yellow-400/20 text-yellow-300 font-bold">
                {hud.weapon === "SPREAD"
                  ? "S: 5-WAY SPREAD"
                  : hud.weapon === "LASER"
                  ? "L: LASER"
                  : hud.weapon === "RAPID"
                  ? "R: RAPID"
                  : "PULSE"}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-white/60 hidden sm:inline">{hud.zone}</span>
              <button
                type="button"
                onClick={togglePause}
                className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white/90"
              >
                {paused ? "Resume" : "Pause"}
              </button>
              <button
                type="button"
                onClick={() => restartGame(5)}
                className="text-white/80 hover:text-white underline"
              >
                Restart
              </button>
            </div>
          </div>
        )}

        {/* Boss HP bar floating */}
        {started && hud.bossActive && (
          <div className="absolute top-14 left-4 right-4 z-20 max-w-xl mx-auto">
            <div className="flex justify-between text-[11px] font-mono text-orange-300 mb-0.5">
              <span>OUTAGE WALL BOSS</span>
              <span>{hud.bossHpPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-black/70 border border-white/20 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 via-orange-400 to-yellow-300 transition-all duration-100"
                style={{ width: `${hud.bossHpPct}%` }}
              />
            </div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="w-full h-full object-fill md:object-contain block select-none"
        />

        {/* Minimap progress strip pinned at bottom edge */}
        {started && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/40 z-20">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-yellow-400 to-orange-500 transition-all duration-150"
              style={{ width: `${hud.progressPct}%` }}
            />
            {CHECKPOINTS.map((cp) => (
              <span
                key={cp.id}
                title={cp.title}
                className="absolute top-0 bottom-0 w-1"
                style={{ left: `${(cp.x / 4680) * 100}%`, background: cp.color }}
              />
            ))}
          </div>
        )}

        {/* Overlay Ergonomic 8-way Joystick + Arcade Action Buttons */}
        {started && showJoystick && hud.phase === "playing" && (
          <div className="game-safe-area absolute bottom-3 left-0 right-0 z-30 flex items-end justify-between pointer-events-none select-none">
            <div className="pointer-events-auto opacity-95">
              <VirtualJoystick
                onDirectionChange={handleJoystickChange}
                size={isTouchDevice ? 140 : 124}
                mode="8way"
              />
            </div>
            <div className="pointer-events-auto flex items-end gap-4 opacity-95 pb-1">
              <button
                type="button"
                onPointerDown={setKey("jump", true)}
                onPointerUp={setKey("jump", false)}
                onPointerLeave={setKey("jump", false)}
                onPointerCancel={setKey("jump", false)}
                onContextMenu={(e) => e.preventDefault()}
                style={{ touchAction: "none", WebkitTouchCallout: "none" }}
                aria-label="Flip jump"
                className="w-[74px] h-[74px] sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-blue-500/85 to-cyan-500/80 active:scale-95 border-2 border-cyan-200 font-black text-xs text-white shadow-xl flex items-center justify-center"
              >
                JUMP
              </button>
              <button
                type="button"
                onPointerDown={setKey("fire", true)}
                onPointerUp={setKey("fire", false)}
                onPointerLeave={setKey("fire", false)}
                onPointerCancel={setKey("fire", false)}
                onContextMenu={(e) => e.preventDefault()}
                style={{ touchAction: "none", WebkitTouchCallout: "none" }}
                aria-label="Fire weapon"
                className="w-[82px] h-[82px] sm:w-[88px] sm:h-[88px] mb-5 rounded-full bg-gradient-to-br from-red-500/90 to-orange-500/80 active:scale-95 border-2 border-yellow-300 font-black text-sm text-white shadow-xl flex items-center justify-center"
              >
                FIRE
              </button>
            </div>
          </div>
        )}

        {/* Milestone / Konami Toast */}
        <AnimatePresence>
          {toast && (
            <Motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl bg-black/85 backdrop-blur-md border text-center max-w-[92%]"
              style={{ borderColor: `${toast.color}80` }}
            >
              <div className="text-xs font-black" style={{ color: toast.color }}>
                🚩 {toast.title} ({toast.year})
              </div>
              <div className="text-[11px] text-white/80">{toast.note}</div>
            </Motion.div>
          )}
        </AnimatePresence>

        {/* 1% → 100% Preloader & Start Overlay */}
        {!started && (
          <div className="absolute inset-0 bg-[#050816]/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <span className="text-[11px] font-mono tracking-[0.35em] text-yellow-300 uppercase mb-2">
              NES-Style Retro Run &amp; Gun
            </span>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight bg-gradient-to-r from-red-500 via-yellow-400 to-cyan-400 bg-clip-text text-transparent mb-4">
              CONTRA: CAREER OPS
            </h2>

            {!bootDone ? (
              <div className="w-full max-w-md space-y-3 mt-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-cyan-300 truncate pr-2">{bootLabel}</span>
                  <span className="text-yellow-300 font-black tabular-nums">{bootPct}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden border border-white/15">
                  <div
                    className="h-full bg-gradient-to-r from-red-500 via-yellow-400 to-cyan-400 transition-all duration-100"
                    style={{ width: `${bootPct}%` }}
                  />
                </div>
                <p className="text-white/40 text-[11px] font-mono">
                  Preparing audio synth, sprites, bridges &amp; boss...
                </p>
              </div>
            ) : (
              <>
                <p className="text-white/65 text-xs sm:text-sm max-w-lg mb-5">
                  Use <strong className="text-white">Space/K</strong> to Flip Jump,{" "}
                  <strong className="text-white">W/↑</strong> to Aim Up at Falcon pods (
                  <strong className="text-yellow-300">S</strong>/<strong className="text-cyan-300">L</strong>/
                  <strong className="text-rose-300">R</strong>), and{" "}
                  <strong className="text-white">S/↓</strong> to go prone under sniper fire!
                </p>
                <Motion.button
                  type="button"
                  onClick={() => restartGame(5, true)}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.96 }}
                  className="px-9 py-3.5 rounded-full bg-gradient-to-r from-red-500 via-pink-500 to-yellow-400 text-slate-950 font-black text-lg shadow-2xl"
                >
                  ▶ PLAY MISSION (100% READY)
                </Motion.button>
                <p className="text-white/40 text-[11px] font-mono mt-4">
                  Full keyboard &amp; weapon guide right below ↓
                </p>
              </>
            )}
          </div>
        )}

        {/* Pause Overlay */}
        {started && paused && hud.phase === "playing" && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-30">
            <h3 className="text-4xl font-black text-cyan-300 mb-2">PAUSED</h3>
            <p className="text-white/65 text-xs font-mono mb-5">Press P or Esc to resume</p>
            <button
              type="button"
              onClick={togglePause}
              className="px-8 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold"
            >
              ▶ Resume
            </button>
          </div>
        )}

        {/* Game Over */}
        {started && hud.phase === "over" && (
          <div className="absolute inset-0 bg-black/82 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <h3 className="text-4xl font-black text-rose-500 mb-2">GAME OVER</h3>
            <p className="text-white/75 font-mono text-sm mb-6">
              Score: {hud.score} &bull; Stages: {hud.reachedCount}/{CHECKPOINTS.length}
            </p>
            <button
              type="button"
              onClick={() => restartGame(5)}
              className="px-8 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold hover:scale-105 transition-transform"
            >
              ↻ Retry Mission
            </button>
          </div>
        )}

        {/* Victory */}
        {started && hud.phase === "won" && (
          <div className="absolute inset-0 bg-black/82 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <span className="text-5xl mb-2">🏆</span>
            <h3 className="text-3xl md:text-5xl font-black bg-gradient-to-r from-yellow-300 via-pink-400 to-cyan-400 bg-clip-text text-transparent mb-2">
              MISSION COMPLETE!
            </h3>
            <p className="text-white/75 font-mono text-sm mb-5">
              Outage Wall Destroyed &bull; Final Score: {hud.score}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => restartGame(5)}
                className="px-7 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold hover:scale-105 transition-transform"
              >
                ↻ Play Again
              </button>
              <button
                type="button"
                onClick={onSwitchToMap}
                className="px-7 py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/20 transition-colors"
              >
                🕹️ All Games
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Accurate Controls Manual & Mission Guide below full-page stage */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-7 grid lg:grid-cols-2 gap-5">
        {/* Exact Keyboard Details */}
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
          <h2 className="text-sm font-black uppercase tracking-wider text-cyan-300 mb-3 flex items-center gap-2">
            <span>⌨️</span> Keyboard Controls (Exact Bindings)
          </h2>
          <div className="space-y-2">
            {CONTROL_ROWS.map((row) => (
              <div
                key={row.action}
                className="flex items-center justify-between gap-3 py-1.5 border-b border-white/[0.06] last:border-b-0 text-xs"
              >
                <div className="flex flex-wrap gap-1 shrink-0">
                  {row.keys.map((k) => (
                    <KeyCap key={k}>{k}</KeyCap>
                  ))}
                </div>
                <span className="text-white/75 text-right">{row.action}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Weapons, Enemies & Boss Brief */}
        <div className="space-y-5">
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
            <h2 className="text-sm font-black uppercase tracking-wider text-yellow-300 mb-3 flex items-center gap-2">
              <span>🛸</span> Falcon Weapon Pods (Shoot to Drop!)
            </h2>
            <div className="space-y-2.5">
              {WEAPON_INFO.map((w) => (
                <div key={w.badge} className="flex items-start gap-3 text-xs">
                  <span
                    className="w-7 h-7 rounded-lg font-mono font-black text-slate-950 flex items-center justify-center shrink-0"
                    style={{ background: w.color }}
                  >
                    {w.badge}
                  </span>
                  <div>
                    <div className="font-bold text-white">{w.name}</div>
                    <div className="text-white/60">{w.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
            <h2 className="text-sm font-black uppercase tracking-wider text-rose-300 mb-2.5 flex items-center gap-2">
              <span>🎯</span> Enemies &amp; Strategy
            </h2>
            <ul className="space-y-1.5 text-xs text-white/70">
              <li>
                <strong className="text-rose-300">Bug Runner:</strong> Patrols ground &amp; platforms — blast on sight.
              </li>
              <li>
                <strong className="text-pink-300">Tracking Turret:</strong> Rotates barrel toward you — jump over or flank.
              </li>
              <li>
                <strong className="text-purple-300">Sniper (Laser Sight):</strong> Shows a blinking red sight before firing chest-high — hold <KeyCap>↓</KeyCap> to duck under it!
              </li>
              <li>
                <strong className="text-amber-300">Exploding Bridges:</strong> Planks flash red and detonate 0.65s after you step on them — keep moving!
              </li>
              <li>
                <strong className="text-orange-300">Outage Wall Boss:</strong> Destroy both side cannons first, then light up the pulsing <strong className="text-red-400">Red Core</strong>.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Career checkpoints summary */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-6 grid grid-cols-2 md:grid-cols-3 gap-3">
        {CHECKPOINTS.map((cp) => (
          <div
            key={cp.id}
            className="rounded-xl p-3 bg-white/[0.04] border border-white/10"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: cp.color }} />
              <span className="text-xs font-bold text-white truncate">{cp.title}</span>
            </div>
            <p className="text-[11px] text-white/45">{cp.year}</p>
            <p className="text-[11px] text-white/65 mt-1">{cp.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContraGame;
