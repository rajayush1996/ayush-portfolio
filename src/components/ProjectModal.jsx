import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion as Motion, AnimatePresence } from "framer-motion";

const ModalContent = ({ project, onClose }) => {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  return (
    <Motion.div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <Motion.div
        className="bg-[#1e293b] border border-white/10 rounded-2xl p-6 text-white max-w-xl w-full shadow-2xl relative max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 24, opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.25 }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white/70 hover:text-white text-lg flex items-center justify-center transition-colors"
        >
          ✕
        </button>

        {project.imgSrc ? (
          <img
            src={project.imgSrc}
            alt={project.title}
            className="w-full h-52 sm:h-60 object-cover object-top rounded-xl mb-5 bg-black/30 border border-white/10"
          />
        ) : (
          project.icon && (
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${
                project.color || "from-cyan-500 to-blue-600"
              } flex items-center justify-center text-3xl shadow-lg mb-4`}
            >
              {project.icon}
            </div>
          )
        )}

        <div className="flex flex-wrap items-center gap-2 mb-2">
          <h3 id="project-modal-title" className="text-2xl font-bold pr-2">
            {project.title}
          </h3>
          {project.role && (
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-yellow-400/15 text-yellow-300 border border-yellow-400/25">
              {project.role}
            </span>
          )}
        </div>

        <p className="text-white/75 mt-2 leading-relaxed">{project.description}</p>

        {project.tech?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-5">
            {project.tech.map((t) => (
              <span
                key={t}
                className="bg-cyan-500/15 border border-cyan-400/25 text-cyan-300 px-2.5 py-1 rounded-full text-xs font-medium"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {project.link && (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-semibold text-sm hover:scale-105 transition-transform"
          >
            Visit Live Site ↗
          </a>
        )}
      </Motion.div>
    </Motion.div>
  );
};

const ProjectModal = ({ project, onClose }) => {
  return createPortal(
    <AnimatePresence>
      {project && <ModalContent project={project} onClose={onClose} />}
    </AnimatePresence>,
    document.body
  );
};

export default ProjectModal;
