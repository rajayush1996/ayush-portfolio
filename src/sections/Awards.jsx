import { useEffect, useRef, useState } from "react";
import { motion as Motion } from "framer-motion";
import Tilt from "react-parallax-tilt";
import confetti from "canvas-confetti";

const awards = [
  {
    title: "Google Code Jam — Qualifier",
    issuer: "Google",
    year: "2018 & 2019",
    icon: "🏆",
    certificate:
      "https://drive.google.com/file/d/17K_MA36xXau28e6RI3UrZUu_aPSc0DFG/view",
  },
  {
    title: "Rank 552 — Performance Optimization",
    issuer: "HackerRank Contest",
    year: "Global Contest",
    icon: "⚡",
    certificate: "",
  },
  {
    title: "5⭐ Gold Badge — Python",
    issuer: "HackerRank",
    year: "2020",
    icon: "🐍",
    certificate: "https://www.hackerrank.com/profile/ledgemen",
  },
  {
    title: "Fundamentals of Database Systems",
    issuer: "NPTEL — IIT Kharagpur",
    year: "Certified",
    icon: "🎓",
    certificate: "",
  },
  {
    title: "300+ LeetCode Problems Solved",
    issuer: "DSA & System Design (LLD)",
    year: "Ongoing",
    icon: "🧠",
    certificate: "",
  },
  {
    title: "TechGig Code Gladiators — Semi Finalist",
    issuer: "TechGig",
    year: "2020",
    icon: "🚀",
    certificate:
      "https://drive.google.com/file/d/1JNPSsUjFWugkMJK9wPw4wK19PfZqlTIY/view?usp=sharing",
  },
];

const Awards = () => {
  const sectionRef = useRef(null);
  const [hasCelebrated, setHasCelebrated] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasCelebrated) {
          confetti({ particleCount: 90, spread: 90 });
          setHasCelebrated(true);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [hasCelebrated]);

  return (
    <section
      id="awards"
      className="py-28 px-6 bg-[#0f172a] text-white relative overflow-hidden"
      ref={sectionRef}
    >
      <Motion.h2
        className="text-4xl font-bold text-center mb-12 bg-gradient-to-r from-fuchsia-400 to-yellow-400 text-transparent bg-clip-text"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
      >
        🏅 Leadership &amp; Achievements
      </Motion.h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {awards.map((award, i) => {
          const hasLink = Boolean(award.certificate);
          const cardInner = (
            <div
              className={`h-full bg-[#1e293b] p-6 rounded-2xl shadow-lg border border-white/5 text-center transition-all ${
                hasLink
                  ? "hover:border-cyan-400/40 hover:shadow-xl cursor-pointer"
                  : "cursor-default"
              }`}
            >
              <div className="text-5xl mb-4">{award.icon}</div>
              <h3 className="text-lg font-semibold text-white">{award.title}</h3>
              <p className="text-sm text-white/70 mt-1">{award.issuer}</p>
              <p className="text-xs mt-1 text-white/50">{award.year}</p>
              {hasLink && (
                <span className="inline-block mt-3 text-xs text-cyan-300/90 font-medium">
                  View Credential ↗
                </span>
              )}
            </div>
          );

          return (
            <Motion.div
              key={award.title}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <Tilt glareEnable={true} glareMaxOpacity={0.18} scale={1.03} className="h-full">
                {hasLink ? (
                  <a
                    href={award.certificate}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block h-full"
                  >
                    {cardInner}
                  </a>
                ) : (
                  cardInner
                )}
              </Tilt>
            </Motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default Awards;
