import React, { useRef, useState, useCallback } from "react";

/* Ergonomic mobile thumbstick with wider run arc, low deadzone, active direction glow & haptics */
const VirtualJoystick = ({
  onDirectionChange,
  size = 136,
  mode = "8way", /* "8way" (Contra) | "horizontal" (Mario) */
}) => {
  const baseRef = useRef(null);
  const pointerIdRef = useRef(null);
  const lastDirRef = useRef({ left: false, right: false, up: false, down: false });
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [dirs, setDirs] = useState({ left: false, right: false, up: false, down: false });
  const [active, setActive] = useState(false);

  const maxDist = size * 0.4;
  const deadZone = 0.16; /* Snappy response right as thumb moves */

  const emitDirs = useCallback(
    (next) => {
      const prev = lastDirRef.current;
      if (
        prev.left === next.left &&
        prev.right === next.right &&
        prev.up === next.up &&
        prev.down === next.down
      ) {
        return;
      }
      lastDirRef.current = next;
      setDirs(next);
      onDirectionChange(next);
      /* Subtle tactile click on Android (no-op on iOS) */
      try {
        if ((next.left || next.right || next.up || next.down) && navigator.vibrate) {
          navigator.vibrate(6);
        }
      } catch {
        /* ignore */
      }
    },
    [onDirectionChange]
  );

  const updateFromClient = useCallback(
    (clientX, clientY) => {
      const el = baseRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }

      /* In horizontal mode keep knob tracking horizontally for clean platforming feel */
      setKnob({ x: dx, y: mode === "horizontal" ? dy * 0.25 : dy });

      const nx = dx / maxDist;
      const ny = dy / maxDist;
      const normDist = Math.min(1, dist / maxDist);

      if (normDist < deadZone) {
        emitDirs({ left: false, right: false, up: false, down: false });
        return;
      }

      if (mode === "horizontal") {
        emitDirs({
          left: nx < -0.18,
          right: nx > 0.18,
          up: false,
          down: false,
        });
        return;
      }

      /* 8-way smart sectors: wider run arc prevents accidental prone/aim-up when running! */
      emitDirs({
        left: nx < -0.26,
        right: nx > 0.26,
        up: ny < -0.52,
        down: ny > 0.58,
      });
    },
    [maxDist, deadZone, mode, emitDirs]
  );

  const resetStick = useCallback(() => {
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    emitDirs({ left: false, right: false, up: false, down: false });
  }, [emitDirs]);

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setActive(true);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerUp = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    resetStick();
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={mode === "horizontal" ? "Virtual left/right joystick" : "Virtual 8-way joystick"}
      style={{
        width: size,
        height: size,
        touchAction: "none",
        WebkitTouchCallout: "none",
        WebkitUserSelect: "none",
      }}
      className={`relative rounded-full border-2 flex items-center justify-center select-none transition-colors backdrop-blur-md ${
        active
          ? "bg-slate-900/55 border-cyan-300/80 shadow-[0_0_28px_rgba(34,211,238,0.35)]"
          : "bg-slate-900/35 border-white/30"
      }`}
    >
      {/* Crosshair ring */}
      <div className="absolute inset-4 rounded-full border border-dashed border-white/15 pointer-events-none" />

      {/* Active glowing direction indicators */}
      {mode === "8way" && (
        <>
          <span
            className={`absolute top-1.5 text-xs font-black pointer-events-none transition-all ${
              dirs.up ? "text-cyan-300 scale-125 drop-shadow-[0_0_6px_#22d3ee]" : "text-white/35"
            }`}
          >
            ▲
          </span>
          <span
            className={`absolute bottom-1.5 text-xs font-black pointer-events-none transition-all ${
              dirs.down ? "text-yellow-300 scale-125 drop-shadow-[0_0_6px_#facc15]" : "text-white/35"
            }`}
          >
            ▼
          </span>
        </>
      )}
      <span
        className={`absolute left-2 text-xs font-black pointer-events-none transition-all ${
          dirs.left ? "text-cyan-300 scale-125 drop-shadow-[0_0_6px_#22d3ee]" : "text-white/40"
        }`}
      >
        ◀
      </span>
      <span
        className={`absolute right-2 text-xs font-black pointer-events-none transition-all ${
          dirs.right ? "text-cyan-300 scale-125 drop-shadow-[0_0_6px_#22d3ee]" : "text-white/40"
        }`}
      >
        ▶
      </span>

      {/* Crisp thumb knob */}
      <div
        style={{
          width: size * 0.44,
          height: size * 0.44,
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
        className={`rounded-full border-2 pointer-events-none flex items-center justify-center transition-colors ${
          active
            ? "bg-gradient-to-br from-cyan-400 to-blue-600 border-white shadow-[0_0_18px_rgba(34,211,238,0.6)]"
            : "bg-white/35 border-white/70"
        }`}
      >
        <div className="w-3 h-3 rounded-full bg-white/60" />
      </div>
    </div>
  );
};

export default VirtualJoystick;
