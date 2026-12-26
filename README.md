# Ayush Raj — Portfolio & My Journey

Personal portfolio website for **Ayush Raj** (Senior Full Stack Engineer & Senior Technical Lead @ Ernst & Young), built with React 19, Vite, Tailwind CSS, Framer Motion, and Three.js.

Includes **My Journey** (`/journey`), an interactive rocket-themed career timeline game with Web Audio SFX, optional voice countdown, keyboard shortcuts, and responsive desktop/mobile layouts, plus a downloadable 1-page PDF CV at `/files/Ayush_Raj-Resume.pdf`.

## Scripts

```bash
npm install
npm run dev      # Start local dev server
npm run lint     # Run ESLint
npm run build    # Production build
npm run preview  # Preview production build
```

## Contact Form (Optional Backend)

By default, the contact form opens a prefilled email draft to `ayushraj709@gmail.com` and provides a one-click copy button alongside direct phone and PDF CV download links. To submit messages in the background via Formspree, set:

```bash
VITE_FORMSPREE_URL=https://formspree.io/f/your-form-id
```

## Routes

- `/` — Portfolio home (Hero, About, Dev Toolkit, 3D Showcase, Projects, Featured Work, Awards, Testimonials, Contact)
- `/journey` — Interactive **My Journey** career game (`/devquest` redirects here)
