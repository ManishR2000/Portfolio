// Project cover images (stored in src/assets/projects)
import dashboardCover from "./assets/projects/dashboard-cover.webp";
import petsyncCover from "./assets/projects/petsync-cover.webp";

// Visual design pieces (stored in src/assets/visual): a cropped card image, plus the "-full" whole design that opens on click
import brumoCoffee from "./assets/visual/01-brumo-coffee.webp";
import brumoCoffeeFull from "./assets/visual/01-brumo-coffee-full.webp";
import loopfiRouter from "./assets/visual/02-loopfi-router.webp";
import loopfiRouterFull from "./assets/visual/02-loopfi-router-full.webp";
import tharCarousel from "./assets/visual/03-thar-carousel.webp";
import tharCarouselFull from "./assets/visual/03-thar-carousel-full.webp";
import cavinsCoconutWater from "./assets/visual/04-cavins-coconut-water.webp";
import cavinsCoconutWaterFull from "./assets/visual/04-cavins-coconut-water-full.webp";
import logofolio from "./assets/visual/05-logofolio.webp";
import logofolioFull from "./assets/visual/05-logofolio-full.webp";
import teaMan from "./assets/visual/06-tea-man.webp";
import teaManFull from "./assets/visual/06-tea-man-full.webp";

// Presentation slides (stored in src/assets/presentation, shown in file-name order)
const presentationSlides = Object.entries(
  import.meta.glob("./assets/presentation/*.{webp,png,jpg,jpeg}", { eager: true, import: "default" })
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, url]) => url as string);

// ─────────────────────────────────────────────────────────────
//  ALL THE TEXT ON YOUR PORTFOLIO LIVES IN THIS FILE.
//  To change wording, edit the text between the quotes and save.
//  Keep the quotes, commas and brackets exactly as they are.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Manish R",
  initials: "MR",
  role: "AI-enabled UI/UX & Visual Designer",
  currentTitle: "Associate Designer",
  company: "HTC Global Services",
  location: "India",
  experience: "3+ Years",
  specialty: "UI/UX, Presentation & Graphic Design",
  availability: "Open to design opportunities",
  intro:
    "I design clear interfaces, executive presentations and brand visuals, turning complex ideas into designs that are easy to understand and use.",
  // Paste a link to a square photo of yourself here (leave "" to show your initials instead)
  photo: "",
  // Your resume lives at public/resume.pdf (link: manishr2000.github.io/Portfolio/resume.pdf).
  // To update it, upload a new file named exactly resume.pdf into the public folder; this link never changes.
  // Set this to "" to hide the Resume button.
  resumeUrl: `${import.meta.env.BASE_URL}resume.pdf`,
  email: "manishr2620@gmail.com",
  linkedin: "https://www.linkedin.com/in/manish2000",
  behance: "https://www.behance.net/manish200620",
};

export const about = {
  heading: "Turning complex ideas into clear, usable design",
  paragraph:
    "I'm a multidisciplinary designer with 3+ years of professional experience, including 2.5 years at McKinsey & Company. I work across three areas: UI/UX design for dashboards and apps, presentation design for executive audiences, and graphic design for brand and marketing work. What connects them is a focus on layout, hierarchy and consistency, and I use AI to speed up research, formatting and creative exploration.",
  stats: [
    { value: "3+", label: "Years of professional design experience" },
    { value: "150+", label: "Executive decks designed for consulting and corporate leaders" },
    { value: "35+", label: "On-brand assets powering 15 marketing campaigns" },
    { value: "100+", label: "Figma screens designed, including 2 end-to-end case studies" },
  ],
};

