import React, { useEffect, useRef, useState } from "react";
import { motion as Motion, useInView } from "framer-motion";

const stats = [
  { label: "Years Exp", num: 5, decimals: 0, suffix: "+" },
  { label: "Monthly Users", num: 15, decimals: 0, suffix: "K+" },
  { label: "TPS Handled", num: 1.5, decimals: 1, suffix: "K" },
  { label: "LeetCode", num: 300, decimals: 0, suffix: "+" },
];

/* Smooth rAF-based counter hook */
const useCounter = (end, decimals, suffix, inView) => {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let rafId = null;
    const duration = 1400;
    const startTime = performance.now();

    const tick = (now) => {
      const t = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(end * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setVal(end);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [inView, end]);

  const formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
  return `${formatted}${suffix}`;
};

const AnimatedStat = ({ stat, index }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const display = useCounter(stat.num, stat.decimals, stat.suffix, inView);

  return (
    <Motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20, scale: 0.85 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5, type: "spring", stiffness: 200 }}
      whileHover={{ scale: 1.08, borderColor: "rgba(6,182,212,0.4)" }}
      className="text-center p-3 rounded-xl bg-white/5 border border-white/10 cursor-default tabular-nums"
    >
      <div className="text-2xl font-black bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">
        {display}
      </div>
      <div className="text-xs text-white/50 mt-1">{stat.label}</div>
    </Motion.div>
  );
};

/* Word-by-word text reveal */
const RevealText = ({ children, className, delay = 0 }) => {
  const words = children.split(" ");
  return (
    <Motion.p
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={{ visible: { transition: { staggerChildren: 0.03, delayChildren: delay } } }}
    >
      {words.map((word, i) => (
        <Motion.span
          key={i}
          className="inline-block mr-[0.28em]"
          variants={{
            hidden: { opacity: 0, y: 10 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
        >
          {word}
        </Motion.span>
      ))}
    </Motion.p>
  );
};

const About = () => {
  return (
    <section
      id="about"
      className="py-28 px-6 bg-gradient-to-b from-[#0f172a] to-black text-white overflow-hidden"
    >
      <Motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-pink-400 via-yellow-400 to-fuchsia-500 text-transparent bg-clip-text"
      >
        About Me
      </Motion.h2>

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
        {/* Blob Background + Avatar */}
        <Motion.div
          className="relative w-full flex justify-center"
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <Motion.div
            aria-hidden="true"
            className="absolute w-80 h-80 bg-gradient-to-tr from-pink-500 via-yellow-300 to-blue-500 rounded-full blur-3xl opacity-30 z-0"
            animate={{ scale: [0.9, 1.1, 0.9], rotate: [0, 180, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />
          <Motion.img
            src="/images/ayush.png"
            alt="Portrait of Ayush Raj"
            className="relative z-10 w-64 h-64 rounded-full shadow-2xl border-4 border-white/10 object-cover"
            whileHover={{ scale: 1.05, borderColor: "rgba(236,72,153,0.5)" }}
            transition={{ duration: 0.3 }}
          />
        </Motion.div>

        {/* Bio Content */}
        <Motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="z-10"
        >
          <RevealText className="text-white/80 text-lg leading-relaxed mb-4" delay={0}>
            I&apos;m Ayush Raj, a Senior Full Stack Engineer with 5+ years of experience building scalable microservices and SaaS applications using Node.js, React, and AWS.
          </RevealText>
          <RevealText className="text-white/80 text-lg leading-relaxed mb-4" delay={0.2}>
            Currently Senior Technical Lead at Ernst &amp; Young (EY), Hyderabad, I architect event-driven AWS Lambda microservices handling 1.5K TPS with p95 latency under 120ms and lead a team of 4 engineers.
          </RevealText>
          <RevealText className="text-white/70 text-base leading-relaxed mb-8" delay={0.4}>
            Strong foundation in Data Structures &amp; Algorithms, System Design (LLD), and problem-solving with 300+ LeetCode problems solved. Proficient in AI-assisted development using GitHub Copilot.
          </RevealText>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {stats.map((s, i) => (
              <AnimatedStat key={s.label} stat={s} index={i} />
            ))}
          </div>
        </Motion.div>
      </div>
    </section>
  );
};

export default About;
