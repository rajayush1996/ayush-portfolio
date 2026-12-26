import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion as Motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = ["Home", "About", "Projects", "Contact"];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hiddenLandscape, setHiddenLandscape] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  /* Hide navbar on /journey in compact phone landscape (matches MyJourney breakpoint) */
  useEffect(() => {
    let orientTimer = null;
    const check = () => {
      const isJourney = location.pathname === "/journey";
      const isCompactLandscape =
        window.innerWidth > window.innerHeight &&
        window.innerWidth < 1024 &&
        window.innerHeight < 500;
      setHiddenLandscape(isJourney && isCompactLandscape);
    };
    const onOrientationChange = () => {
      clearTimeout(orientTimer);
      orientTimer = setTimeout(check, 150);
    };
    check();
    window.addEventListener("resize", check);
    window.addEventListener("orientationchange", onOrientationChange);
    return () => {
      clearTimeout(orientTimer);
      window.removeEventListener("resize", check);
      window.removeEventListener("orientationchange", onOrientationChange);
    };
  }, [location.pathname]);

  /* Close mobile menu on Escape */
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const scrollToSection = useCallback((sectionId) => {
    if (sectionId === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return true;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      return true;
    }
    return false;
  }, []);

  const handleNavClick = (sectionId) => {
    setMenuOpen(false);
    if (location.pathname !== "/") {
      navigate("/", { replace: false, state: { scrollTo: sectionId } });
    } else {
      scrollToSection(sectionId);
    }
  };

  /* Scroll to section after cross-page navigation (bounded retries, clears state) */
  useEffect(() => {
    const target = location.state?.scrollTo;
    if (!target || location.pathname !== "/") return;

    let rafId = null;
    let attempts = 0;
    const maxAttempts = 60;

    const tryScroll = () => {
      if (scrollToSection(target) || attempts >= maxAttempts) {
        navigate(location.pathname, { replace: true, state: null });
        return;
      }
      attempts += 1;
      rafId = requestAnimationFrame(tryScroll);
    };

    rafId = requestAnimationFrame(tryScroll);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [location.pathname, location.state, navigate, scrollToSection]);

  if (hiddenLandscape) return null;

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed top-0 left-0 w-full z-50 backdrop-blur-md bg-[#0f172a]/70 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        {/* Clickable Logo (span, not h1, to preserve page semantic heading) */}
        <Link
          to="/"
          onClick={() => {
            setMenuOpen(false);
            if (location.pathname === "/") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="text-xl font-black tracking-widest bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-300 bg-clip-text text-transparent z-50 hover:opacity-90 transition-opacity"
        >
          AYUSH
        </Link>

        {/* Hamburger */}
        <div className="md:hidden z-50">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            className="flex flex-col justify-center items-center w-9 h-9 rounded-lg hover:bg-white/10 transition-colors"
          >
            <Motion.span
              className="block w-6 h-0.5 bg-white"
              animate={menuOpen ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.25 }}
            />
            <Motion.span
              className="block w-6 h-0.5 bg-white my-1"
              animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
              transition={{ duration: 0.2 }}
            />
            <Motion.span
              className="block w-6 h-0.5 bg-white"
              animate={menuOpen ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.25 }}
            />
          </button>
        </div>

        {/* Desktop Links */}
        <ul className="hidden md:flex gap-6 text-white text-sm font-medium items-center">
          {NAV_LINKS.map((link) => (
            <li key={link}>
              <button
                type="button"
                onClick={() => handleNavClick(link.toLowerCase())}
                className="relative group transition-all duration-300 hover:text-cyan-300"
              >
                {link}
                <span className="absolute left-0 -bottom-1 w-0 h-0.5 bg-cyan-400 group-hover:w-full transition-all duration-300" />
              </button>
            </li>
          ))}
          <li>
            <Link
              to="/journey"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-pink-500 to-yellow-400 text-slate-950 font-bold hover:scale-105 transition-transform text-sm shadow-lg shadow-pink-500/20"
            >
              <span aria-hidden="true">🚀</span> My Journey
            </Link>
          </li>
        </ul>
      </div>

      {/* Mobile Menu + Backdrop */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <Motion.div
              key="nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <Motion.ul
              id="mobile-nav-menu"
              key="nav-drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden fixed top-0 right-0 w-3/4 max-w-xs h-screen bg-[#0f172a] border-l border-white/10 text-white flex flex-col gap-6 items-start px-8 py-24 text-lg font-medium z-40 shadow-2xl"
            >
              {NAV_LINKS.map((link) => (
                <li key={link} className="w-full">
                  <button
                    type="button"
                    onClick={() => handleNavClick(link.toLowerCase())}
                    className="w-full text-left py-1 hover:text-cyan-300 transition-colors"
                  >
                    {link}
                  </button>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  to="/journey"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-yellow-400 text-slate-950 font-bold text-base shadow-lg"
                >
                  <span aria-hidden="true">🚀</span> My Journey
                </Link>
              </li>
            </Motion.ul>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