// ── What I do ───────────────────────────────────────────
// Each card: a short description (shown on the card) and the details shown when it's clicked.
// Tool names must match the tools list above, so their logos show.
export const services = {
  heading: "What I do",
  intro: "Four disciplines, one goal: making information easy to understand and act on. Open a row to see the skills and tools.",
  items: [
    {
      id: "ui",
      title: "UI Design",
      description: "Clean, consistent interfaces, from the first wireframe to the final polished screen.",
      summary:
        "I design interface layouts with clear visual hierarchy, so people see what matters first. In Figma I build wireframes, screen flows and polished screens, including recreating UI from reference images to match client requirements.",
      points: [
        "UI design & screen recreation in Figma",
        "Interface layout & visual hierarchy",
        "Wireframes & screen flows",
        "Interactive prototyping & iteration",
        "Dashboard navigation & data-entry design",
      ],
      tools: ["Figma", "Framer", "Miro"],
    },
    {
      id: "research",
      title: "UX Research",
      description: "Understanding real users first, so every design solves the problems that matter.",
      summary:
        "Before designing, I work to understand the people who will use it. I analyse user interviews and feedback, find the pain points, and turn them into clear requirements, using GenAI to organise findings faster.",
      points: [
        "User interview analysis",
        "Feedback synthesis & pain-point mapping",
        "Turning findings into requirements",
        "Folding feedback back into design iterations",
        "GenAI-assisted research synthesis",
      ],
      tools: ["Miro", "Notion", "Claude", "ChatGPT"],
    },
    {
      id: "presentation",
      title: "Presentation Design",
      description: "Story-driven executive decks that turn complex business content into clear decisions.",
      summary:
        "I turn dense business content into clear, client-ready presentations for consulting and corporate teams. That covers structure, data visualisation and brand-compliant templates, often under tight deadlines.",
      points: [
        "Executive & client-ready decks",
        "Data visualisation & think-cell charts",
        "Brand-compliant PowerPoint & Word templates",
        "RFP/RFI document design",
        "Word documents restructured into slides",
      ],
      tools: ["Microsoft PowerPoint", "Google Slides", "think-cell", "Microsoft Word"],
    },
    {
      id: "graphic",
      title: "Graphic Design",
      description: "Brand-consistent visuals that make marketing campaigns and events stand out.",
      summary:
        "I create marketing and event visuals that stay on brand across every channel, with 35+ branded assets delivered for campaigns and internal events, including AI-assisted ideation for imagery.",
      points: [
        "Posters & brochures",
        "Social media assets",
        "Event collateral",
        "Brand identity, typography & layout",
        "AI-assisted image ideation",
      ],
      tools: ["Adobe Photoshop", "Adobe Illustrator", "Adobe Firefly", "Canva"],
    },
    {
      id: "ai",
      title: "AI in my workflow",
      description: "AI that speeds up research, formatting and creative exploration across all four.",
      summary:
        "I use AI where it saves real time: custom Claude skills for presentation work, GenAI for research synthesis, and Firefly and ChatGPT for visual ideas.",
      points: [
        "Claude skill for slide formatting (35% faster)",
        "Reference images rebuilt as editable slides (66% faster)",
        "Interview and feedback synthesis with GenAI",
        "Background and visual ideation",
        "Multi-source data turned into charts",
      ],
      tools: ["Claude", "ChatGPT", "Adobe Firefly"],
    },
  ],
};

export const tools = [
  "Figma",
  "Framer",
  "Notion",
  "Miro",
  "Adobe Photoshop",
  "Adobe Illustrator",
  "Adobe Firefly",
  "Canva",
  "Microsoft PowerPoint",
  "Google Slides",
  "think-cell",
  "Microsoft Word",
  "Claude",
  "ChatGPT",
];

// ── Hero canvas (the avatar with your tools on each side) ──
// Tool names must match the tools list above, so their logos show.
// Keep both lists about the same length so the two columns line up.
export const heroCanvas = {
  greeting: "Hi there! 👋",
  left: {
    label: "Design tools",
    tools: ["Figma", "Framer", "Notion", "Miro", "Adobe Photoshop", "Adobe Illustrator", "Adobe Firefly"],
  },
  right: {
    label: "Presentation & AI",
    tools: ["Canva", "Microsoft PowerPoint", "Google Slides", "think-cell", "Microsoft Word", "Claude", "ChatGPT"],
  },
};

