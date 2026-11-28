/**
 * VERIFIED CONTENT MODEL — single source of truth for the website UI.
 *
 * Every entry here is taken from Mohamed's supplied CVs, LinkedIn profile export,
 * LinkedIn certifications page and LinkedIn recommendations. Do not add facts
 * that are not documented. Where sources disagree, the conservative wording is used
 * and the discrepancy is noted in a comment.
 *
 * The AI companion does NOT read this file — it reads /knowledge-base/*.md.
 * When you update a fact here, update the matching knowledge-base file too.
 */

export const profile = {
  name: "Mohamed Azarudeen",
  shortName: "Mohamed",
  positioning: "Strategic Procurement & Supply Chain Professional",
  currentRole: "Senior Procurement Specialist",
  currentCompany: "Enova by Veolia",
  location: "Abu Dhabi, United Arab Emirates",
  locationShort: "Abu Dhabi, UAE",
  email: "azar032@gmail.com",
  phone: "+971 52 826 2594",
  phoneHref: "tel:+971528262594",
  linkedin: "https://www.linkedin.com/in/mohamed-azarudeen-cppm-06792338/",
  cv: "/documents/Mohamed-Azarudeen-CV.pdf",
  experienceStatement: "8+ years", // as stated in his latest CV and LinkedIn summary
  headline: "Building Value Through Strategic Procurement.",
  subheadline:
    "Driving procurement excellence through strategic sourcing, supplier partnerships and operational efficiency.",
  intro:
    "Procurement professional based in Abu Dhabi with over eight years of stated experience across procurement, supply chain, logistics, vendor management, business development and HR — currently focused on total facilities management procurement at Enova by Veolia.",
  story: [
    "Mohamed's career began in people and commerce — recruiting talent in Bengaluru, then driving business development and PRO services in Dubai. That grounding in relationships and process carried into procurement, where he has built his career since 2018.",
    "At Clean & Hygiene Centre in Dubai he ran international and domestic purchasing on SAP and Tally, aligned warehouse reorders with sales and backlog to reduce downtime, and supported budget forecasting through accounts-payable reporting.",
    "Since 2022 at Enova by Veolia in Abu Dhabi, he sources and manages hard, soft and specialised services for total facility operations across UAE sites and global locations — preparing tenders and scopes of work, negotiating annual rate contracts, running supplier qualification, and mentoring a team of 20+ storekeepers and coordinators across the Middle East.",
  ],
  specialisations: [
    "Strategic sourcing",
    "Total facilities management procurement",
    "Hard, soft & specialised services",
    "Supplier relationship management",
    "Tender preparation & RFx",
    "Contract management",
    "Supplier qualification",
    "Commercial negotiations",
    "Procurement operations",
    "Inventory & demand planning",
    "Supply chain optimisation",
    "Cost efficiency & operational excellence",
  ],
  languages: ["Tamil", "Malayalam", "Hindi", "English"],
} as const;

export type Role = {
  id: string;
  organisation: string;
  designation: string;
  location: string;
  period: string;
  start: string;
  current?: boolean;
  summary: string;
  responsibilities: string[];
  highlights: string[];
  note?: string;
};

