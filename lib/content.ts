export const person = {
  name: 'Md. Emrul Hossain',
  displayName: 'Emrul Hossain',
  monogram: 'EH',
  city: 'Dhaka, Bangladesh',
  headline: 'Computer Science undergraduate working on cybersecurity, cloud and web.',
  about:
    'I study Computer Science and Engineering in Dhaka and focus on cybersecurity, cloud infrastructure and modern web apps.',
  email: '6emrulhossain9@gmail.com',
  phone: '+880 1753 990590',
  showPhone: true,
  resume: '/resume.pdf',
  portrait: '/portrait.png',
} as const;

export const links = [
  { label: 'GitHub', url: 'https://github.com/6emrulhossain9' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/6emrulhossain9' },
  { label: 'TryHackMe', url: 'https://tryhackme.com/p/6emrulhossain9' },
  { label: 'Medium', url: 'https://6emrulhossain9.medium.com' },
  { label: 'X', url: 'https://x.com/6emrulhossain9' },
  { label: 'Instagram', url: 'https://www.instagram.com/6emrulhossain9/' },
] as const;

export const education = [
  {
    school: 'Northern University Bangladesh',
    degree: 'BSc in Computer Science and Engineering',
    period: 'Sep 2023 to Aug 2027 (expected)',
  },
  {
    school: 'Bera Govt. College',
    degree: 'HSC, Science',
    period: '2020 to 2022',
  },
] as const;

export const experience = [
  {
    role: 'Graphics Designer (Rhinestone)',
    org: 'LevelUP Service Ltd., IT services',
    period: 'Jun 2025 to Jul 2026',
    detail: 'Produced CAD design files, on schedule.',
  },
  {
    role: 'Citizen Science Volunteer',
    org: 'Zooniverse, remote',
    period: 'Jul 2025 to present',
    detail: 'Astrophysics, planetary science and wildlife datasets.',
  },
  {
    role: 'Hands-on security labs',
    org: 'TryHackMe',
    period: 'Nov 2024 to present',
    detail: 'W1seGuy, Pickle Rick, Neighbour and OWASP Top 10.',
  },
] as const;

export const practice = [
  'W1seGuy: XOR key recovery with Python and CyberChef',
  'Neighbour and Pickle Rick: Linux enumeration and privilege escalation',
  'MD2PDF, Google Dorking and OWASP Top 10 2025',
  'Cloud security, SOC and web labs, 2025 to 2026: AWS CloudWatch, CloudTrail, AWS Config, Network+ topics, LetsDefend SOC, PortSwigger Academy, DVWA',
] as const;

export const tryhackme = 'Top 5% on TryHackMe';

export const skills = {
  security: [
    'OWASP Top 10',
    'Web app security',
    'SQL injection',
    'Vulnerability assessment',
    'Log analysis',
    'Linux enumeration',
    'Privilege escalation',
    'XOR cryptanalysis',
  ],
  tooling: [
    'Nmap',
    'Burp Suite',
    'Nessus',
    'Wireshark',
    'Metasploit',
    'Hashcat',
    'John the Ripper',
    'Hydra',
    'Gobuster',
    'Shodan',
    'SpiderFoot',
    'CyberChef',
  ],
  cloud: [
    'AWS CloudWatch',
    'AWS CloudTrail',
    'AWS Config',
    'Docker',
    'Linux administration',
    'Windows',
    'TCP/IP and DNS',
    'Bash scripting',
    'Git and GitHub',
  ],
  software: [
    'Python',
    'C / C++',
    'PHP',
    'JavaScript / TypeScript',
    'HTML / CSS',
    'Assembly',
    'AI-assisted builds',
    'Testing and debugging',
  ],
  operations: [
    'Bangla and English',
    'CAD production',
    'Customer support',
    'Troubleshooting',
    'Remote collaboration',
  ],
} as const;

export interface ProjectItem {
  id: 'aster' | 'quietpages' | 'pyvector' | 'friendnet' | 'voting' | 'bus' | 'security';
  name: string;
  year: string;
  line: string;
  status?: string;
  stack: readonly string[];
  live?: string;
  source?: string;
  accent: string;
}

export const projects: readonly ProjectItem[] = [
  {
    id: 'aster',
    name: 'Aster',
    year: '2026',
    line: 'Your people, in orbit.',
    stack: ['Cloudflare Workers', 'TypeScript', 'Web'],
    live: 'https://aster.knowfriend.workers.dev/',
    accent: '#A48CFF',
  },
  {
    id: 'quietpages',
    name: 'QuietPages',
    year: '2026',
    line: 'A personal daybook journal, anywhere.',
    stack: ['Next.js', 'TypeScript', 'Web'],
    live: 'https://quietpages.ai.studio/',
    accent: '#F3E7CE',
  },
  {
    id: 'pyvector',
    name: 'PyVector',
    year: '2026',
    line: 'Learn Python and machine learning with visual labs, coding exercises, spaced repetition and adaptive study plans.',
    stack: ['Next.js', 'React', 'TypeScript', 'Gemini API'],
    live: 'https://neurio-eta.vercel.app',
    source: 'https://github.com/6emrulhossain9/Neurio',
    accent: '#38BDF8',
  },
  {
    id: 'friendnet',
    name: 'Friendnet',
    year: '2026',
    line: 'A social network for finding and talking with friends around the world through shared interests.',
    status: 'In development',
    stack: ['Next.js', 'TypeScript', 'Supabase'],
    live: 'https://findfriend-seven.vercel.app',
    source: 'https://github.com/6emrulhossain9/FINDFRIEND',
    accent: '#8FBF9F',
  },
  {
    id: 'voting',
    name: 'University Voting',
    year: '2025',
    line: 'University election and ballot platform.',
    stack: ['PHP', 'JavaScript', 'HTML', 'CSS'],
    source: 'https://github.com/6emrulhossain9/OnlineVoting',
    accent: '#54D38A',
  },
  {
    id: 'bus',
    name: 'Bus Ticket System',
    year: '2025',
    line: 'File-backed command-line seat reservation.',
    stack: ['C', 'File handling', 'CLI'],
    accent: '#FFB627',
  },
  {
    id: 'security',
    name: 'Security Labs',
    year: '2026',
    line: 'XOR recovery, Linux privilege escalation and OWASP practice.',
    stack: ['Python', 'CyberChef', 'Burp Suite', 'Nmap'],
    accent: '#7EF2E0',
  },
];

export const writing = [
  {
    title: 'SQL Injection Lab walkthrough (TryHackMe)',
    date: '16 Mar 2025',
    read: '7 min read',
    url: 'https://6emrulhossain9.medium.com/sql-injection-lab-walkthrough-tryhackme-8d5313768761',
  },
] as const;

export const certificates = (
  [
    ['Deloitte Australia (Forage)', 'Cyber Job Simulation', 'Aug 2026'],
    ['Mastercard (Forage)', 'Cybersecurity Job Simulation', 'Jul 2026'],
    ['eShikhon.com', 'Ethical Hacking Certification', 'Jun 2025'],
    ['LinkedIn Learning', 'Cybersecurity Foundations', 'Feb 2025'],
    ['EC-Council', 'SQL Injection Attacks', 'Feb 2025'],
    ['HP LIFE', 'Cybersecurity Awareness', 'Feb 2025'],
    ['LetsDefend', 'SOC Member', 'Feb 2025'],
    ['LetsDefend', 'Network Cable', 'Feb 2025'],
    ['10 Minute School', 'C Programming', 'Feb 2025'],
    ['EC-Council', 'Dark Web, Anonymity and Crypto', 'Dec 2024'],
    ['10 Minute School', 'Mobile Photography and Videography', 'Dec 2022'],
  ] as const
).map(([issuer, title, date]) => ({ issuer, title, date }));

export const referenceLine = 'References available on request.';

export const headings = {
  about: 'Take it apart',
  work: 'Things I’ve built',
  lab: 'The lab',
  experience: 'Work and practice',
  certificates: 'Certificates',
  writing: 'Writing',
  contact: 'Send a message',
} as const;
