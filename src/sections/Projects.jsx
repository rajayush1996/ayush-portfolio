import React, { useState } from "react";
import { motion as Motion } from "framer-motion";
import Tilt from "react-parallax-tilt";
import ProjectModal from "../components/ProjectModal";

const projects = [
  {
    title: "RobertoBeach",
    role: "End-to-End Architecture",
    description:
      "Architected and built the entire SaaS real-time booking platform from scratch to production, serving 15,000+ monthly users. Implemented real-time conflict handling & async processing using RabbitMQ and Redis — 3x throughput and 90% manual ops automated.",
    tech: ["Node.js", "RabbitMQ", "React", "Redis", "MongoDB", "AWS"],
    color: "from-cyan-500 to-blue-600",
    icon: "🏖️",
    imgSrc: "/images/projects/robertobeach.png",
    link: "https://booking.robertobeach.de/home",
  },
  {
    title: "OmniSync (Social Autopilot)",
    role: "Product Build",
    description:
      "Autonomous multi-channel social media scheduling and AI content generation SaaS. Draft-first autopilot turning prompts or links into platform-native posts across LinkedIn, Instagram, Facebook & X with OAuth 2.0 and encrypted token storage.",
    tech: ["React", "Node.js", "AI Automation", "OAuth 2.0", "SaaS"],
    color: "from-blue-500 to-indigo-600",
    icon: "✨",
    imgSrc: "/images/projects/omnisync.png",
    link: "https://omnisyncapp.com",
  },
  {
    title: "SmartAssist (Kore.ai)",
    role: "Feature Contributor",
    description:
      "Contributed key backend features and enhancements to Kore.ai's AI-native contact center platform (not end-to-end ownership): conversation disposition capture, v2 & complex routing logic, configurable standard response timeout, email channel integration, and revamped agent status system.",
    tech: ["Node.js", "RabbitMQ", "Angular", "Redis", "MongoDB", "AWS"],
    color: "from-purple-500 to-pink-600",
    icon: "🤖",
    imgSrc: "/images/smartAssist.svg",
    link: "https://smartassist.kore.ai/smartassist/",
  },
  {
    title: "Mswipe Pay By Link",
    role: "Payment Feature Build",
    description:
      "Built the Pay by Link API & flow for Mswipe's payment gateway, letting merchants instantly generate and share payment links across SMS, WhatsApp, email, and social apps without a website or coding.",
    tech: ["Node.js", "Angular", "REST APIs", "Payment Gateway", "MongoDB"],
    color: "from-sky-500 to-cyan-600",
    icon: "🔗",
    imgSrc: "/images/projects/mswipe-paybylink.png",
    link: "https://www.mswipe.com/online-solutions/pay-by-link",
  },
  {
    title: "Mswipe Website & Mob2.0",
    role: "Website Design & Dev",
    description:
      "Designed and contributed to Mswipe's main web presence alongside Mobile On Merchant 2.0 (Mob2.0) — user registration with validation, file-upload KYC, and Razorpay eNACH full-KYC API integration.",
    tech: ["Angular", "Node.js", "JavaScript", "HTML5", "SCSS", "MongoDB"],
    color: "from-yellow-500 to-amber-600",
    icon: "💳",
    imgSrc: "/images/projects/mswipe-home.png",
    link: "https://www.mswipe.com/",
  },
  {
    title: "Xwola Company Website",
    role: "Website Contributor",
    description:
      "Helped build the official company website for Xwola Pvt. Limited, showcasing services, industries, and modern interactive web design.",
    tech: ["React", "Frontend", "Responsive UI", "Performance"],
    color: "from-fuchsia-500 to-pink-600",
    icon: "🚀",
    imgSrc: "/images/projects/xwola.png",
    link: "https://xwola.tech/",
  },
  {
    title: "Ashok Leyland",
    role: "Web Contributor",
    description:
      "Contributed to the Ashok Leyland corporate web platform — delivering responsive product & enterprise pages with clean UI and reliable performance.",
    tech: ["JavaScript", "Web Development", "Responsive UI"],
    color: "from-emerald-500 to-teal-600",
    icon: "🚛",
    imgSrc: "/images/projects/ashokleyland.png",
    link: "https://www.ashokleyland.com/",
  },
  {
    title: "Saffola Site",
    role: "Web Developer",
    description:
      "Designed and developed the responsive Saffola web platform in collaboration with cross-functional teams to align with brand guidelines, focusing on performance and loading speed.",
    tech: ["React", "MongoDB", "Node.js", "Express"],
    color: "from-green-500 to-lime-600",
    icon: "🛒",
    imgSrc: "/images/saffola.webp",
    link: "https://www.saffola.in/",
  },
  {
    title: "Jetking",
    role: "Web Contributor",
    description:
      "Contributed to Jetking's official web platform — helping build responsive pages for IT training programs, centres, placements, and student enquiry flows.",
    tech: ["JavaScript", "Web Development", "Responsive UI"],
    color: "from-red-500 to-rose-600",
    icon: "🎓",
    imgSrc: "/images/projects/jetking.png",
    link: "https://www.jetking.com/",
  },
];

