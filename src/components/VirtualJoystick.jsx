import React, { useRef, useState, useCallback } from "react";

/* Smooth 8-way virtual thumbstick for mobile & touch arcade games */
const VirtualJoystick = ({ onDirectionChange, size = 112 }) => {
  const baseRef = useRef(null);
  const pointerIdRef = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const maxDist = size * 0.34;
  const deadZone = 0.28;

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
      setKnob({ x: dx, y: dy });

      const nx = dx / maxDist;
      const ny = dy / maxDist;
      onDirectionChange({
        left: nx < -deadZone,
        right: nx > deadZone,
        up: ny < -deadZone,
        down: ny > deadZone,
      });
    },
    [maxDist, onDirectionChange]
  );

  const resetStick = useCallback(() => {
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onDirectionChange({ left: false, right: false, up: false, down: false });
  }, [onDirectionChange]);

  const handlePointerDown = (e) => {
    e.preventDefault();
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setActive(true);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerUp = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    resetStick();
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      aria-label="Virtual 8-way joystick"
      style={{ width: size, height: size, touchAction: "none" }}
      className={`relative rounded-full border-2 flex items-center justify-center select-none transition-colors ${
        active
          ? "bg-cyan-500/20 border-cyan-400/70 shadow-[0_0_24px_rgba(34,211,238,0.3)]"
          : "bg-white/10 border-white/25"
      }`}
    >
      {/* Directional guide ticks */}
      <span className="absolute top-1.5 text-[10px] text-white/40 pointer-events-none">▲</span>
      <span className="absolute bottom-1.5 text-[10px] text-white/40 pointer-events-none">▼</span>
      <span className="absolute left-2 text-[10px] text-white/40 pointer-events-none">◀</span>
      <span className="absolute right-2 text-[10px] text-white/40 pointer-events-none">▶</span>

      {/* Movable thumbstick knob */}
      <div
        style={{
          width: size * 0.42,
          height: size * 0.42,
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
        className={`rounded-full border-2 pointer-events-none transition-colors ${
          active
            ? "bg-gradient-to-br from-cyan-400 to-blue-500 border-white shadow-lg"
            : "bg-white/30 border-white/60"
        }`}
      />
    </div>
  );
};

export default VirtualJoystick;