export const career: Role[] = [
  {
    id: "enova",
    organisation: "Enova by Veolia",
    designation: "Senior Procurement Specialist",
    location: "Abu Dhabi, UAE",
    period: "May 2022 — Present",
    start: "2022",
    current: true,
    summary:
      "Procurement for total facility operations — hard, soft and specialised services — across UAE sites and global locations.",
    responsibilities: [
      "Sourcing, analysing and selecting vendors for total facility operations",
      "Managing procurement operations for UAE sites and global locations",
      "Supporting business development teams through end-to-end bidding",
      "Developing scopes of work (SOW) and preparing tender documents",
      "Negotiating annual rate contracts and supplier arrangements",
      "Running the supplier qualification programme and annual vendor validation",
      "Procuring equipment, materials and hard, soft & specialised FM services",
      "Working with legal and finance teams on contractual compliance",
      "Developing RFPs and evaluating vendors",
      "Stock, pricing and market assessments; monitoring procurement costs and supplier performance",
      "Maintaining procurement records — purchase orders, contracts and supplier correspondence",
    ],
    highlights: [
      "Manages and mentors 20+ storekeepers and coordinators across the Middle East",
      "Procurement exposure across multiple UAE operational sites",
      "Annual supplier validation based on financial performance and turnover",
    ],
    note: "LinkedIn lists this role as Senior Procurement Officer / Procurement Specialist; the working designation used here is Senior Procurement Specialist.",
  },
  {
    id: "chc",
    organisation: "Clean & Hygiene Centre",
    designation: "Procurement Specialist",
    location: "Dubai, UAE",
    period: "2018 — 2022",
    start: "2018",
    summary:
      "International and domestic purchasing, inventory alignment and procurement reporting on SAP and Tally.",
    responsibilities: [
      "Procurement process coordination",
      "SAP and Tally-based purchasing operations",
      "International and domestic purchasing",
      "Warehouse reorder planning and stock control",
      "Accounts payable reporting and analysis for senior management",
      "Budget forecasting support and financial reporting",
      "Overseas and local procurement feasibility assessments",
      "Vendor negotiations and market research",
    ],
    highlights: [
      "Reduced warehouse downtime by aligning reorders with store sales and backlog",
      "Accounts-payable analytics that supported improved budget forecasting",
    ],
  },
  {
    id: "sufa",
    organisation: "SUFA Documents & Clearing Services LLC",
    designation: "Business Development Executive",
    location: "Dubai, UAE",
    period: "2017 — 2018",
    start: "2017",
    summary: "Business development, sales programme improvement and PRO / document-clearance services.",
    responsibilities: [
      "Business development initiatives and sales programme improvements",
      "Identifying business opportunities and revenue-generation initiatives",
      "PRO services — licence renewal and office setup",
      "Document-clearance processes",
      "Product and service comparison research",
    ],
    highlights: ["Hands-on exposure to Dubai government PRO and document-clearance processes"],
  },
  {
    id: "bob",
    organisation: "BOB Tech Solutions",
    designation: "HR Recruitment Executive",
    location: "Bengaluru, India",
    period: "2016 — 2017",
    start: "2016",
    summary: "End-to-end recruitment — sourcing, screening and onboarding.",
    responsibilities: [
      "Operating applicant tracking and candidate management systems",
      "Candidate sourcing, screening and initial interviews",
      "Recruitment advertising via social media and job boards",
      "Building the recruitment pipeline",
      "Facilitating new employee orientation",
    ],
    highlights: ["Foundation in people, stakeholder communication and process discipline"],
  },
];

export type ExpertiseGroup = { id: string; title: string; blurb: string; items: string[] };

export const expertise: ExpertiseGroup[] = [
  {
    id: "strategic",
    title: "Strategic Procurement",
    blurb: "Sourcing strategy aligned to corporate objectives, from market research to award.",
    items: ["Strategic sourcing", "Global & local sourcing", "Market research & assessments", "RFP / RFx development", "Tender preparation", "Pricing strategy"],
  },
  {
    id: "supplier",
    title: "Supplier & Contract Management",
    blurb: "Qualified, accountable supply bases governed by sound contracts.",
    items: ["Supplier qualification & annual validation", "Supplier evaluation & development", "Annual rate contracts", "Contract drafting, renewals & compliance", "Vendor negotiation", "Supplier performance monitoring"],
  },
  {
    id: "supply",
    title: "Supply Chain & Logistics",
    blurb: "Keeping stock, demand and warehouses in step with operations.",
    items: ["Inventory management", "Warehouse operations", "Demand planning & forecasting", "Reorder planning", "International & domestic purchasing", "Supply chain optimisation"],
  },
  {
    id: "fm",
    title: "Facilities Management",
    blurb: "Procurement for total facility operations across hard, soft and specialised services.",
    items: ["Total facilities management procurement", "Hard services", "Soft services", "Specialised services", "Scopes of work (SOW)", "Multi-site procurement operations"],
  },
  {
    id: "digital",
    title: "ERP & Digital Tools",
    blurb: "Working fluently across ERP, procurement and analytics platforms.",
    items: ["SAP Ariba", "SAP Business One", "Microsoft Dynamics NAV", "Tally ERP", "Microsoft Excel, Power BI & Power Query", "Microsoft 365"],
  },
  {
    id: "commercial",
    title: "Commercial & Business Skills",
    blurb: "The commercial judgement and people skills behind every negotiation.",
    items: ["Commercial negotiations", "Budgeting & cost control", "Risk management", "KPI reporting", "SOP development", "Team leadership & mentoring"],
  },
];

/** Sites named in his CV as associated with his procurement operations at Enova. */
export const sites = {
  mapped: [
    { name: "Miral Experiences", area: "Abu Dhabi", x: 318, y: 214 },
    { name: "Reem Mall", area: "Abu Dhabi", x: 336, y: 226 },
    { name: "Mubadala Towers", area: "Abu Dhabi", x: 326, y: 236 },
    { name: "Abu Dhabi Airport", area: "Abu Dhabi", x: 350, y: 246 },
    { name: "Al Ain", area: "Al Ain", x: 488, y: 300 },
    { name: "Dubai Metro", area: "Dubai", x: 470, y: 132 },
  ],
  unmapped: ["Galleria Mall", "Mussanda", "Various palaces", "Global locations"],
  disclaimer: "Sites associated with his procurement operations. Stylised map, not to scale.",
};

