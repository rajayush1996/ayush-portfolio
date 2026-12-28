import React from "react";
import { motion as Motion } from "framer-motion";

/* Sleek fallback overlay for iOS Safari / browsers that can't auto-lock landscape */
const RotatePrompt = ({ title = "Game", onContinue, onBack }) => (
  <div className="fixed inset-0 z-[120] bg-[#060a14]/96 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center text-white">
    <Motion.div
      animate={{ rotate: [0, -90, -90, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", times: [0, 0.35, 0.7, 1] }}
      className="text-7xl mb-6"
      aria-hidden="true"
    >
      📱
    </Motion.div>
    <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-cyan-300 mb-2">
      Better View Recommended
    </span>
    <h2 className="text-2xl font-black bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-300 bg-clip-text text-transparent mb-3">
      Rotate to Landscape
    </h2>
    <p className="text-white/65 text-sm max-w-xs leading-relaxed mb-7">
      For the best full-screen <strong className="text-white">{title}</strong> experience, please turn your phone sideways.
    </p>
    <div className="flex flex-col w-full max-w-xs gap-2.5">
      <button
        type="button"
        onClick={onContinue}
        className="w-full py-3 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold text-sm shadow-lg"
      >
        Continue in Portrait Anyway
      </button>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="w-full py-2.5 rounded-full bg-white/10 border border-white/15 text-white/80 font-semibold text-sm hover:bg-white/20"
        >
          ← Back to All Games
        </button>
      )}
    </div>
  </div>
);

export default RotatePrompt;
