import React, { useState, useRef, useEffect } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import MagneticButton from "../components/MagneticButton";

const CONTACT_EMAIL = "ayushraj709@gmail.com";
const CONTACT_PHONE = "+91-8571994750";
const FORMSPREE_ENDPOINT = import.meta.env.VITE_FORMSPREE_URL || "";

const Contact = () => {
  const [status, setStatus] = useState("idle"); /* idle | sending | sent | mailto | error */
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const nameInputRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const resetLater = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStatus("idle"), 5000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (FORMSPREE_ENDPOINT) {
      setStatus("sending");
      try {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error("Request failed");
        setStatus("sent");
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
        setFormData({ name: "", email: "", message: "" });
        resetLater();
      } catch {
        setStatus("error");
        resetLater();
      }
      return;
    }

    /* Honest fallback when no form backend is configured: open prefilled mailto */
    const subject = encodeURIComponent(`Portfolio Inquiry from ${formData.name}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setStatus("mailto");
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    resetLater();
  };

  return (
    <section id="contact" className="py-24 px-6 bg-black text-white overflow-hidden">
      <div className="w-full flex flex-col items-center gap-4 mb-10 text-center">
        <MagneticButton
          onClick={() => nameInputRef.current?.focus()}
          className="px-6 py-3 bg-pink-500 rounded-full text-white font-semibold shadow-md hover:shadow-pink-400/50"
        >
          Let&apos;s Connect
        </MagneticButton>
        <div className="flex flex-wrap items-center justify-center gap-3 text-white/60 text-sm">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-cyan-400 hover:underline font-medium"
          >
            {CONTACT_EMAIL}
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white/80 transition-colors"
          >
            {copied ? "Copied ✓" : "Copy"}
          </button>
          <span className="text-white/25 hidden sm:inline">|</span>
          <a href="tel:+918571994750" className="hover:text-white transition-colors">
            {CONTACT_PHONE}
          </a>
          <span className="text-white/25 hidden sm:inline">|</span>
          <a
            href="/files/Ayush_Raj-Resume.pdf"
            download="Ayush_Raj_Resume.pdf"
            className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-yellow-300 font-medium transition-colors"
          >
            📄 Download CV (PDF)
          </a>
        </div>
      </div>

      <Motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="max-w-2xl mx-auto bg-white/5 backdrop-blur-md p-8 rounded-2xl shadow-xl space-y-6 border border-white/10"
      >
        {[
          { name: "name", id: "contact-name", type: "text", label: "Name" },
          { name: "email", id: "contact-email", type: "email", label: "Email" },
        ].map((field, idx) => (
          <div key={field.name} className="relative">
            <input
              ref={idx === 0 ? nameInputRef : undefined}
              id={field.id}
              type={field.type}
              name={field.name}
              value={formData[field.name]}
              required
              placeholder=" "
              onChange={handleChange}
              className="peer w-full px-4 pt-5 pb-2 rounded-xl bg-black/60 border border-white/10 text-white focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all duration-300"
            />
            <label
              htmlFor={field.id}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45 text-sm pointer-events-none transition-all duration-300 peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-cyan-400 peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-xs"
            >
              {field.label}
            </label>
          </div>
        ))}

        <div className="relative">
          <textarea
            id="contact-message"
            name="message"
            value={formData.message}
            required
            rows={4}
            placeholder=" "
            onChange={handleChange}
            className="peer w-full px-4 pt-6 pb-2 rounded-xl bg-black/60 border border-white/10 text-white focus:outline-none focus:border-yellow-400 focus:shadow-[0_0_15px_rgba(234,179,8,0.12)] transition-all duration-300 resize-none"
          />
          <label
            htmlFor="contact-message"
            className="absolute left-4 top-4 text-white/45 text-sm pointer-events-none transition-all duration-300 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-yellow-400 peer-[:not(:placeholder-shown)]:top-1.5 peer-[:not(:placeholder-shown)]:text-xs"
          >
            Message
          </label>
        </div>

        <Motion.button
          type="submit"
          disabled={status === "sending"}
          whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(168,85,247,0.35)" }}
          whileTap={{ scale: 0.98 }}
          className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:from-pink-500 hover:to-yellow-400 transition-all duration-300 shadow-lg relative overflow-hidden disabled:opacity-60"
        >
          <AnimatePresence mode="wait">
            {status === "sending" ? (
              <Motion.span key="sending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Sending...
              </Motion.span>
            ) : status === "sent" ? (
              <Motion.span key="sent" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
                🎉 Message Sent!
              </Motion.span>
            ) : status === "mailto" ? (
              <Motion.span key="mailto" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
                ✉️ Email Draft Opened!
              </Motion.span>
            ) : status === "error" ? (
              <Motion.span key="error" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
                Something went wrong — please email directly
              </Motion.span>
            ) : (
              <Motion.span key="send" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
                {FORMSPREE_ENDPOINT ? "Send Message" : "Send via Email"}
              </Motion.span>
            )}
          </AnimatePresence>
        </Motion.button>
      </Motion.form>
    </section>
  );
};

export default Contact;
