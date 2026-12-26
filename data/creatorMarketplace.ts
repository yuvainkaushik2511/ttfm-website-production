export type CreatorServiceType =
  | "personal-video"
  | "birthday"
  | "anniversary"
  | "video-call"
  | "instagram-story"
  | "instagram-reel"
  | "collab-reel"
  | "store-visit"
  | "event-appearance"
  | "brand-promotion"
  | "ambassador"
  | "podcast";

export interface MarketplaceService {
  type: CreatorServiceType;
  label: string;
  description: string;
  pricing: "fixed" | "custom";
  fromPrice?: number;
  delivery?: string;
  featured?: boolean;
}

export interface MarketplaceCreator {
  slug: string;
  name: string;
  handle: string;
  category: string;
  city: string;
  languages: string[];
  reach: string;
  followers: number;
  engagement: string;
  verified: boolean;
  responseTime: string;
  image: string;
  sampleVideo?: string;
  bio: string;
  tags: string[];
  services: MarketplaceService[];
}

// Demo listings only. Replace with approved creator records from the production database.
export const marketplaceCreators: MarketplaceCreator[] = [
  {
    slug: "ananya-rao",
    name: "Ananya Rao",
    handle: "@ananyarao",
    category: "Fashion & Lifestyle",
    city: "Mumbai",
    languages: ["Hindi", "English"],
    reach: "2.4M",
    followers: 2400000,
    engagement: "6.8%",
    verified: false,
    responseTime: "Usually replies within 24h",
    image: "/creators/ananya-rao.jpg",
    bio: "Fashion, lifestyle and premium consumer creator available for personal fan messages and selected commercial collaborations.",
    tags: ["Fashion", "Luxury", "Lifestyle"],
    services: [
      { type: "personal-video", label: "Personal Video Bite", description: "A personalised recorded message for a fan, friend or family member.", pricing: "fixed", fromPrice: 2499, delivery: "3–5 days", featured: true },
      { type: "birthday", label: "Birthday Wish", description: "Personalised birthday greeting with your brief and names.", pricing: "fixed", fromPrice: 2999, delivery: "3–5 days" },
      { type: "instagram-story", label: "Instagram Story", description: "Brand mention/story subject to creator approval and content fit.", pricing: "custom" },
      { type: "collab-reel", label: "Instagram Collab Reel", description: "Creator-led collaboration reel with usage and posting terms agreed separately.", pricing: "custom", featured: true },
      { type: "store-visit", label: "Store / Showroom Visit", description: "In-person appearance for launches, retail visits and openings.", pricing: "custom" },
    ],
  },
  {
    slug: "arjun-mehta",
    name: "Arjun Mehta",
    handle: "@arjuntrains",
    category: "Fitness",
    city: "Delhi NCR",
    languages: ["Hindi", "English"],
    reach: "1.8M",
    followers: 1800000,
    engagement: "8.1%",
    verified: false,
    responseTime: "Usually replies within 48h",
    image: "/creators/arjun-mehta.jpg",
    bio: "Fitness and performance creator for personal messages, appearances, health campaigns and sports-brand integrations.",
    tags: ["Fitness", "Sports", "Wellness"],
    services: [
      { type: "personal-video", label: "Personal Video Bite", description: "Personalised motivational or celebration message.", pricing: "fixed", fromPrice: 1999, delivery: "2–4 days", featured: true },
      { type: "video-call", label: "Video Call", description: "Short scheduled fan or community video call.", pricing: "fixed", fromPrice: 7999, delivery: "By schedule" },
      { type: "instagram-reel", label: "Instagram Reel", description: "Brand integration reel with deliverables agreed before confirmation.", pricing: "custom", featured: true },
      { type: "event-appearance", label: "Event Appearance", description: "Fitness events, launches, gyms and community appearances.", pricing: "custom" },
    ],
  },
  {
    slug: "kavya-malhotra",
    name: "Kavya Malhotra",
    handle: "@kavyaluxe",
    category: "Luxury",
    city: "Mumbai",
    languages: ["Hindi", "English"],
    reach: "3.1M",
    followers: 3100000,
    engagement: "5.4%",
    verified: false,
    responseTime: "Managed enquiries within 24h",
    image: "/creators/kavya-malhotra.jpg",
    bio: "Luxury, beauty and travel creator accepting premium campaigns, selected event appearances and personalised fan requests.",
    tags: ["Luxury", "Beauty", "Travel"],
    services: [
      { type: "anniversary", label: "Anniversary Wish", description: "Premium personalised recorded greeting.", pricing: "fixed", fromPrice: 4999, delivery: "4–7 days" },
      { type: "instagram-story", label: "Instagram Story", description: "Commercial story integration with brand approval workflow.", pricing: "custom" },
      { type: "collab-reel", label: "Collab Reel", description: "Instagram collaboration reel with campaign usage options.", pricing: "custom", featured: true },
      { type: "ambassador", label: "Brand Ambassador", description: "Long-term endorsement and ambassador enquiries.", pricing: "custom", featured: true },
    ],
  },
  {
    slug: "vikram-chawla",
    name: "Vikram Chawla",
    handle: "@buildwithvikram",
    category: "Business",
    city: "Bengaluru",
    languages: ["English", "Hindi"],
    reach: "760K",
    followers: 760000,
    engagement: "10.4%",
    verified: false,
    responseTime: "Usually replies within 24h",
    image: "/creators/vikram-chawla.jpg",
    bio: "Founder and business creator for startup, SaaS, fintech and professional audience campaigns.",
    tags: ["Business", "Startup", "Finance"],
    services: [
      { type: "personal-video", label: "Personal Video Bite", description: "Founder congratulations, career milestone or motivational message.", pricing: "fixed", fromPrice: 3499, delivery: "3–5 days" },
      { type: "podcast", label: "Podcast / Interview", description: "Guest appearance or sponsored conversation subject to fit.", pricing: "custom", featured: true },
      { type: "brand-promotion", label: "Brand Promotion", description: "Commercial integration across agreed channels and usage rights.", pricing: "custom", featured: true },
      { type: "event-appearance", label: "Event / Keynote", description: "Startup, corporate or business event appearance.", pricing: "custom" },
    ],
  },
  {
    slug: "meera-iyer",
    name: "Meera Iyer",
    handle: "@meeraontheroad",
    category: "Travel",
    city: "Bengaluru",
    languages: ["English", "Hindi", "Tamil"],
    reach: "2.0M",
    followers: 2000000,
    engagement: "7.3%",
    verified: false,
    responseTime: "Usually replies within 48h",
    image: "/creators/meera-iyer.jpg",
    bio: "Travel and experience creator for tourism, hospitality, mobility and destination-led campaigns.",
    tags: ["Travel", "Hospitality", "Adventure"],
    services: [
      { type: "birthday", label: "Birthday Wish", description: "Personalised travel-themed birthday message.", pricing: "fixed", fromPrice: 1999, delivery: "3–5 days" },
      { type: "instagram-reel", label: "Instagram Reel", description: "Destination or experience-led branded reel.", pricing: "custom", featured: true },
      { type: "brand-promotion", label: "Brand Campaign", description: "Integrated campaign with custom deliverables and usage rights.", pricing: "custom", featured: true },
      { type: "store-visit", label: "Property / Venue Visit", description: "Hotel, destination, venue or launch visit.", pricing: "custom" },
    ],
  },
  {
    slug: "priya-deshmukh",
    name: "Priya Deshmukh",
    handle: "@priyastyles",
    category: "Fashion",
    city: "Pune",
    languages: ["Hindi", "English", "Marathi"],
    reach: "1.5M",
    followers: 1500000,
    engagement: "7.9%",
    verified: false,
    responseTime: "Usually replies within 24h",
    image: "/creators/priya-deshmukh.jpg",
    bio: "Fashion and styling creator available for fan bites, launches, fashion partnerships and campaign work.",
    tags: ["Fashion", "Beauty", "Styling"],
    services: [
      { type: "personal-video", label: "Personal Video Bite", description: "Personalised celebration or fashion-fan message.", pricing: "fixed", fromPrice: 1499, delivery: "2–4 days", featured: true },
      { type: "instagram-story", label: "Instagram Story", description: "Story mention/integration for approved brands.", pricing: "custom" },
      { type: "collab-reel", label: "Collab Reel", description: "Creator + brand collaborative reel.", pricing: "custom", featured: true },
      { type: "store-visit", label: "Store Launch / Visit", description: "Retail launch, showroom visit or fashion event appearance.", pricing: "custom" },
    ],
  },
];