// ── Work: UX case studies, presentation design and visual design ──
// heading + headingMuted show as one heading: the first part in black, the second in grey.
// link: the case study or Behance link. image: the cover picture.
export const projects = {
  ux: {
    heading: "Two UX case studies.",
    headingMuted: "One for a real sales team, one I started myself.",
    items: [
      {
        title: "Presales dashboard redesign",
        description:
          "An internal dashboard for HTC's presales team. I analysed the user interviews, mapped the screen flows and redesigned it in Figma.",
        link: "https://manishr2000.github.io/Sales_Dashboard_Redesign_Casestudy/",
        linkLabel: "Read the dashboard case study",
        image: dashboardCover,
        imageAlt: "The redesigned presales dashboard with weekly request counts and filters",
      },
      {
        title: "PetSync app",
        description:
          "A self-initiated, end-to-end case study for a smart-collar app: health tracking, walks and vaccination reminders.",
        link: "https://manishr2000.github.io/PetSync-UX-Case-Study/",
        linkLabel: "Read the PetSync case study",
        image: petsyncCover,
        imageAlt: "PetSync app screens on a phone beside a map and a vaccination card",
      },
    ],
  },
  presentation: {
    heading: "Presentation design.",
    headingMuted: "Executive decks, data stories and brand templates.",
    // Every image in src/assets/presentation is picked up automatically, in file-name order
    // (slides are dealt across the three rows: 1st, 2nd, 3rd, 1st…). To add a slide, drop a file in that folder.
    images: presentationSlides,
    seeMoreLabel: "See more slides on Behance",
    seeMoreUrl: "https://www.behance.net/manish200620",
  },
  visual: {
    heading: "Visual design.",
    headingMuted: "Brand identities, product pages, posters and social carousels.",
    // Layout: the first design is the large one on the left, the next two stack on the right,
    // and the rest sit in a row underneath. url = the card picture, full = the whole design that opens on click.
    items: [
      {
        url: brumoCoffee,
        full: brumoCoffeeFull,
        title: "Brumo Coffee identity",
        description: "Logo suite, colour, type, packaging, merch and signage for a small cafe.",
        alt: "Brumo Coffee cup sleeve, coffee bag, tote bag and shop sign",
      },
      {
        url: tharCarousel,
        full: tharCarouselFull,
        title: "Mahindra Thar carousel",
        description: "Launch cover, awards, safety and engine specs, one slide each.",
        alt: "Instagram carousel slides for the Mahindra Thar",
      },
      {
        url: loopfiRouter,
        full: loopfiRouterFull,
        title: "LoopFi router page",
        description: "Speed, security and coverage specs as short, scannable blocks.",
        alt: "Product page for the LoopFi router",
      },
      {
        url: cavinsCoconutWater,
        full: cavinsCoconutWaterFull,
        title: "Cavin's coconut water poster",
        description: "A coconut pours an oasis into the desert: refreshment in one picture.",
        alt: "Ad poster of a coconut pouring water into a desert",
      },
      {
        url: logofolio,
        full: logofolioFull,
        title: "Logofolio",
        description: "Eight logos for security, travel, logistics, retail and tech brands.",
        alt: "Eight logo designs for brands in security, travel, logistics, retail and tech",
      },
      {
        url: teaMan,
        full: teaManFull,
        title: "Tea Man offer poster",
        description: "A Chennai tea stall's offer built around one price: tea and biscuit for Rs 15.",
        alt: "Poster of a glass of tea with biscuits for a tea stall",
      },
    ],
    seeMoreLabel: "See more on Behance",
    seeMoreUrl: "https://www.behance.net/manish200620",
  },
};

// ── Career: jobs and education on the left, certificates on the right, awards underneath ──
export const career = {
  heading: "Career.",
  headingMuted: "From executive presentations to UI/UX.",
  roles: [
    {
      years: "Feb 2026 to now",
      title: "Associate Designer",
      company: "HTC Global Services",
      description:
        "UX redesign of the internal presales dashboard: interview analysis, flows and wireframes in Figma. Also decks, posters, social and event material.",
    },
    {
      years: "Jun 2024 to Feb 2026",
      title: "Business Presentation Specialist",
      company: "McKinsey & Company",
      description:
        "More than 20 client-ready decks a week with consultants and senior stakeholders, custom templates to client brand rules.",
    },
    {
      years: "Oct 2023 to Jun 2024",
      title: "Junior Business Presentation Specialist",
      company: "McKinsey & Company",
      description:
        "Brand-compliant templates, Excel data into think-cell charts and Word documents into clear slides, on tight deadlines.",
    },
  ],
};

export const certifications = {
  heading: "Certificates",
  items: [
    "Google UX Design Professional Certificate",
    "Professional Figma UI/UX Design Specialization",
    "Adobe Graphic Designer Professional Certificate",
    "Microsoft Copilot for Productivity",
    "think-cell Certified Professional",
  ],
};

export const education = {
  heading: "Education",
  degree: {
    title: "Integrated M.Tech, Advanced Manufacturing",
    school: "SASTRA Deemed University",
    years: "2017 to 2022",
  },
};

// ── Recognition ──────────────────────────────────────────
export const recognition = {
  heading: "Awards at McKinsey",
  awards: [
    { count: "7×", name: "User Experience Amplifier", description: "High-quality work under critical deadlines" },
    { count: "6×", name: "Spotlight Award", description: "User feedback and stakeholder engagement" },
    { count: "4×", name: "Impeccable Award", description: "User satisfaction and presentation quality" },
  ],
};


// ── Contact: the dark band at the end of the page ──
// The small line above the heading is profile.availability.
export const contact = {
  heading: "Let's work together.",
  headingMuted: "UI/UX, presentation and visual design.",
  // The email address is added after "Write to"
  textAfterEmail: "with the role or the project, and a link to the job post if there is one.",
  cta: "Get in touch",
};

