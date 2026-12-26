import { useEffect, useRef } from "react";
import Glide from "@glidejs/glide";
import "@glidejs/glide/dist/css/glide.core.min.css";

const testimonials = [
  {
    quote:
      "Ayush is one of the rare programmers I have ever seen, you can bet on him whenever you have a difficult problem statement to be solved in a tight timeline.",
    name: "Subhanshu Jha",
    title: "Tech Lead, Psych x86",
  },
  {
    quote: "Creative, passionate, and always on time. A joy to work with!",
    name: "Neha Verma",
    title: "Product Designer, Xwola",
  },
  {
    quote: "His attention to detail and motion UI is unmatched.",
    name: "Vineeta V.",
    title: "Recruiter, IBM GOC",
  },
];

const TestimonialSlider = () => {
  const glideRef = useRef(null);

  useEffect(() => {
    if (!glideRef.current) return;
    const slider = new Glide(glideRef.current, {
      type: "carousel",
      autoplay: 4500,
      hoverpause: true,
      perView: 1,
      animationDuration: 800,
      gap: 30,
    });

    slider.mount();
    return () => slider.destroy();
  }, []);

  return (
    <section
      className="py-24 px-6 bg-[#1e293b] text-white overflow-hidden"
      id="testimonials"
    >
      <h2 className="text-4xl font-bold text-center mb-12 bg-gradient-to-r from-yellow-400 to-cyan-400 text-transparent bg-clip-text">
        🧠 Words from Collaborators
      </h2>

      <div ref={glideRef} className="glide w-full max-w-3xl mx-auto">
        <div className="glide__track" data-glide-el="track">
          <ul className="glide__slides">
            {testimonials.map((t) => (
              <li key={t.name} className="glide__slide flex justify-center">
                <div className="bg-[#0f172a] p-8 rounded-3xl shadow-xl border border-white/10 text-center w-full max-w-lg">
                  <p className="text-white/90 italic mb-6 text-lg leading-relaxed">
                    “{t.quote}”
                  </p>
                  <p className="font-bold text-white">{t.name}</p>
                  <p className="text-sm text-white/50">{t.title}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Arrows */}
        <div className="flex justify-center gap-4 mt-6" data-glide-el="controls">
          <button
            type="button"
            data-glide-dir="<"
            aria-label="Previous testimonial"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white text-xl transition-colors"
          >
            ←
          </button>
          <button
            type="button"
            data-glide-dir=">"
            aria-label="Next testimonial"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white text-xl transition-colors"
          >
            →
          </button>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2.5 mt-4" data-glide-el="controls[nav]">
          {testimonials.map((t, index) => (
            <button
              key={t.name}
              type="button"
              aria-label={`Go to testimonial ${index + 1}`}
              className="w-3 h-3 rounded-full bg-white/30 hover:bg-white transition-colors"
              data-glide-dir={`=${index}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialSlider;
