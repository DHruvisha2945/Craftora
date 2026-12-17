export const APP_NAME = "Craftora";

export const USER_ROLES = {
  CUSTOMER: "customer",
  ARTISAN: "artisan",
  ADMIN: "admin",
};

export const ORDER_STATUS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const PAYMENT_STATUS = {
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

export const PRODUCT_CATEGORIES = [
  {
    name: "Handmade Jewellery",
    slug: "handmade-jewellery",
    image: "/images/categories/jewellery.jpg",
  },
  {
    name: "Fashion & Accessories",
    slug: "fashion-accessories",
    image: "/images/categories/fashion.jpg",
  },
  {
    name: "Pottery & Ceramics",
    slug: "pottery-ceramics",
    image: "/images/categories/pottery.jpg",
  },
  {
    name: "Art & Paintings",
    slug: "art-paintings",
    image: "/images/categories/art.jpg",
  },
  {
    name: "Home Decor",
    slug: "home-decor",
    image: "/images/categories/home-decor.jpg",
  },
  {
    name: "Gifts & Lifestyle",
    slug: "gifts-lifestyle",
    image: "/images/categories/gifts.jpg",
  },
];

export const PRODUCT_SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
  { label: "Name: A to Z", value: "name-asc" },
];

export const BRAND = {
  colors: {
    warmAlabaster: "#F7F3EB",
    deepIndigo: "#1D3557",
    charcoalEspresso: "#38302E",
    antiqueBrass: "#B58338",
  },
};