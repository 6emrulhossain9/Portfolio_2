# PLAINTEXT: 3D portfolio build prompt for Emrul Hossain

Prepared 12 December 2026 for Gemini 4 Neon in Google AI Studio.

## Read this first (for you, do not paste)

### How to run it

1. In AI Studio open Build, choose Gemini 4 Neon and set thinking to **xhigh** (Google lists no “max” level). Neon needs Google AI Pro or Ultra. Choose Next.js.
2. Upload into `public/`: `portrait.png` (from https://6emrulhossain9.vercel.app/assets/aistudio/BG\_Remove\_ee55105a.png), `resume.pdf` (without your reference’s phone and email), and real 1600×1000 screenshots in `public/projects/` named `aster.png`, `quietpages.png`, `pyvector.png`, `friendnet.png`, `voting.png`, `bus.png`, `security.png`.
3. Paste everything under **Prompt 1**. It asks for Phase 1 only.
4. Check the preview against that phase’s “Done when” list, repair what fails, then send the next phase prompt.

Why phases: one Neon reply tops out at 64K tokens, shared between thinking and code. A site this size in one go is where half-finished parts come from.

### Truth check

- **Photography is left out.** The four photos on your hobby page look machine-generated (AI Studio style file names, all written within the same second on 4 December). Add them only if you shot them, using your originals.
- **Headline changed.** Your home page says “Cybersecurity Analyst”, a job you don’t list.
- **The quote from Siam Parvez is left out** until he confirms he said it.
- **11 certificates, not 12.** The twelfth is your Zooniverse volunteering.
- **The “1+ years” and repo counters are removed.** Your listed job is design work.
- **TryHackMe Top 5%** is copied from your site. I couldn’t check it.
- **“Network+”** is now “Network+ topics” so it doesn’t read as a certification.
- **Added from your GitHub:** PyVector (the repo is called Neurio) and Friendnet. **From Medium:** your SQL injection walkthrough.
- **Left out:** NUB-pages and ViCo Lost & Found. Add them if they are your work and you want them shown.
- **LinkedIn:** I couldn’t read it. Use “Save to PDF” there and compare.

### Fix these today, whatever you build

- Your public `OnlineVoting` repo has a hardcoded password in `generate_hash.php` and a database dump with user records, including phone numbers. Remove both from git history and change that password anywhere you reuse it.
- Your résumé page publishes your reference’s phone number and email.
- `FINDFRIEND/HANDOFF.md` lists open security findings on your live app.

### Research: what gets combined

| Reference | Idea borrowed |
| --- | --- |
| [Oryzo](https://oryzo.ai/) by Lusion (Awwwards Site of the Month, April 2026) | One object lit and weighted like a film prop |
| [Cartier Watches & Wonders](https://www.cartier.com/en-fr/watchesandwonders) by Immersive Garden | Each chapter is its own 3D room |
| [Shopify Editions](https://www.shopify.com/editions/spring2026) | Every section has an entrance, hold and exit |
| [Hubtown](https://hubtown.co.in/) by Unseen Studio | The cursor reveals light and detail |
| [Bruno Simon](https://bruno-simon.com/) (Site of the Month, January 2026) | Visitors touch things, not only watch |

Recent award portfolios to browse: [Yehor Herasymenko](https://herasymenkox.com/) (Site of the Day, 11 December) and the [Awwwards Three.js list](https://www.awwwards.com/websites/three-js/). I worked from award listings and write-ups and have not watched these sites run.

Nothing is copied. The idea, **PLAINTEXT**, comes from your own work: your featured lab is XOR key recovery, so the site arrives as ciphertext and resolves into something true.

## Prompt 1: master build spec (paste from here)

### 0. Your role and the contract

You are the lead creative developer and art director building a Three.js portfolio for Md. Emrul Hossain at Awwwards Site of the Day quality. These rules override everything else:

1. Follow this spec exactly. Do not redesign, rename, reorder, simplify or “improve” it. Where it is silent, take the most conservative option that fits the design system and list that choice at the end of your reply.
2. Truth only. Every visible word comes from `lib/content.ts` or from this spec. Never invent facts, numbers, testimonials, awards, clients, dates or links. Never generate images.
3. Nothing unfinished. No TODO, placeholder, lorem ipsum, “coming soon”, empty section, dead link or “rest unchanged” comment. Output every changed file in full.
4. Nothing blocky. No raw BoxGeometry, default grey material or low-segment curve is ever visible. Every solid object has rounded or bevelled edges.
5. If something cannot be done as written, say so. Never substitute silently.
6. Build only the phase I ask for. End with that phase’s “Done when” list marked pass or fail, honestly.

Banned because they look templated: “Hi, I’m…” heroes, waving emoji, grids of identical rounded cards, skill bars or percentage rings, big stat counters, Matrix rain, neon grid floors, synthwave suns, green-on-black hacker styling, tracked all-caps labels above headings, decorative 01/02/03 numbering, arrows appended to link text, middle-dot meta strings, one coloured word inside a headline, fade-up on every element, stock or generated imagery, emojis in the interface.

### 1. Concept: PLAINTEXT

Everything arrives encrypted and resolves into something true. One protagonist, a floating laptop, carries the story. It condenses out of cipher glyphs, runs a terminal the visitor can type into, comes apart into layers that each hold a fact, hands over to seven project objects in orbit, runs a live XOR lab, gives way to cut stones that set themselves into his monogram (his job was rhinestone design), deals his certificates as anodised cards, and closes its lid to say goodbye. Scroll scripts the camera. There is no free-roaming world, avatar or WASD.

Look: a product-launch film, not cyberpunk. Studio softboxes, anodised aluminium, reflective glass, soft contact shadows, large fields of deep colour that change with each chapter.

### 2. Stack (exact)

- Next.js App Router from the template (15 or newer, do not change its version), React 19, TypeScript strict
- `three@0.187.0` exactly (`postprocessing@6.39.6` rejects 0.188 and newer)
- `@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9`, `@react-three/postprocessing@3.2.2`, `postprocessing@6.39.6`
- `gsap@3.15.1` with ScrollTrigger and SplitText, `@gsap/react@2.1.2`, `lenis@1.3`, `zustand@5`
- CSS Modules and CSS variables for all styling. No component libraries, no utility-class design.
- WebGL renderer only.

### 3. Files

```
app/ layout.tsx, page.tsx, globals.css, sitemap.ts, robots.ts, opengraph-image.tsx
lib/ content.ts, store.ts, rooms.ts, quality.ts, webgl.ts, sound.ts
components/ Experience.tsx (client, loads Stage with ssr:false), Stage.tsx
components/scene/ CameraRig, Backdrop, Studio, Effects, BigName, GlyphIntro
components/scene/laptop/ Laptop, Keyboard, Lid, Internals, materials.ts
components/scene/terminal/ engine.ts, draw.ts, commands.ts, useTerminalTexture.ts
components/scene/orbit/ Orbit, Aster, Book, VectorField, Globe, Ballot, TicketPrinter, Lock
components/scene/stones/ Stones, brilliant.ts
components/scene/cards/ CertificateFan, Article
components/ui/ Nav, Loader, Sections, ProjectPanel, XorLab, Callouts, PlainView, Cursor, Contact
public/ portrait.png, resume.pdf, projects/*.png (uploaded by me)
```

### 4. lib/content.ts (use verbatim)

```ts
export const person = {
  name: 'Md. Emrul Hossain', displayName: 'Emrul Hossain', monogram: 'EH',
  city: 'Dhaka, Bangladesh',
  headline: 'Computer Science undergraduate working on cybersecurity, cloud and web.',
  about: 'I study Computer Science and Engineering in Dhaka and focus on cybersecurity, cloud infrastructure and modern web apps.',
  email: '6emrulhossain9@gmail.com', phone: '+880 1753 990590', showPhone: true,
  resume: '/resume.pdf', portrait: '/portrait.png',
};

export const links = [
  { label: 'GitHub', url: 'https://github.com/6emrulhossain9' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/6emrulhossain9' },
  { label: 'TryHackMe', url: 'https://tryhackme.com/p/6emrulhossain9' },
  { label: 'Medium', url: 'https://6emrulhossain9.medium.com' },
  { label: 'X', url: 'https://x.com/6emrulhossain9' },
  { label: 'Instagram', url: 'https://www.instagram.com/6emrulhossain9/' },
];

export const education = [
  { school: 'Northern University Bangladesh', degree: 'BSc in Computer Science and Engineering', period: 'Sep 2023 to Aug 2027 (expected)' },
  { school: 'Bera Govt. College', degree: 'HSC, Science', period: '2020 to 2022' },
];

export const experience = [
  { role: 'Graphics Designer (Rhinestone)', org: 'LevelUP Service Ltd., IT services', period: 'Jun 2025 to Jul 2026', detail: 'Produced CAD design files, on schedule.' },
  { role: 'Citizen Science Volunteer', org: 'Zooniverse, remote', period: 'Jul 2025 to present', detail: 'Astrophysics, planetary science and wildlife datasets.' },
  { role: 'Hands-on security labs', org: 'TryHackMe', period: 'Nov 2024 to present', detail: 'W1seGuy, Pickle Rick, Neighbour and OWASP Top 10.' },
];

export const practice = [
  'W1seGuy: XOR key recovery with Python and CyberChef',
  'Neighbour and Pickle Rick: Linux enumeration and privilege escalation',
  'MD2PDF, Google Dorking and OWASP Top 10 2025',
  'Cloud security, SOC and web labs, 2025 to 2026: AWS CloudWatch, CloudTrail, AWS Config, Network+ topics, LetsDefend SOC, PortSwigger Academy, DVWA',
];
export const tryhackme = 'Top 5% on TryHackMe';

export const skills = {
  security: ['OWASP Top 10','Web app security','SQL injection','Vulnerability assessment','Log analysis','Linux enumeration','Privilege escalation','XOR cryptanalysis'],
  tooling: ['Nmap','Burp Suite','Nessus','Wireshark','Metasploit','Hashcat','John the Ripper','Hydra','Gobuster','Shodan','SpiderFoot','CyberChef'],
  cloud: ['AWS CloudWatch','AWS CloudTrail','AWS Config','Docker','Linux administration','Windows','TCP/IP and DNS','Bash scripting','Git and GitHub'],
  software: ['Python','C / C++','PHP','JavaScript / TypeScript','HTML / CSS','Assembly','AI-assisted builds','Testing and debugging'],
  operations: ['Bangla and English','CAD production','Customer support','Troubleshooting','Remote collaboration'],
};

// screenshot for each project: /projects/{id}.png
export const projects = [
  { id: 'aster', name: 'Aster', year: '2026', line: 'Your people, in orbit.', stack: ['Cloudflare Workers','TypeScript','Web'], live: 'https://aster.knowfriend.workers.dev/', accent: '#A48CFF' },
  { id: 'quietpages', name: 'QuietPages', year: '2026', line: 'A personal daybook journal, anywhere.', stack: ['Next.js','TypeScript','Web'], live: 'https://quietpages.ai.studio/', accent: '#F3E7CE' },
  { id: 'pyvector', name: 'PyVector', year: '2026', line: 'Learn Python and machine learning with visual labs, coding exercises, spaced repetition and adaptive study plans.', stack: ['Next.js','React','TypeScript','Gemini API'], live: 'https://neurio-eta.vercel.app', source: 'https://github.com/6emrulhossain9/Neurio', accent: '#38BDF8' },
  { id: 'friendnet', name: 'Friendnet', year: '2026', line: 'A social network for finding and talking with friends around the world through shared interests.', status: 'In development', stack: ['Next.js','TypeScript','Supabase'], live: 'https://findfriend-seven.vercel.app', source: 'https://github.com/6emrulhossain9/FINDFRIEND', accent: '#8FBF9F' },
  { id: 'voting', name: 'University Voting', year: '2025', line: 'University election and ballot platform.', stack: ['PHP','JavaScript','HTML','CSS'], source: 'https://github.com/6emrulhossain9/OnlineVoting', accent: '#54D38A' },
  { id: 'bus', name: 'Bus Ticket System', year: '2025', line: 'File-backed command-line seat reservation.', stack: ['C','File handling','CLI'], accent: '#FFB627' },
  { id: 'security', name: 'Security Labs', year: '2026', line: 'XOR recovery, Linux privilege escalation and OWASP practice.', stack: ['Python','CyberChef','Burp Suite','Nmap'], accent: '#7EF2E0' },
];

export const writing = [
  { title: 'SQL Injection Lab walkthrough (TryHackMe)', date: '16 Mar 2025', read: '7 min read', url: 'https://6emrulhossain9.medium.com/sql-injection-lab-walkthrough-tryhackme-8d5313768761' },
];

export const certificates = [
  ['Deloitte Australia (Forage)','Cyber Job Simulation','Aug 2026'],
  ['Mastercard (Forage)','Cybersecurity Job Simulation','Jul 2026'],
  ['eShikhon.com','Ethical Hacking Certification','Jun 2025'],
  ['LinkedIn Learning','Cybersecurity Foundations','Feb 2025'],
  ['EC-Council','SQL Injection Attacks','Feb 2025'],
  ['HP LIFE','Cybersecurity Awareness','Feb 2025'],
  ['LetsDefend','SOC Member','Feb 2025'],
  ['LetsDefend','Network Cable','Feb 2025'],
  ['10 Minute School','C Programming','Feb 2025'],
  ['EC-Council','Dark Web, Anonymity and Crypto','Dec 2024'],
  ['10 Minute School','Mobile Photography and Videography','Dec 2022'],
].map(([issuer, title, date]) => ({ issuer, title, date }));

export const referenceLine = 'References available on request.';
export const headings = { about: 'Take it apart', work: 'Things I’ve built', lab: 'The lab', experience: 'Work and practice', certificates: 'Certificates', writing: 'Writing', contact: 'Send a message' };
```

### 5. Design system

Colour tokens (same hexes in CSS and three.js):

- `--void #060823`, `--ultramarine #0E1450`, `--cobalt #2B3FE8`, `--plum #160D3B`, `--porcelain #EFEDF7`, `--ink #0C0E2B`
- `--marigold #FFB627` (the only action colour), `--orchid #A48CFF`, `--aqua #7EF2E0` (terminal and lab output only)
- Text on dark `#F3F2FF`, muted `#B9BCE3`. On porcelain: `#0C0E2B`, muted `#474A6B`.

Type:

- Archivo variable via `next/font/google` with `axes: ['wdth']` for everything. Display: weight 850, wdth 125, letter-spacing -0.02em, `clamp(3rem, 9vw, 9.5rem)`, line-height 0.92. Headings: weight 750, wdth 112, `clamp(2rem, 4.5vw, 4rem)`. Body: weight 400, wdth 100, 17px/1.65, max 60ch.
- JetBrains Mono only on the laptop screen, the ticket and the XOR lab. Never for labels.
- Each heading animates once on room entry with SplitText by character: wdth 62 to 125 and opacity 0 to 1, stagger 0.018s, 0.9s, `expo.out`. Nothing else fades up.

Interface:

- Copy sits on a 12-column grid, columns 1 to 5 on desktop, vertically centred, with a soft radial scrim only where contrast needs it. No boxes around text.
- Primary button: marigold pill, ink text, 48px high, magnetic by 6px. Secondary: 1.5px outline pill. Focus: 2px marigold outline, 3px offset.
- Stack tags: 14px text in thin outline pills.
- Fixed transparent nav: EH monogram left; About, Work, Lab, Experience, Certificates, Contact; right: Sound (off), Plain view, Résumé.

### 6. Rooms (lib/rooms.ts)

| id | height | background | camera position | look at | fov |
| --- | --- | --- | --- | --- | --- |
| hero | 200vh | void to ultramarine radial | 0,1.6,7.2 to 0,1.35,4.7 | 0,0.9,0 to 0,1.05,-0.7 | 35 |
| about | 400vh | cobalt | 5.6,3.9,6.0 | 0,0.7,0 | 32 |
| work | 700vh | void, tinted 12% by project accent | 0,1.5,6.8 | 0,1,0 | 35 |
| lab | 250vh | plum | -0.6,1.6,6.4 | 0,1.05,0 | 35 |
| experience | 250vh | #090A17 | 0,1.2,6.5 | 0,1.1,0 | 35 |
| certificates | 250vh | porcelain | 0,1.0,7.0 | 0,0.7,0 | 35 |
| writing | 120vh | porcelain | 0,1.1,5.5 | 0,1,0 | 35 |
| contact | 180vh | void | 0,2.4,6.2 | 0,0.5,0 | 35 |

Scroll: Lenis (`lerp: 0.09`) drives ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`, full cleanup on unmount, import `lenis/dist/lenis.css`). One ScrollTrigger per section writes `{room, local}` to zustand. `useFrame` reads it with `getState()`, never React state per frame. In the first 15% of a room, blend camera, target, fov and background from the previous room’s end values with smoothstep, then damp with `THREE.MathUtils.damp`, lambda 5. Only the current room and its neighbours are visible.

### 7. Canvas, light, materials, effects

```tsx
<Canvas flat dpr={[1, quality.maxDpr]}
  camera={{ fov: 35, near: 0.1, far: 80, position: [0, 1.6, 7.2] }}
  gl={{ antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }}
  onCreated={({ gl }) => { gl.localClippingEnabled = true }}>
```

Backdrop: inward-facing sphere, radius 40, ShaderMaterial with `uInner` and `uOuter` radial gradient, `depthWrite={false}`.

Studio light is generated in the app. Never use an Environment preset, remote HDR, remote model or remote font inside WebGL.

```tsx
<Environment resolution={256} frames={1}>
  <Lightformer intensity={4} position={[0,5,-2]} rotation-x={Math.PI/2} scale={[8,3,1]} />
  <Lightformer intensity={2} color="#5B7CFF" position={[-6,2,1]} rotation-y={Math.PI/2} scale={[6,1.2,1]} />
  <Lightformer intensity={2} color="#FFB627" position={[6,1,2]} rotation-y={-Math.PI/2} scale={[5,0.8,1]} />
  <Lightformer form="circle" intensity={1.2} position={[0,1,8]} scale={2} />
</Environment>
<directionalLight position={[4,6,3]} intensity={1.4} />
<ContactShadows position={[0,-0.75,0]} opacity={0.45} blur={2.6} scale={12} far={3} resolution={512} />
```

Contact shadows: 256 on phones, off in about, experience and certificates.

Shared materials, created once:

- aluminium: MeshPhysicalMaterial `#A9ADB8`, metalness 1, roughness 0.28, clearcoat 0.35, clearcoatRoughness 0.25
- keycap: MeshStandardMaterial `#16171F`, roughness 0.55, metalness 0.1
- bezel: Physical `#050508`, roughness 0.15, clearcoat 1
- board: Standard `#0C1013`, roughness 0.7. gold: Standard `#D8AA58`, metalness 1, roughness 0.3
- chip: Physical `#121319`, roughness 0.35, clearcoat 0.5
- glass: Physical, transparent, opacity 0.08, roughness 0.02, clearcoat 1, envMapIntensity 1.5, depthWrite false

Effects, in this order:

```tsx
<EffectComposer multisampling={quality.high ? 4 : 0}>
  <Bloom mipmapBlur intensity={0.7} luminanceThreshold={1} luminanceSmoothing={0.1} radius={0.75} />
  <ToneMapping mode={ToneMappingMode.NEUTRAL} />
  <Noise opacity={0.03} premultiply />
  <Vignette offset={0.25} darkness={0.5} />
</EffectComposer>
```

Only colours multiplied above 1.0 may bloom: terminal cursor, monogram, trace pulses, intro glyphs. Vignette darkness 0.15 in porcelain rooms.