export const impact = [
  { value: "20+", label: "Team members managed & mentored", detail: "Storekeepers and coordinators across the Middle East." },
  { value: "Multi-site", label: "Procurement exposure", detail: "Operations supporting multiple UAE sites and global locations." },
  { value: "Global", label: "International sourcing", detail: "International and domestic purchasing since 2018." },
  { value: "End-to-end", label: "Tender & contract management", detail: "SOWs, tender documents, RFPs and annual rate contracts." },
  { value: "Annual", label: "Supplier qualification", detail: "Vendor validation based on financial performance and turnover." },
] as const;

export const education = [
  {
    title: "MBA — Human Resources & Marketing",
    institution: "MEASI Institute of Management, Chennai",
    period: "2013 — 2015",
  },
  {
    title: "BBA — Business Administration",
    institution: "Mohamed Sathak College of Arts and Science, Chennai",
    period: "2010 — 2013",
  },
];

export const qualifications = [
  { title: "Certified Purchasing Professional (CPPM)", issuer: "Zabeel International Institute of Management & Technology", period: "Jun — Aug 2023" },
  { title: "Certified Purchasing Professional (CPP / CPPM)", issuer: "Listed with KHDA, Dubai", period: "Oct 2023" },
  { title: "Executive Diploma in Procurement & Contract Management", issuer: "UniAthena", period: "May 2023" },
];

export const ongoing = [{ title: "CIPS Level 4", issuer: "Learner Point Academy, UAE", period: "Pursuing" }];

export const learning = [
  { title: "ESG Risk Management and Opportunities", issuer: "LinkedIn", period: "2026" },
  { title: "Power BI Quick Tips", issuer: "LinkedIn", period: "2026" },
  { title: "Introduction to ESG", issuer: "LinkedIn", period: "2025" },
  { title: "Leading Strategically", issuer: "LinkedIn", period: "2024" },
  { title: "Strengthen Your Decision-Making with Generative AI", issuer: "LinkedIn", period: "2024" },
  { title: "Streamline to Success (Procurement / Operation)", issuer: "Blue Ocean Academy", period: "2024" },
  { title: "Job Skills: Supply Chain and Operations", issuer: "NASBA", period: "2024" },
  { title: "Negotiation Foundations", issuer: "Project Management Institute", period: "2024" },
  { title: "Sustainable Procurement Adventurer", issuer: "Veolia", period: "2024" },
  { title: "Procurement Management", issuer: "Great Learning", period: "2023" },
  { title: "Warehousing Management · Procurement · Fleet Management", issuer: "DisasterReady", period: "2022" },
];

export type Testimonial = { name: string; title: string; relationship: string; date: string; quote: string };

/** Transcribed verbatim from LinkedIn recommendations supplied by Mohamed. */
export const testimonials: Testimonial[] = [
  {
    name: "Hari Raj Rajendran",
    title: "Procurement Manager · CIPS",
    relationship: "Managed Mohamed directly",
    date: "August 2024",
    quote:
      "He is one of the most hardworking and enthusiastic professionals I have had the chance to work with. His experience in negotiation and ability to maintain a cool head are admirable. I am confident he will be a strong addition to any team seeking high-potential results.",
  },
  {
    name: "Naveen Bhatiya",
    title: "Operations & P&L Leader",
    relationship: "Client",
    date: "February 2025",
    quote:
      "I highly recommend Mohamed Azarudeen-CPPM. His dedication, professionalism, and positive attitude are truly remarkable. Mohamed consistently shows a genuine passion for growth and learning, making him a valuable individual to connect with. His approach to problem-solving and his ability to engage with others is admirable.",
  },
  {
    name: "June Phukan",
    title: "HR Professional",
    relationship: "Worked together at BOB Tech",
    date: "November 2021",
    quote:
      "Mohammed is a very talented and ambitious employee. He worked in Bob tech with me. He is a humble employee and he is able to complete all his assignments on time. He is very committed and dedicated towards his job.",
  },
  {
    name: "Aswathy Vincent",
    title: "Digital Marketing Specialist",
    relationship: "Worked on the same team",
    date: "October 2021",
    quote:
      "Mr. Azar is a multi-talented & hard-working colleague. He possesses a healthy perspective and is also an incredible problem solver. He is and always will be a fantastic coworker to work with.",
  },
];

export const nav = [
  { href: "#about", label: "About" },
  { href: "#journey", label: "Journey" },
  { href: "#expertise", label: "Expertise" },
  { href: "#operations", label: "Operations" },
  { href: "#credentials", label: "Credentials" },
  { href: "#testimonials", label: "Testimonials" },
  { href: "#contact", label: "Contact" },
];