export const serviceCatalog = [
  { label: "Birthday Wishes", icon: "🎂", intent: "birthday", copy: "Personalised birthday video messages." },
  { label: "Anniversary", icon: "♥", intent: "anniversary", copy: "A custom message for a couple or milestone." },
  { label: "Personal Video Bite", icon: "▶", intent: "personal-video", copy: "Direct personalised recorded messages." },
  { label: "Instagram Reel", icon: "◎", intent: "instagram-reel", copy: "Creator-led promotional reels." },
  { label: "Collab Reel", icon: "✦", intent: "collab-reel", copy: "Joint-post collaborations for brands." },
  { label: "Store Visit", icon: "⌂", intent: "store-visit", copy: "Launches, showrooms and retail appearances." },
  { label: "Events & Gigs", icon: "◉", intent: "event-appearance", copy: "Appearances, openings and live events." },
  { label: "Brand Promotion", icon: "↗", intent: "brand-promotion", copy: "Custom campaigns, endorsements and usage rights." },
];

export const creatorCategories = ["All", "Fashion", "Fitness", "Lifestyle", "Luxury", "Travel", "Business", "Beauty", "Sports"];
export const creatorCities = ["All India", "Mumbai", "Delhi NCR", "Bengaluru", "Pune"];

export function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function findMarketplaceCreator(slug: string) {
  return marketplaceCreators.find((creator) => creator.slug === slug);
}
