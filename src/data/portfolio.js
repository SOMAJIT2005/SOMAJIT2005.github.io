/**
 * Centralized Portfolio Data — Somajit Deb
 *
 * Edit this single file to update any text, project, timeline entry, skill,
 * achievement, or link across the entire site.
 *
 * Resume PDF: place your PDF at `public/resume.pdf` to activate the Resume button.
 */

export const portfolio = {
  meta: {
    title: 'Somajit Deb — CSE Undergraduate & Software Developer',
    description:
      'Personal portfolio of Somajit Deb, Computer Science and Engineering undergraduate at Khulna University building practical software, AI-assisted tools, and creative technology.',
  },

  person: {
    name: 'Somajit Deb',
    monogram: 'SD',
    greeting: 'Hi, I am',
    role: 'CSE Undergraduate / Software Developer',
    portraitUrl: '/portrait.jpg',
    headline: 'Building practical software, intelligent systems, and thoughtful interfaces.',
    subheadline:
      'Computer Science & Engineering student at Khulna University (3.1 Semester). I design end-to-end desktop apps, full-stack web platforms, and AI-assisted tools—grounded in modular engineering and shaped by photography and music.',
    availability: 'Khulna University · 3.1 Semester · Open to Internships & Collaborations',
    location: 'Khulna, Bangladesh',
    hometown: 'Cumilla, Bangladesh',
    motto: 'Born to learn.',
    email: 'somajitdeb2005@gmail.com',
    resumeUrl: '/resume.pdf', // Place your resume PDF in public/resume.pdf
    socials: [
      {
        label: 'GitHub',
        handle: '@SOMAJIT2005',
        url: 'https://github.com/SOMAJIT2005',
      },
      {
        label: 'LinkedIn',
        handle: 'Somajit Deb',
        url: 'https://www.linkedin.com/in/somajit-deb-85559030b/',
      },
      {
        label: 'Facebook',
        handle: 'aadittya.dev.1',
        url: 'https://www.facebook.com/aadittya.dev.1',
      },
      {
        label: 'Codeforces',
        handle: 'mentaal',
        url: 'https://codeforces.com/profile/mentaal',
      },
    ],
  },

  nav: [
    { id: 'about', label: 'About' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'skills', label: 'Skills' },
    { id: 'achievements', label: 'Highlights' },
    { id: 'contact', label: 'Contact' },
  ],

  about: {
    eyebrow: '01 / About',
    heading: 'Engineering with clarity, curiosity, and craft.',
    paragraphs: [
      'I am a Computer Science and Engineering undergraduate at Khulna University, currently in my 3.1 semester (3rd Year, 1st Semester). My work spans desktop applications, database-driven systems, full-stack web platforms, AI-assisted tools, and competitive programming.',
      'I enjoy working across the full lifecycle of a system—from analyzing a real workflow and modeling clean relational schemas to writing modular code, refining distraction-free interfaces, and reducing setup friction for end users.',
      'Beyond software, I shoot street and low-light photography on my Canon 700D, play guitar, cajón, and folk instruments, and write reflective prose in Bengali. Those creative practices directly shape how I think about visual balance, rhythm, and human-centered design.',
    ],
    facts: [
      { label: 'University', value: 'Khulna University (B.Sc. CSE)' },
      { label: 'Current Term', value: '3.1 Semester (3rd Year)' },
      { label: 'Focus Areas', value: 'Systems, Full-Stack & Applied AI' },
      { label: 'Location', value: 'Khulna / Cumilla, Bangladesh' },
    ],
    principles: [
      {
        title: 'Modular & Maintainable',
        detail: 'Clean separation of concerns, MVC/SOLID structure, and normalized schemas.',
      },
      {
        title: 'Zero-Friction UX',
        detail: 'Self-contained builds, clear interfaces, and tools that work out of the box.',
      },
      {
        title: 'Practical Social Value',
        detail: 'Technology aimed at education, healthcare, agriculture, and everyday productivity.',
      },
    ],
  },

  projects: {
    eyebrow: '02 / Selected Projects',
    heading: 'Systems, tools, and experiments.',
    subheading:
      'A curated look at software I have built, refactored, and explored—labeled honestly by current stage.',
    filters: ['All', 'Systems & Desktop', 'AI & Full-Stack', 'Web & Civic'],
    items: [
      {
        title: 'Kord',
        subtitle: 'Intelligent Productivity & Deep-Work Suite',
        category: 'Systems & Desktop',
        status: 'Active Dev',
        featured: true,
        summary:
          'A low-overhead desktop focus application designed to distinguish educational content from distractions, pairing Deep Focus Mode and calendar-aware wellness reminders with local AI classification.',
        highlights: [
          'Context-aware distraction tracking with Exam Mode and lightweight background monitoring',
          'Cross-layer Tauri + Rust + React/Vite architecture with local SQLite storage',
        ],
        stack: ['Tauri', 'Rust', 'React', 'Vite', 'SQLite', 'Local LLM'],
        repo: 'https://github.com/SOMAJIT2005/kord',
        demo: null,
      },
      {
        title: 'Universal-compiler',
        subtitle: 'Zero-Setup C/C++ VS Code Extension',
        category: 'Systems & Desktop',
        status: 'Open Source',
        featured: true,
        summary:
          'A VS Code extension that bundles a portable w64devkit / isolated MinGW g++ toolchain so beginners and competitive programmers can compile and run C/C++ immediately without touching system PATH.',
        highlights: [
          'Eliminates manual compiler installation and environment-variable friction',
          'Built for students and competitive programmers needing instant compile-and-run workflows',
        ],
        stack: ['JavaScript', 'VS Code API', 'w64devkit', 'MinGW g++'],
        repo: 'https://github.com/SOMAJIT2005/Universal-compiler',
        demo: null,
      },
      {
        title: 'Medi-Track (MEDIX)',
        subtitle: 'Multi-Role Healthcare & Pharmacy System',
        category: 'AI & Full-Stack',
        status: 'Academic System',
        featured: true,
        summary:
          'An eight-role hospital, laboratory, and pharmacy management system modeling real clinical workflows—from patient registration and lab assignments to downloadable prescriptions and stock margin reporting.',
        highlights: [
          'Role-based workflows across Admin, Doctor, Receptionist, Lab Tester, Cashier, Pharmacist, Stock Manager & Patient',
          'Relational schema with triggers, stored procedures, and full-text search',
        ],
        stack: ['PostgreSQL', 'FastAPI', 'PyQt6', 'PHP', 'MySQL'],
        repo: 'https://github.com/SOMAJIT2005/Medi-Track',
        demo: null,
      },
      {
        title: 'Numerical-Visualizer',
        subtitle: 'Interactive Math & Solver Suite',
        category: 'Systems & Desktop',
        status: 'Open Source',
        featured: false,
        summary:
          'An interactive desktop suite visualizing complex numerical methods, root-finding algorithms, and linear-system solvers with clear graphical representations.',
        highlights: [
          'Interactive step-by-step plotting for mathematical algorithms and convergence',
          'Pinned public MIT-licensed repository focused on numerical analysis clarity',
        ],
        stack: ['Python', 'C', 'Numerical Analysis', 'Data Visualization'],
        repo: 'https://github.com/SOMAJIT2005/Numerical-Visualizer',
        demo: null,
      },
      {
        title: 'StudyAI',
        subtitle: 'Bilingual AI Study Assistant',
        category: 'AI & Full-Stack',
        status: 'Full-Stack',
        featured: false,
        summary:
          'A web-based study companion that converts uploaded PDFs and handwritten notes into structured summaries and interactive quizzes in both English and Bengali.',
        highlights: [
          'Bilingual English & Bengali study workflow powered by Groq API (Llama 3)',
          'FastAPI backend paired with Supabase persistence and cloud deployment pipeline',
        ],
        stack: ['FastAPI', 'Groq API', 'Llama 3', 'Supabase', 'Vercel'],
        repo: 'https://github.com/SOMAJIT2005',
        demo: null,
      },
      {
        title: 'Bhoirobi',
        subtitle: 'University Club Web Portal & CMS',
        category: 'Web & Civic',
        status: 'Active Dev',
        featured: false,
        summary:
          'A custom-built web portal and lightweight content management system for a Khulna University club, enabling non-technical administrators to manage notices, member lifecycles, and archives.',
        highlights: [
          'Handles notices, committee/media archives, member cards, and student-to-alumni transitions',
          'Designed for effortless updates by non-technical club coordinators',
        ],
        stack: ['PHP', 'MySQL', 'JavaScript', 'HTML/CSS', 'Cloudflare Tunnel'],
        repo: 'https://github.com/SOMAJIT2005/bhoirobi',
        demo: null,
      },
      {
        title: 'KrishiByte',
        subtitle: 'Agricultural Supply-Chain Transparency',
        category: 'Web & Civic',
        status: 'Prototype',
        featured: false,
        summary:
          'A civic-tech platform exploring batch-level traceability across farmers, intermediaries, and markets to surface suspicious price markups and district-level price trends.',
        highlights: [
          'Batch traceability with vendor pricing, quantities, timestamps, and markup thresholds',
          'Separate authority, vendor, and farmer workflows with role-based access',
        ],
        stack: ['PHP', 'Relational DB', 'RBAC', 'Civic Tech'],
        repo: 'https://github.com/SOMAJIT2005/KrishiByte',
        demo: null,
      },
      {
        title: 'WORDS_COLLIDE',
        subtitle: 'Cross-Language 20×20 Grid Word Game',
        category: 'Systems & Desktop',
        status: 'Open Source',
        featured: false,
        summary:
          'A 2D word-placement game built in an 800×800 graphical window featuring bidirectional grid validation, later refactored across C++ (MVC/SOLID) and Java (LWJGL).',
        highlights: [
          'Bidirectional horizontal and vertical (including bottom-to-top) word validation',
          'Multi-language architectural exploration from C/SDL2 to C++ and Java/LWJGL',
        ],
        stack: ['C', 'SDL2', 'SDL_ttf', 'C++', 'Java / LWJGL'],
        repo: 'https://github.com/SOMAJIT2005/WORDS_COLLIDE',
        demo: null,
      },
      {
        title: 'MusicStudio',
        subtitle: 'Desktop DAW & Virtual Synthesizer',
        category: 'Systems & Desktop',
        status: 'Creative Tech',
        featured: false,
        summary:
          'A virtual piano, synthesizer, and lightweight DAW exploring multi-instrument sample importing, custom keybindings, built-in metronome, and multi-track recording.',
        highlights: [
          'Bridges low-level audio tooling with musical composition and performance',
          'Combines C desktop audio exploration with Web Audio API synthesis',
        ],
        stack: ['C', 'Web Audio API', 'Audio Synthesis'],
        repo: 'https://github.com/SOMAJIT2005/MusicStudio',
        demo: null,
      },
    ],
  },

  experience: {
    eyebrow: '03 / Experience & Education',
    heading: 'Academic path, teaching, and community work.',
    items: [
      {
        period: 'Nov 2024 — Present',
        type: 'Education',
        title: 'B.Sc. (Eng.) in Computer Science & Engineering',
        organization: 'Khulna University',
        location: 'Khulna, Bangladesh',
        description:
          'Currently in 3.1 Semester (3rd Year, 1st Semester). Core focus across Data Structures & Algorithms, OOP & Design Patterns, Relational Database Systems, Software Engineering, Machine Learning, Computer Architecture, and 8086 Assembly.',
        tags: ['3.1 Semester', 'DSA', 'Databases', 'Machine Learning'],
      },
      {
        period: 'Oct 2024 — Present',
        type: 'Experience',
        title: 'Academic Doubt Solver & Contributor',
        organization: 'ACS Doubts By Ronon',
        location: 'Remote / Bangladesh',
        description:
          'Helping students resolve academic and STEM problem-solving questions with clear, structured explanations and step-by-step conceptual guidance.',
        tags: ['Mentoring', 'Problem Solving', 'Education'],
      },
      {
        period: 'May 2024 — Present',
        type: 'Experience',
        title: 'Executive Officer — Content',
        organization: 'Daricomma (দাঁড়িকমা)',
        location: 'Bangladesh',
        description:
          'Leading and crafting editorial content, combining structured communication, creative writing, and visual storytelling for community outreach.',
        tags: ['Editorial', 'Content Strategy', 'Writing'],
      },
      {
        period: 'Ongoing',
        type: 'Teaching',
        title: 'Evening Private Tutor — O-Level & A-Level',
        organization: 'Independent',
        location: 'Khulna, Bangladesh',
        description:
          'Teaching O-Level and A-Level students in the evenings, breaking down technical and analytical topics into intuitive mental models.',
        tags: ['O-Level', 'A-Level', 'Teaching'],
      },
      {
        period: 'Ongoing',
        type: 'Campus',
        title: 'Web, Media & Robotics Community Contributor',
        organization: 'CLUSTER & Khulna University Clubs',
        location: 'Khulna University',
        description:
          'Active member of CLUSTER (CSE robotics & technology community) and contributor to university club web portals, digital archives, and media operations including Bhoirobi.',
        tags: ['CLUSTER', 'Web & CMS', 'Robotics'],
      },
      {
        period: 'Class of 2023',
        type: 'Education',
        title: 'Higher Secondary Certificate (HSC)',
        organization: 'Cumilla Shikkha Board Government Model College',
        location: 'Cumilla, Bangladesh',
        description:
          'Completed higher secondary studies in Science prior to joining Khulna University.',
        tags: ['Science', 'Cumilla'],
      },
    ],
  },

  skills: {
    eyebrow: '04 / Skills & Stack',
    heading: 'Tools I build with and learn through.',
    subheading:
      'Grouped by domain and honest context—no arbitrary percentage bars.',
    groups: [
      {
        title: 'Languages & Low-Level',
        context: 'Projects & Coursework',
        items: ['C / C++', 'Python', 'JavaScript', 'Java', 'PHP', 'SQL', 'HTML & CSS', '8086 Assembly'],
      },
      {
        title: 'Frameworks & Libraries',
        context: 'Projects & Exploring',
        items: ['Tauri & Rust', 'React & Vite', 'FastAPI', 'PyQt6 & Tkinter', 'SDL2 / SDL_ttf', 'Web Audio API', 'LWJGL', 'OpenCV'],
      },
      {
        title: 'AI, ML & Data',
        context: 'Projects & Kaggle Practice',
        items: ['Groq API / Llama 3', 'Local LLMs', 'Scikit-learn', 'PyTorch', 'Pandas & NumPy', 'XGBoost / LightGBM / CatBoost'],
      },
      {
        title: 'Databases & Infrastructure',
        context: 'Projects & Tooling',
        items: ['PostgreSQL', 'MySQL', 'SQLite', 'Supabase', 'Git & GitHub', 'Docker', 'WSL (Ubuntu)', 'Cloudflare Tunnel', 'Vercel & Render', 'Playwright'],
      },
      {
        title: 'Creative & Visual Craft',
        context: 'Personal Practice',
        items: ['Adobe Lightroom Classic', 'Canon 700D DSLR', 'Blender (3D)', 'Audio Synthesis', 'Bengali Prose'],
      },
    ],
  },

  achievements: {
    eyebrow: '05 / Certifications, Highlights & Creative Pursuits',
    heading: 'Credentials and beyond the codebase.',
    items: [
      {
        tag: 'Expo & Innovation',
        title: 'Spark Tank 1.0 — Project & Innovation Showcasing Expo',
        meta: 'Certified Participant · Innovation Showcase',
        description:
          'Presented and showcased technical project work at Spark Tank 1.0, focused on practical problem-solving and engineering innovation.',
        link: null,
        linkLabel: null,
      },
      {
        tag: 'Certification',
        title: 'Data Science Fundamentals',
        meta: 'Certified · Data Science & ML Foundations',
        description:
          'Completed structured coursework in data analysis, preprocessing, statistical reasoning, and introductory machine-learning workflows.',
        link: null,
        linkLabel: null,
      },
      {
        tag: 'Competitive Programming',
        title: 'Algorithmic Problem Solving',
        meta: 'Codeforces (mentaal) · AtCoder · CodeChef · HackerRank',
        description:
          'Consistent C++ practice across dynamic programming, graph traversal & coloring (DFS/BFS), greedy algorithms, number theory, and STL.',
        link: 'https://github.com/SOMAJIT2005/Competitive-Programming',
        linkLabel: 'View CP Repository',
      },
      {
        tag: 'Programmes',
        title: 'GP FutureMakers 2026 & FutureNation Masterclasses',
        meta: 'Certificate of Completion · Youth Tech & Career Development',
        description:
          'Participated in industry-facing technology, innovation, and professional readiness sessions alongside university engineering studies.',
        link: null,
        linkLabel: null,
      },
      {
        tag: 'Arts & Culture',
        title: 'Participatory Arts Certification (PA) & Onkar Strinuta',
        meta: '2× Participatory Arts Certified · Khulna University',
        description:
          'Recognized with Participatory Arts Certifications and a certificate for group-song performance at Khulna University’s Onkar Strinuta; plays guitar, cajón, and folk instruments.',
        link: null,
        linkLabel: null,
      },
      {
        tag: 'Photography & Writing',
        title: 'Light Earned in the Margins & Bengali Prose',
        meta: 'Canon 700D · University Photography Exhibitions',
        description:
          'Street, wildlife, and low-light visual storytelling edited in Lightroom Classic alongside reflective Bengali prose inspired by Tagore, Sarat Chandra, and Satyajit Ray.',
        link: null,
        linkLabel: null,
      },
    ],
  },

  customSections: [],

  contact: {
    eyebrow: '06 / Contact',
    heading: 'Let’s build something meaningful.',
    subheading:
      'Whether you are hiring for software engineering internships, collaborating on an open-source or AI project, or want to talk technology, photography, or music—my inbox is open.',
  },
};