const Projects = () => {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <section id="projects" className="py-28 px-6 bg-[#0f172a] text-white overflow-hidden">
      <Motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-purple-400 via-cyan-400 to-yellow-400 bg-clip-text text-transparent"
      >
        Projects
      </Motion.h2>
      <Motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.15 }}
        className="text-center text-white/50 mb-14 max-w-xl mx-auto"
      >
        Products architected end-to-end, features shipped at scale, and live websites I helped build
      </Motion.p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7 max-w-6xl mx-auto">
        {projects.map((project, index) => (
          <Tilt
            key={project.title}
            tiltMaxAngleX={6}
            tiltMaxAngleY={6}
            scale={1.015}
            transitionSpeed={800}
            className="h-full"
          >
            <Motion.div
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (index % 3) * 0.08, duration: 0.5 }}
              onClick={() => setSelectedProject(project)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedProject(project);
                }
              }}
              className="h-full bg-white/5 backdrop-blur rounded-2xl overflow-hidden shadow-md border border-white/10 hover:border-cyan-400/35 hover:shadow-xl transition-all duration-300 group flex flex-col cursor-pointer"
            >
              {/* Preview screenshot */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-900/80 border-b border-white/5">
                <img
                  src={project.imgSrc}
                  alt={`${project.title} preview`}
                  loading="lazy"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/80 via-transparent to-transparent pointer-events-none" />
                <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-yellow-300 border border-white/15">
                  {project.role}
                </span>
              </div>

              {/* Card body */}
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span
                    className={`w-8 h-8 shrink-0 rounded-lg bg-gradient-to-br ${project.color} flex items-center justify-center text-base shadow`}
                  >
                    {project.icon}
                  </span>
                  <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                    {project.title}
                  </h3>
                </div>

                <p className="text-sm text-white/65 mb-4 leading-relaxed line-clamp-3 flex-1">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-1.5 text-[11px] mb-4">
                  {project.tech.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="bg-white/10 text-white/75 px-2 py-0.5 rounded-full border border-white/5"
                    >
                      {t}
                    </span>
                  ))}
                  {project.tech.length > 4 && (
                    <span className="bg-white/5 text-white/45 px-2 py-0.5 rounded-full">
                      +{project.tech.length - 4}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs font-semibold">
                  <span className="text-white/50 group-hover:text-white transition-colors">
                    View details
                  </span>
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-cyan-300 hover:text-cyan-200 hover:underline inline-flex items-center gap-1"
                    >
                      Live Site ↗
                    </a>
                  )}
                </div>
              </div>
            </Motion.div>
          </Tilt>
        ))}
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
};

export default Projects;
