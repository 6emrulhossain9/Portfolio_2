# 💻 PLAINTEXT — 3D Interactive Portfolio

> An immersive 3D portfolio experience for **Md. Emrul Hossain**, featuring an interactive Three.js laptop with a live command terminal, orbiting project artifacts, GSAP camera choreography, and a plain-view accessibility mode.

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?style=flat-square&logo=threedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3.15-88CE02?style=flat-square&logo=greensock&logoColor=black)

---

## Preview

<p align="center">
  <img src="docs/preview.png" alt="PLAINTEXT 3D portfolio showing interactive laptop terminal" width="100%" />
</p>

---

## Features

- **Interactive 3D Laptop & Exploded View** — Custom Three.js laptop (`Laptop.tsx`, `Lid.tsx`, `Keyboard.tsx`, `Internals.tsx`) rendered with postprocessing effects; click *"Take it apart"* to inspect its internal hardware layers.
- **Live Canvas Terminal** — Type commands such as `help`, `whoami`, `projects`, and `xor` directly onto the 3D laptop display (`components/scene/terminal/`).
- **Orbiting 3D Project Objects** — Dedicated procedural 3D models representing featured work (`Aster`, `Ballot`, `Book`, `Globe`, `Lock`, `TicketPrinter`, `VectorField`).
- **Interactive XOR Lab & Certificates Fan** — Hands-on cryptography visualization (`XorLab.tsx`) and animated certificate showcase (`CertificateFan.tsx`).
- **Plain View Mode & Dynamic PDF Résumé** — Instant accessible non-WebGL toggle (`PlainView.tsx`) plus a generated résumé endpoint (`app/resume.pdf/route.ts`).
- **Smooth Scroll & Sound Toggle** — Lenis smooth scrolling, GSAP ScrollTrigger camera rigging, Zustand state management, and optional tactile sound feedback.

## Project Structure

```text
.
├── app/
│   ├── resume.pdf/     # Dynamic PDF résumé route
│   ├── layout.tsx      # Archivo & JetBrains Mono fonts, metadata
│   ├── opengraph-image.tsx
│   └── page.tsx
├── components/
│   ├── scene/          # 3D Studio, Laptop, Orbit objects, Terminal texture, Stones, Cards
│   └── ui/             # Nav, Sections, XorLab, ProjectPanel, PlainView, Cursor, Contact
├── docs/
│   └── preview.png     # Portfolio screenshot
└── lib/                # Content, rooms, quality presets, WebGL helpers, XOR engine & tests
```

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

## Author

**Md. Emrul Hossain** — [@6emrulhossain9](https://github.com/6emrulhossain9)
