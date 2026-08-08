import type { Destination } from "@/types/destination";

/** Phase 1 destinations. Presentational data only — the AI planner itself
 * works for any destination the user asks about; this list drives the
 * Explore/Home discovery grids. */
export const destinations: Destination[] = [
  {
    slug: "france",
    country: "France",
    cities: ["Paris", "Nice", "Lyon"],
    description: "Romance, art, and world-class cuisine along the Seine and the Riviera.",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    categories: ["Culture", "Food", "History"],
  },
  {
    slug: "italy",
    country: "Italy",
    cities: ["Rome", "Florence", "Venice"],
    description: "Ancient ruins, Renaissance art, and pasta in every piazza.",
    image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80",
    categories: ["History", "Food", "Culture"],
  },
  {
    slug: "japan",
    country: "Japan",
    cities: ["Tokyo", "Kyoto", "Osaka"],
    description: "Neon cities, quiet temples, and food worth crossing the world for.",
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80",
    categories: ["Food", "Culture", "Shopping"],
  },
  {
    slug: "thailand",
    country: "Thailand",
    cities: ["Bangkok", "Chiang Mai", "Phuket"],
    description: "Golden temples, island beaches, and legendary street food.",
    image: "https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=800&q=80",
    categories: ["Beaches", "Food", "Adventure"],
  },
  {
    slug: "united-arab-emirates",
    country: "United Arab Emirates",
    cities: ["Dubai", "Abu Dhabi"],
    description: "Futuristic skylines meet desert dunes and luxury escapes.",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    categories: ["Luxury", "Shopping", "Adventure"],
  },
  {
    slug: "turkey",
    country: "Turkey",
    cities: ["Istanbul", "Cappadocia", "Antalya"],
    description: "Where Europe meets Asia — bazaars, balloons, and Byzantine history.",
    image: "https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=800&q=80",
    categories: ["History", "Culture", "Adventure"],
  },
  {
    slug: "malaysia",
    country: "Malaysia",
    cities: ["Kuala Lumpur", "Penang", "Langkawi"],
    description: "Rainforest, street food markets, and skyline views from the Petronas Towers.",
    image: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=800&q=80",
    categories: ["Food", "Nature", "Family"],
  },
  {
    slug: "singapore",
    country: "Singapore",
    cities: ["Singapore"],
    description: "A gleaming garden city where every neighborhood tastes different.",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80",
    categories: ["Food", "Shopping", "Family"],
  },
  {
    slug: "united-kingdom",
    country: "United Kingdom",
    cities: ["London", "Edinburgh", "Manchester"],
    description: "Castles, countryside, and cities layered with centuries of history.",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80",
    categories: ["History", "Culture", "Nightlife"],
  },
  {
    slug: "united-states",
    country: "United States",
    cities: ["New York", "Los Angeles", "Miami"],
    description: "From skyscraper skylines to national parks — endless variety.",
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80",
    categories: ["Adventure", "Nightlife", "Shopping"],
  },
];

export const interestOptions = [
  "Food", "Nature", "Hiking", "Beaches", "History", "Museums", "Shopping",
  "Photography", "Adventure", "Nightlife", "Wildlife", "Luxury", "Family",
];

export const exploreCategories = [
  "Adventure", "Nature", "Food", "Culture", "Beaches", "Luxury", "History", "Shopping", "Family", "Nightlife",
];
