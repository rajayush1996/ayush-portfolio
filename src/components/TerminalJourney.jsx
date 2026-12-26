import React, { useState, useRef, useEffect } from "react";
import { motion as Motion } from "framer-motion";

const LOG_FILES = {
  ey: [
    "╔═ Ernst & Young (EY) — Senior Technical Lead",
    "║  Period   : Nov 2025 – Ongoing | Hyderabad, Telangana",
    "║  Impact   : AWS Lambda serverless microservices at 1.5K TPS (p95 < 120ms)",
    "║  DevOps   : Deploy CoE CI/CD standardization (-40% deployment failures)",
    "║  Quality  : Unit & integration testing with Jest",
    "╚  Lead     : Mentoring & leading a team of 4 engineers",
  ],
  xwola: [
    "╔═ Xwola Pvt. Limited — Software Engineer",
    "║  Period   : Apr 2024 – Nov 2025 | Hyderabad, Telangana",
    "║  Project  : RobertoBeach — architected end-to-end (15,000+ monthly users)",
    "║  Scale    : 1,000+ concurrent users • 3x booking throughput • 90% automated",
    "╚  Perf     : Redis caching (-40% latency), RabbitMQ async, CI/CD (-60% effort)",
  ],
  kore: [
    "╔═ Kore.ai Software India Pvt Ltd — Software Engineer",
    "║  Period   : Mar 2022 – Apr 2024 | Hyderabad, Telangana",
    "║  Project  : SmartAssist AI Contact Center (feature contributor)",
    "║  Shipped  : Dispositions, v2 & complex routing, email channel, agent status",
    "╚  Quality  : Resolved 350+ critical & medium production bugs",
  ],
  psych: [
    "╔═ Psych x86 Technologies LLP — Application Developer",
    "║  Period   : Mar 2021 – Mar 2022 | Mumbai, Maharashtra",
    "║  Built    : POS loan microservices, Mswipe Pay By Link & Mob2.0 KYC flows",
    "║  Impact   : 90% efficiency automating financial document analysis",
    "╚  Security : Resolved WhiteSource & Checkmarx issues • Node, Angular, Docker",
  ],
  college: [
    "╔═ Ambala College of Engineering (Kurukshetra University)",
    "║  Degree   : B.Tech in Computer Science (Sep 2016 – May 2020)",
    "║  Location : Ambala Cantt, Haryana",
    "╚  Highlights: Google Code Jam 2018 & 2019 • Rank 552 HackerRank • 5⭐ Python",
  ],
  school: [
    "╔═ Foundations & Schooling",
    "║  • Kendriya Vidyalaya (12th, 2014) — Science stream & first code",
    "║  • PND Jain High School (2012) — Board distinction",
    "╚  • Central Academy & Saraswati Sisu Vidya Mandir",
  ],
};

const QUICK_CMDS = [
  "ls career",
  "cat ey",
  "cat xwola",
  "cat kore",
  "cat psych",
  "projects",
  "skills",
  "awards",
  "contact",
  "cv",
  "help",
  "clear",
];

const INITIAL_LINES = [
  { type: "sys", text: "ayush-os v5.0 — Interactive Career Terminal Quest" },
  { type: "sys", text: "Tap any command chip below OR type `help` to explore my journey." },
  { type: "ok", text: "Tip: Unlock all 6 career logs (ey, xwola, kore, psych, college, school)!" },
];

