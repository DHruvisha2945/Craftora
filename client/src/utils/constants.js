export const APP_NAME = "Craftora";

export const FREE_SHIPPING_THRESHOLD = 1499;
export const STANDARD_SHIPPING_FEE = 99;

export const USER_ROLES = {
  CUSTOMER: "customer",
  ARTISAN: "artisan",
  ADMIN: "admin",
};

export const ORDER_STATUS_LABELS = {
  pending: "Pending",
  placed: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  rejected: "Cancelled",
};

export const PRODUCT_CATEGORIES = [
  {
    name: "Handmade Jewellery",
    slug: "handmade-jewellery",
    image: "/images/categories/jewellery.jpg",
    tagline: "Adornments shaped by hand",
  },
  {
    name: "Fashion & Accessories",
    slug: "fashion-accessories",
    image: "/images/categories/fashion.jpg",
    tagline: "Handloom weaves & embroidery",
  },
  {
    name: "Pottery & Ceramics",
    slug: "pottery-ceramics",
    image: "/images/categories/pottery.jpg",
    tagline: "Wheel-thrown earth & mineral glazes",
  },
  {
    name: "Art & Paintings",
    slug: "art-paintings",
    image: "/images/categories/art.jpg",
    tagline: "Folk traditions & studio prints",
  },
  {
    name: "Home Decor",
    slug: "home-decor",
    image: "/images/categories/home-decor.jpg",
    tagline: "Warm textures for mindful spaces",
  },
  {
    name: "Gifts & Lifestyle",
    slug: "gifts-lifestyle",
    image: "/images/categories/gifts.jpg",
    tagline: "Meaningful keepsakes & hampers",
  },
];

export const CURATED_COLLECTIONS = [
  {
    number: "01",
    slug: "the-artisan-edit",
    name: "The Artisan Edit",
    tagline: "SIGNATURE STUDIO PIECES",
    description:
      "Standout creations showcasing patient regional craft—from etched lotus jewellery to wheel-thrown stoneware.",
    image: "/images/collections/jewels.jpg",
  },
  {
    number: "02",
    slug: "everyday-handmade",
    name: "Everyday Handmade",
    tagline: "UNHURRIED DAILY RITUALS",
    description:
      "Handloom totes, rustic clay coffee mugs, and breathable scarves crafted to bring quiet beauty to each day.",
    image: "/images/products/handwoven-everyday-tote.jpg",
  },
  {
    number: "03",
    slug: "heritage-at-home",
    name: "Heritage at Home",
    tagline: "WARMTH FOR LIVING SPACES",
    description:
      "Carved timber accents, terracotta planters, Madhubani paintings, and macrame tapestries for grounded interiors.",
    image: "/images/collections/home.jpg",
  },
  {
    number: "04",
    slug: "thoughtful-gifting",
    name: "Thoughtful Gifting",
    tagline: "MEMORABLE HANDMADE KEEPSAKES",
    description:
      "Curated gift hampers, hand-stitched cotton journals, and keepsake boxes meant to be cherished for years.",
    image: "/images/collections/gifts.jpg",
  },
  {
    number: "05",
    slug: "contemporary-craft",
    name: "Contemporary Craft",
    tagline: "TRADITION IN MODERN FORM",
    description:
      "Clean silhouettes and natural palettes uniting timeless Indian handcraft techniques with modern sensibility.",
    image: "/images/products/earthbound-ceramic-vase.jpg",
  },
];

export const PRODUCT_SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
  { label: "Name: A–Z", value: "name-asc" },
];

export const BRAND = {
  tagline: "Made by hand. Meant to be cherished.",
  storyLine: "Behind every creation, there is a creator.",
  colors: {
    warmIvory: "#F7F1E5",
    softParchment: "#EFE5D3",
    deepIndigo: "#1E3557",
    terracottaClay: "#B85A3A",
    burntSienna: "#964428",
    antiqueBrass: "#C59B27",
  },
};
