import React, { useRef } from "react";
import { motion as Motion } from "framer-motion";

const galleryItems = [
  {
    title: "RobertoBeach",
    desc: "End-to-end architecture — 15K+ monthly users, 3x throughput.",
    img: "/images/projects/robertobeach.png",
    link: "https://booking.robertobeach.de/home",
    gradient: "from-cyan-600/20 to-teal-600/20",
  },
  {
    title: "OmniSync",
    desc: "Social Autopilot SaaS — AI-generated multi-channel scheduling.",
    img: "/images/projects/omnisync.png",
    link: "https://omnisyncapp.com",
    gradient: "from-blue-600/20 to-indigo-600/20",
  },
  {
    title: "SmartAssist",
    desc: "Contributed routing, dispositions & email channel at Kore.ai.",
    img: "/images/smartAssist.svg",
    link: "https://smartassist.kore.ai/smartassist/",
    gradient: "from-purple-600/20 to-blue-600/20",
  },
  {
    title: "Mswipe Pay By Link",
    desc: "Instant link-based payment collection solution for merchants.",
    img: "/images/projects/mswipe-paybylink.png",
    link: "https://www.mswipe.com/online-solutions/pay-by-link",
    gradient: "from-sky-600/20 to-cyan-600/20",
  },
  {
    title: "Mswipe Website",
    desc: "Designed Mswipe web presence alongside Mob2.0 KYC flows.",
    img: "/images/projects/mswipe-home.png",
    link: "https://www.mswipe.com/",
    gradient: "from-amber-600/20 to-orange-600/20",
  },
  {
    title: "Xwola",
    desc: "Helped build the official company website for Xwola.",
    img: "/images/projects/xwola.png",
    link: "https://xwola.tech/",
    gradient: "from-fuchsia-600/20 to-pink-600/20",
  },
  {
    title: "Ashok Leyland",
    desc: "Contributed to the Ashok Leyland corporate web platform.",
    img: "/images/projects/ashokleyland.png",
    link: "https://www.ashokleyland.com/",
    gradient: "from-emerald-600/20 to-teal-600/20",
  },
  {
    title: "Saffola Site",
    desc: "Responsive web platform optimized for performance & speed.",
    img: "/images/saffola.webp",
    link: "https://www.saffola.in/",
    gradient: "from-green-600/20 to-lime-600/20",
  },
  {
    title: "Jetking",
    desc: "Contributed to Jetking's web platform for courses & enquiries.",
    img: "/images/projects/jetking.png",
    link: "https://www.jetking.com/",
    gradient: "from-red-600/20 to-rose-600/20",
  },
];

const ProjectGallery = () => {
  const scrollerRef = useRef(null);

  const scrollByCard = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 344, behavior: "smooth" });
  };

  return (
    <section className="py-24 px-6 bg-[#0f172a] text-white relative overflow-hidden">
      <Motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent"
      >
        Live Showcase
      </Motion.h2>
      <div className="flex items-center justify-center gap-4 mb-10">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          aria-label="Scroll showcase left"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-colors"
        >
          ←
        </button>
        <span className="text-white/45 text-sm">Swipe or click any card to visit live</span>
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          aria-label="Scroll showcase right"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center transition-colors"
        >
          →
        </button>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-6 px-2 md:px-6 max-w-6xl mx-auto overflow-x-auto snap-x snap-mandatory pb-4 no-scrollbar"
      >
        {galleryItems.map((project, index) => (
          <Motion.a
            key={project.title}
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: Math.min(index * 0.06, 0.3) }}
            whileHover={{ y: -6 }}
            className={`snap-start shrink-0 w-[300px] sm:w-[320px] bg-gradient-to-br ${project.gradient} backdrop-blur-md p-5 rounded-2xl shadow-xl border border-white/10 hover:border-cyan-400/40 transition-all duration-300 group flex flex-col`}
          >
            <div className="relative overflow-hidden rounded-xl mb-4 bg-black/25">
              <img
                src={project.img}
                alt={`${project.title} screenshot`}
                loading="lazy"
                className="w-full h-44 object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />
            </div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                {project.title}
              </h3>
              <span className="text-cyan-300 text-sm shrink-0">↗</span>
            </div>
            <p className="text-sm text-white/65 leading-relaxed">{project.desc}</p>
          </Motion.a>
        ))}
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </section>
  );
};

export default ProjectGallery;
