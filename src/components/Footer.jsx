import React, { useMemo } from "react";
import { Icon } from "@iconify/react";

const socials = [
  { icon: "mdi:github", label: "GitHub profile", link: "https://github.com/rajayush1996" },
  { icon: "mdi:linkedin", label: "LinkedIn profile", link: "https://linkedin.com/in/ayushraj709" },
  { icon: "mdi:email", label: "Send email to Ayush Raj", link: "mailto:ayushraj709@gmail.com" },
];

const Footer = () => {
  const stars = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 4}s`,
        duration: `${2.5 + Math.random() * 3}s`,
        opacity: 0.25 + Math.random() * 0.65,
      })),
    []
  );

  return (
    <footer className="relative bg-[#0f172a] border-t border-white/10 py-12 px-6 text-white text-center overflow-hidden">
      {/* Cosmic Stars BG */}
      <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none" aria-hidden="true">
        {stars.map((s) => (
          <div
            key={s.id}
            className="absolute w-1 h-1 bg-white rounded-full animate-float"
            style={{
              top: s.top,
              left: s.left,
              animationDelay: s.delay,
              animationDuration: s.duration,
              opacity: s.opacity,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 space-y-6">
        <p className="text-lg font-semibold bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-400 bg-clip-text text-transparent">
          © {new Date().getFullYear()} Ayush Raj — Built with React &amp; curiosity
        </p>

        <div className="flex justify-center gap-6">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.link}
              target={s.link.startsWith("mailto:") ? undefined : "_blank"}
              rel={s.link.startsWith("mailto:") ? undefined : "noopener noreferrer"}
              aria-label={s.label}
              className="text-white/80 hover:text-pink-400 transition-colors duration-300 text-2xl"
            >
              <Icon icon={s.icon} />
            </a>
          ))}
        </div>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="mt-4 inline-flex items-center px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm hover:bg-white/20 transition-all duration-300"
        >
          <Icon icon="mdi:arrow-up" className="mr-2" aria-hidden="true" />
          Back to Top
        </button>
      </div>
    </footer>
  );
};

export default Footer;
