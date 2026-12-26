import React from "react";

const tickerItems = [
  "⚡ 1.5K TPS • p95 < 120ms",
  "👥 Leading a Team of 4 Engineers @ EY",
  "🐛 350+ Production Bugs Resolved",
  "💼 Psych x86 → Kore.ai → Xwola → EY",
  "🧠 300+ LeetCode Problems Solved",
  "🚀 15,000+ Monthly Users (RobertoBeach)",
  "🏆 Google Code Jam Qualifier 2018 & 2019",
  "🥇 Rank 552 — HackerRank Optimization",
  "⭐ HackerRank 5-Star Gold Badge (Python)",
  "🤖 AI-Assisted Dev with GitHub Copilot",
];

const Ticker = () => {
  return (
    <div className="bg-black/80 backdrop-blur-sm overflow-hidden border-t border-b border-white/5 py-3">
      <div className="whitespace-nowrap animate-ticker text-white text-sm font-mono flex gap-16 px-8">
        {[...tickerItems, ...tickerItems].map((item, index) => (
          <span
            key={index}
            className="text-white/60 hover:text-cyan-400 transition-colors duration-300"
          >
            {item}
          </span>
        ))}
      </div>

      <style>{`
        @keyframes ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-ticker {
          display: inline-flex;
          animation: ticker 30s linear infinite;
        }
        .animate-ticker:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

export default Ticker;
