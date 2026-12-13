export const THEME_PRESETS = {
  midnight: {
    name: "Midnight Studio",
    bgColor: "#09090b",
    cardBgColor: "#121212",
    secondaryBgColor: "#0a0a0a",
    textColor: "#fafafa",
    mutedColor: "#a1a1aa",
    accentColor: "#10b981",
    buttonBgColor: "#10b981",
    buttonTextColor: "#09090b",
    borderColor: "#27272a",
    announcementBgColor: "#10b981",
    announcementTextColor: "#09090b",
    bgPattern: "grid",
    cardShadow: "elevated",
    borderStyle: "crisp",
    radiusStyle: "rounded",
  },
  obsidian: {
    name: "Obsidian Gold",
    bgColor: "#0c0a09",
    cardBgColor: "#1c1917",
    secondaryBgColor: "#141210",
    textColor: "#fafaf9",
    mutedColor: "#a8a29e",
    accentColor: "#f59e0b",
    buttonBgColor: "#f59e0b",
    buttonTextColor: "#0c0a09",
    borderColor: "#292524",
    announcementBgColor: "#f59e0b",
    announcementTextColor: "#0c0a09",
    bgPattern: "none",
    cardShadow: "elevated",
    borderStyle: "crisp",
    radiusStyle: "rounded",
  },
  radium: {
    name: "Radium Light",
    bgColor: "#f6f8f7",
    cardBgColor: "#ffffff",
    secondaryBgColor: "#f0f5f2",
    textColor: "#09090b",
    mutedColor: "#52525b",
    accentColor: "#059669",
    buttonBgColor: "#09090b",
    buttonTextColor: "#ffffff",
    borderColor: "#e4e4e7",
    announcementBgColor: "#09090b",
    announcementTextColor: "#6ee7b7",
    bgPattern: "radium-glow",
    cardShadow: "soft",
    borderStyle: "crisp",
    radiusStyle: "rounded",
  },
  gumroad: {
    name: "Gumroad Brutal",
    bgColor: "#f4f4f0",
    cardBgColor: "#ffffff",
    secondaryBgColor: "#fafaf8",
    textColor: "#000000",
    mutedColor: "#404040",
    accentColor: "#10b981",
    buttonBgColor: "#10b981",
    buttonTextColor: "#000000",
    borderColor: "#000000",
    announcementBgColor: "#000000",
    announcementTextColor: "#ffffff",
    bgPattern: "none",
    cardShadow: "hard",
    borderStyle: "brutalist",
    radiusStyle: "subtle",
  },
  paper: {
    name: "Warm Editorial",
    bgColor: "#fdfbf7",
    cardBgColor: "#ffffff",
    secondaryBgColor: "#f7f3eb",
    textColor: "#1c1917",
    mutedColor: "#57534e",
    accentColor: "#b45309",
    buttonBgColor: "#1c1917",
    buttonTextColor: "#fdfbf7",
    borderColor: "#e7e5e4",
    announcementBgColor: "#1c1917",
    announcementTextColor: "#fde68a",
    bgPattern: "none",
    cardShadow: "soft",
    borderStyle: "crisp",
    radiusStyle: "subtle",
  },
  cobalt: {
    name: "Cobalt SaaS",
    bgColor: "#f8fafc",
    cardBgColor: "#ffffff",
    secondaryBgColor: "#eff6ff",
    textColor: "#0f172a",
    mutedColor: "#475569",
    accentColor: "#2563eb",
    buttonBgColor: "#2563eb",
    buttonTextColor: "#ffffff",
    borderColor: "#dbeafe",
    announcementBgColor: "#0f172a",
    announcementTextColor: "#93c5fd",
    bgPattern: "dots",
    cardShadow: "elevated",
    borderStyle: "crisp",
    radiusStyle: "rounded",
  },
};

