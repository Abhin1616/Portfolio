// All the words on the site live here. Anything starting with "TODO" must be replaced before you share the link.

export const profile = {
  name: "Abhin Raj R",
  role: "Full-stack developer",
  location: "India",
  email: "abhinraj2003@gmail.com",
  github: "https://github.com/Abhin1616",
  linkedin: "https://www.linkedin.com/in/abhinrajr",
  resume: "/Abhin_Raj_R_Resume.pdf",
  intro: "Final-year CSE student building full-stack web apps.",
};

export const about = {
  text: "I'm a final-year computer science student. I like building things from scratch, the screens people see and the server behind them. Most of what I know I learned by shipping my own projects and fixing what broke.",
  facts: [
    ["Based in", "India"],
    ["Studying", "B.Tech CSE, final year"],
    ["Works with", "React, Node.js, PostgreSQL, MongoDB"],
    ["Looking for", "Junior full-stack or backend roles"],
  ] as [string, string][],
};

export const journey = [
  { years: "2019 – 2021", course: "Higher Secondary", stream: "Bio-Science", place: "Nanminda Higher Secondary School" },
  { years: "2021 – 2023", course: "Diploma", stream: "Computer Technology", place: "M-DIT Polytechnic College, Ulliyeri" },
  { years: "2024 – Now", course: "B.Tech", stream: "Computer Science and Engineering", place: "M-Dasan Institute of Technology, Ulliyeri" },
];

export const projects = [
  {
    index: "01",
    name: "MindStash",
    description:
      "A site where college students share notes, past papers and syllabi. Built with Google OAuth, moderation controls, and a Gemini AI pipeline for summaries and quizzes—cached with a 30-day TTL to cut API costs and latency.",
    highlights: ["JWT auth in httpOnly cookies", "Report and moderation workflow", "Gemini with quota, cache and fallback", "Wakes gracefully from a sleeping server"],
    stack: ["React", "Node.js", "Express", "MongoDB", "Cloudinary", "Gemini API"],
    image: "/img/mindstash-browse.jpg",
    live: "https://mindstash.vercel.app",
    code: "https://github.com/Abhin1616/Mindstash",
  },
  {
    index: "02",
    name: "Neon Bolt",
    description:
      "A 3D energy-drink store with a scroll-driven can and Stripe checkout in test mode. Built with atomic stock updates, Postgres advisory locks, and idempotent webhooks to stop overselling and order spam.",
    highlights: ["Atomic stock updates and auto-refunds", "Verified Stripe webhooks", "Postgres advisory locks against order spam", "Integration tests on a real database"],
    stack: ["React", "TypeScript", "Three.js", "GSAP", "Express", "Prisma", "PostgreSQL", "Stripe"],
    image: "/img/neonbolt-hero.jpg",
    live: "https://neonbolt.vercel.app",
    code: "https://github.com/Abhin1616/Neon-Bolt",
  },
];

export const skills = {
  marquee: ["JavaScript", "TypeScript", "React", "Node.js", "Express", "MongoDB", "PostgreSQL", "Prisma", "Stripe", "GSAP", "Three.js", "Tailwind"],
  groups: [
    ["Frontend", "React, Vite, Tailwind CSS, Three.js, GSAP"],
    ["Backend", "Node.js, Express, REST, JWT, Prisma, Zod, Joi"],
    ["Data", "MongoDB, PostgreSQL, Cloudinary"],
    ["Tools", "Git, GitHub, Vercel, Render, Postman"],
  ] as [string, string][],
};