const TerminalJourney = ({ onSwitchMode }) => {
  const [lines, setLines] = useState(INITIAL_LINES);
  const [input, setInput] = useState("");
  const [readLogs, setReadLogs] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [lines]);

  const runCommand = (raw) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      setLines([{ type: "sys", text: "Terminal cleared. Type `help` or tap a command below." }]);
      setInput("");
      return;
    }

    const out = [{ type: "cmd", text: `$ ${raw.trim()}` }];

    if (cmd === "help") {
      out.push(
        { type: "ok", text: "Available commands:" },
        { type: "txt", text: "  whoami          — Quick intro summary" },
        { type: "txt", text: "  ls career       — List all 6 journey logs" },
        { type: "txt", text: "  cat <name>      — Read ey | xwola | kore | psych | college | school" },
        { type: "txt", text: "  projects        — Live showcase links" },
        { type: "txt", text: "  skills          — Tech stack overview" },
        { type: "txt", text: "  awards          — Achievements & rankings" },
        { type: "txt", text: "  contact         — Phone, email, LinkedIn, GitHub" },
        { type: "txt", text: "  cv              — Download 1-page PDF Resume" },
        { type: "txt", text: "  contra / map    — Switch to Contra or Space Map!" },
        { type: "txt", text: "  clear           — Clear terminal output" }
      );
    } else if (cmd === "whoami") {
      out.push(
        { type: "ok", text: "Ayush Raj — Senior Full Stack Engineer & Senior Technical Lead @ EY" },
        { type: "txt", text: "5+ yrs • Node.js, React, Angular, Java, Spring Boot, AWS Lambda (1.5K TPS)" },
        { type: "txt", text: "300+ LeetCode • Leading team of 4 • GitHub Copilot enthusiast" }
      );
    } else if (cmd === "ls" || cmd === "ls career") {
      out.push(
        { type: "ok", text: "career/ (use `cat <name>` to inspect):" },
        { type: "txt", text: "  ey.log       xwola.log     kore.log" },
        { type: "txt", text: "  psych.log    college.log   school.log" }
      );
    } else if (cmd.startsWith("cat ")) {
      const key = cmd.replace("cat ", "").replace(".log", "").trim();
      if (LOG_FILES[key]) {
        LOG_FILES[key].forEach((l) => out.push({ type: "txt", text: l }));
        setReadLogs((prev) => {
          if (prev.includes(key)) return prev;
          const next = [...prev, key];
          if (next.length === Object.keys(LOG_FILES).length) {
            out.push({
              type: "win",
              text: "🏆 ACHIEVEMENT UNLOCKED: Full Career Archive Explored (6/6)!",
            });
          }
          return next;
        });
      } else {
        out.push({ type: "err", text: `File not found: ${key}. Try: ls career` });
      }
    } else if (cmd === "projects") {
      out.push(
        { type: "ok", text: "Live Projects:" },
        { type: "txt", text: "  • RobertoBeach (End-to-End)  — https://booking.robertobeach.de/home" },
        { type: "txt", text: "  • OmniSync Social Autopilot  — https://omnisyncapp.com" },
        { type: "txt", text: "  • SmartAssist (Kore.ai)      — https://smartassist.kore.ai/smartassist/" },
        { type: "txt", text: "  • Mswipe Pay By Link         — https://www.mswipe.com/online-solutions/pay-by-link" },
        { type: "txt", text: "  • Mswipe Website             — https://www.mswipe.com/" },
        { type: "txt", text: "  • Xwola Website              — https://xwola.tech/" },
        { type: "txt", text: "  • Ashok Leyland              — https://www.ashokleyland.com/" },
        { type: "txt", text: "  • Jetking                    — https://www.jetking.com/" },
        { type: "txt", text: "  • Saffola Site               — https://www.saffola.in/" }
      );
    } else if (cmd === "skills") {
      out.push(
        { type: "ok", text: "Technical Arsenal:" },
        { type: "txt", text: "  Languages : JavaScript, TypeScript, Node.js, Java, Python" },
        { type: "txt", text: "  Frontend  : React, Angular, HTML5, CSS3, Tailwind, SCSS" },
        { type: "txt", text: "  Backend   : Express, Spring Boot, Jest, Microservices, LLD" },
        { type: "txt", text: "  Cloud/DB  : AWS Lambda, Docker, Redis, RabbitMQ, MongoDB, Jenkins, CI/CD" },
        { type: "txt", text: "  Tools     : Linux, Git, GitHub, GitHub Copilot, VS Code, Eclipse" }
      );
    } else if (cmd === "awards") {
      out.push(
        { type: "ok", text: "Leadership & Achievements:" },
        { type: "txt", text: "  • Google Code Jam Qualifier (2018 & 2019)" },
        { type: "txt", text: "  • Rank 552 — HackerRank Performance Optimization Contest" },
        { type: "txt", text: "  • 5-Star Gold Badge (Python) — HackerRank" },
        { type: "txt", text: "  • NPTEL Fundamentals of Database Systems — IIT Kharagpur" },
        { type: "txt", text: "  • 300+ LeetCode problems solved" }
      );
    } else if (cmd === "contact") {
      out.push(
        { type: "ok", text: "Contact Details:" },
        { type: "txt", text: "  Email    : ayushraj709@gmail.com" },
        { type: "txt", text: "  Phone    : +91-8571994750" },
        { type: "txt", text: "  LinkedIn : https://linkedin.com/in/ayushraj709" },
        { type: "txt", text: "  GitHub   : https://github.com/rajayush1996" }
      );
    } else if (cmd === "cv" || cmd === "resume") {
      out.push({ type: "ok", text: "Downloading Ayush_Raj_Resume.pdf..." });
      const a = document.createElement("a");
      a.href = "/files/Ayush_Raj-Resume.pdf";
      a.download = "Ayush_Raj_Resume.pdf";
      a.click();
    } else if (cmd === "contra") {
      onSwitchMode?.("contra");
      return;
    } else if (cmd === "map") {
      onSwitchMode?.("map");
      return;
    } else {
      out.push({
        type: "err",
        text: `Command not recognized: "${cmd}". Type "help" or tap a button below.`,
      });
    }

    setLines((prev) => [...prev, ...out]);
    setInput("");
  };

  return (
    <Motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-10 w-full px-4 md:px-8 pb-12"
    >
      {/* Terminal window */}
      <div className="rounded-2xl overflow-hidden border border-emerald-400/35 bg-[#040b09]/95 shadow-[0_0_50px_-15px_rgba(16,185,129,0.3)] font-mono">
        {/* Title bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-white/10 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500/80" />
            <span className="w-3 h-3 rounded-full bg-yellow-400/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
            <span className="ml-2 text-white/60">ayush@career-terminal:~</span>
          </div>
          <span className="text-emerald-300 font-bold">
            Logs: {readLogs.length}/{Object.keys(LOG_FILES).length}
          </span>
        </div>

        {/* Scrollable output */}
        <div className="h-[calc(100vh-290px)] min-h-[360px] overflow-y-auto p-5 space-y-1.5 text-xs sm:text-sm leading-relaxed">
          {lines.map((line, i) => (
            <div
              key={i}
              className={
                line.type === "cmd"
                  ? "text-cyan-300 font-bold mt-2"
                  : line.type === "ok"
                  ? "text-emerald-400 font-semibold"
                  : line.type === "err"
                  ? "text-rose-400"
                  : line.type === "win"
                  ? "text-yellow-300 font-black mt-2"
                  : line.type === "sys"
                  ? "text-white/55"
                  : "text-emerald-100/85 whitespace-pre-wrap break-words"
              }
            >
              {line.text}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Input prompt */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
          }}
          className="flex items-center gap-2 px-4 py-3 border-t border-white/10 bg-black/50"
        >
          <span className="text-emerald-400 font-bold shrink-0">$</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a command (e.g. cat ey, projects, cv)..."
            aria-label="Terminal command input"
            className="w-full bg-transparent text-white text-sm focus:outline-none placeholder:text-white/30"
          />
          <button
            type="submit"
            className="px-3 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold hover:bg-emerald-500/30 shrink-0"
          >
            Run
          </button>
        </form>
      </div>

      {/* Quick tap chips (super mobile friendly!) */}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {QUICK_CMDS.map((cmd) => {
          const isRead = cmd.startsWith("cat ") && readLogs.includes(cmd.slice(4));
          return (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono font-semibold border transition-colors ${
                isRead
                  ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
                  : "bg-white/[0.06] border-white/15 text-white/75 hover:bg-white/15 hover:text-white"
              }`}
            >
              {isRead ? `✓ ${cmd}` : cmd}
            </button>
          );
        })}
      </div>
    </Motion.div>
  );
};

export default TerminalJourney;