export const DEFAULT_PAGE_DESIGN = {
  preset: "midnight",

  // Colors & Canvas (Dark Obsidian + Radium Emerald Default)
  bgColor: "#09090b",
  cardBgColor: "#121212",
  secondaryBgColor: "#0a0a0a",
  textColor: "#fafafa",
  mutedColor: "#a1a1aa",
  accentColor: "#10b981",
  buttonBgColor: "#10b981",
  buttonTextColor: "#09090b",
  borderColor: "#27272a",
  bgPattern: "radium-glow",

  // Typography & Shape
  fontFamily: "sans",
  headlineSize: "xl",
  headlineAlign: "left",
  radiusStyle: "rounded",
  borderStyle: "crisp",
  cardShadow: "elevated",
  containerWidth: "standard",

  // Announcement & Navbar
  showAnnouncement: true,
  announcementText: "INSTANT ACCESS AFTER UPI VERIFICATION — 0% PLATFORM FEE",
  announcementBgColor: "#10b981",
  announcementTextColor: "#09090b",
  showNavbar: true,
  customBrandText: "",
  showDiscoverLink: true,

  // Hero, Cover & Preview Gallery
  heroLayout: "banner-top",
  coverHeight: "medium",
  coverFit: "cover",
  badgeText: "DIGITAL EDITION",
  subtitle: "",
  videoUrl: "",
  showGallery: true,
  galleryImages: [],

  // Content Blocks
  highlightsTitle: "What Is Inside",
  highlightsStyle: "checks",
  showModules: false,
  modulesTitle: "Included Modules and Breakdown",
  modules: [
    {
      title: "Part 01 — Core Foundations",
      detail: "Step-by-step concepts and visual breakdowns",
    },
    {
      title: "Part 02 — Practical Examples",
      detail: "Solved patterns and ready-to-use templates",
    },
  ],
  showAudience: false,
  audienceTitle: "Who This Is Built For",
  audienceItems: [
    "Students preparing for exams or interviews",
    "Builders who want practical, structured material",
  ],
  showSpecs: true,
  customSpecs: [
    { label: "Format", value: "Instant Digital Delivery" },
    { label: "Updates", value: "Lifetime Access" },
    { label: "Payment", value: "GPay, PhonePe, Paytm UPI" },
  ],

  // Pricing & Checkout Column
  checkoutPosition: "right",
  discountBadgeText: "",
  showUrgencyBanner: false,
  urgencyText: "Introductory price — may increase soon.",
  showGuarantee: true,
  guaranteeTitle: "Locked Vault Delivery",
  guaranteeText:
    "Files stay protected and unlock immediately via your private order link once payment is confirmed.",
  showStickyMobileBar: true,
  showShareButtons: true,

  // Social Proof, Stats, FAQ, Creator & Footer
  showStatsBar: true,
  socialProofText: "",
  showReviews: true,
  showFaq: true,
  faqTitle: "Frequently Asked Questions",
  faqs: [
    {
      q: "How do I receive the product after paying?",
      a: "Right after paying via UPI and entering your UTR number, your order page unlocks your direct file download or private access link.",
    },
    {
      q: "Can I open and download this on my phone?",
      a: "Yes. Everything works smoothly on Android and iPhone browsers.",
    },
  ],
  showCreatorBio: true,
  creatorBio:
    "Independent creator building practical digital notes, templates, and resources.",
  creatorPortfolioUrl: "",
  whatsappButtonText: "Ask Creator on WhatsApp",
  showRelatedProducts: true,
  customFooterNote: "",
  showPoweredBy: true,
};

export function mergePageDesign(product) {
  const saved =
    product && typeof product.page_design === "object" && product.page_design !== null
      ? product.page_design
      : {};

  return {
    ...DEFAULT_PAGE_DESIGN,
    ...saved,
    galleryImages: Array.isArray(saved.galleryImages)
      ? saved.galleryImages.filter(Boolean)
      : DEFAULT_PAGE_DESIGN.galleryImages,
    modules: Array.isArray(saved.modules)
      ? saved.modules
      : DEFAULT_PAGE_DESIGN.modules,
    audienceItems: Array.isArray(saved.audienceItems)
      ? saved.audienceItems
      : DEFAULT_PAGE_DESIGN.audienceItems,
    customSpecs: Array.isArray(saved.customSpecs)
      ? saved.customSpecs
      : DEFAULT_PAGE_DESIGN.customSpecs,
    faqs: Array.isArray(saved.faqs) ? saved.faqs : DEFAULT_PAGE_DESIGN.faqs,
  };
}

export function extractYouTubeEmbed(url) {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  return null;
}