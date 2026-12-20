// All the words on the site live here. Anything starting with "TODO" must be replaced before you share the link.

export const profile = {
  name: "Abhin Raj R",
  role: "Full-stack developer",
  location: "India",
  email: "abhinraj2003@gmail.com",
  github: "https://github.com/Abhin1616",
  linkedin: "TODO https://www.linkedin.com/in/your-handle",
  resume: "/Abhin_Raj_R_Resume.pdf",
  intro: "I build web apps end to end, from the database to the last animation frame.",
};

export const about = {
  text: "I'm a final-year computer science student who likes building things people actually use. MindStash helps students share notes. Neon Bolt is a 3D storefront with a real payment flow behind it. I care about the part users see and the part that must not break.",
  facts: [
    ["Based in", "India"],
    ["Focus", "Full-stack web"],
    ["Looking for", "Junior full-stack or backend roles"],
    ["Currently", "Final year, B.Tech CSE"],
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
    tagline: "A study-material sharing platform for college students.",
    description:
      "Students upload and find notes, previous year papers and syllabi by program, branch, semester and subject. It has moderation, reports, Google sign-in and AI study tools that summarise a note and make quizzes from it.",
    highlights: ["JWT auth in httpOnly cookies", "Report and moderation workflow", "Gemini with quota, cache and fallback", "Wakes gracefully from a sleeping server"],
    stack: ["React", "Node.js", "Express", "MongoDB", "Cloudinary", "Gemini API"],
    image: "/img/mindstash-browse.jpg",
    live: "https://mindstash.vercel.app",
    code: "https://github.com/Abhin1616/Mindstash",
  },
  {
    index: "02",
    name: "Neon Bolt",
    tagline: "A 3D, scroll-driven storefront with a real checkout.",
    description:
      "A fictional energy-drink brand built as a full-stack project. A 3D can swaps flavors as you scroll, and the order form takes a test payment through Stripe. The server decides prices, stock and spam limits, never the browser.",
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
