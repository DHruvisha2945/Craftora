require("dotenv").config();

const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/userModel");
const Category = require("./models/categoryModel");
const ArtisanProfile = require("./models/artisanProfileModel");
const Product = require("./models/productModel");

const normalizeSlug = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const CATEGORIES = [
  {
    name: "Handmade Jewellery",
    aliases: ["Handmade Jewellery", "Handmade Jewelry"],
    description:
      "Intricately crafted earrings, terracotta necklaces, and pearl bracelets shaped by independent jewellery makers.",
    image: "/images/categories/jewellery.jpg"
  },
  {
    name: "Fashion & Accessories",
    aliases: ["Fashion & Accessories", "Fashion and Accessories"],
    description:
      "Handwoven cotton totes, embroidered sling bags, brocade pouches, and soft woven scarves made for everyday elegance.",
    image: "/images/categories/fashion.jpg"
  },
  {
    name: "Pottery & Ceramics",
    aliases: ["Pottery & Ceramics", "Pottery and Ceramics"],
    description:
      "Wheel-thrown vases, rustic clay mugs, glazed serving platters, and hand-glazed ceramic bowls fired in small studio kilns.",
    image: "/images/categories/pottery.jpg"
  },
  {
    name: "Art & Paintings",
    aliases: ["Art & Paintings", "Art and Paintings"],
    description:
      "Expressive Indian folk art, Rajasthani miniature works, botanical archival prints, and original hand-painted canvases.",
    image: "/images/categories/art.jpg"
  },
  {
    name: "Home Decor",
    aliases: ["Home Decor"],
    description:
      "Carved wooden table accents, painted wooden lamps, earthy terracotta planters, and knotted macrame wall hangings.",
    image: "/images/categories/home-decor.jpg"
  },
  {
    name: "Gifts & Lifestyle",
    aliases: ["Gifts & Lifestyle", "Gifts and Lifestyle"],
    description:
      "Thoughtfully curated gift hampers, handmade paper journals, artisan candles, and decorative keepsake boxes.",
    image: "/images/categories/gifts.jpg"
  }
];

const ARTISANS = [
  {
    email: "meera123@example.com",
    name: "Meera",
    shopName: "Meera's Handmade Studio",
    tagline: "Delicate Adornments & Folk Motifs",
    description:
      "Creating lotus-inspired metal jewellery, oxidised silver jhumkas, hand-painted terracotta necklaces, and heritage folk art rooted in Gujarat and Rajasthan.",
    story:
      "Meera began sketching floral motifs in Vadodara before turning to metalwork, miniature folk brushwork, and painted terracotta jewellery. Each piece is finished in small batches so no two creations carry the exact same brushstroke.",
    profileImage: "/images/artisans/meera.jpg",
    city: "Vadodara",
    state: "Gujarat",
    specialties: ["Handmade Jewellery", "Terracotta Adornments", "Folk Art"]
  },
  {
    email: "ananya@craftora.demo",
    name: "Ananya",
    shopName: "Ananya Loom & Thread",
    tagline: "Slow-Woven Textiles & Fibre Craft",
    description:
      "Weaving natural cotton totes, hand-embroidered sling bags, brocade pouches, macrame wall hangings, and thoughtful lifestyle hampers.",
    story:
      "Working with handloom cotton, brocade weaves, and natural dyes in Jaipur, Ananya designs tactile accessories and home textiles built for unhurried daily rituals.",
    profileImage: "/images/artisans/ananya.jpg",
    city: "Jaipur",
    state: "Rajasthan",
    specialties: ["Handwoven Textiles", "Embroidery", "Macrame Decor"]
  },
  {
    email: "arjun@craftora.demo",
    name: "Arjun",
    shopName: "Arjun Clay & Timber",
    tagline: "Earthbound Pottery & Carved Wood",
    description:
      "Shaping wheel-thrown stoneware vases, rustic clay mugs, glazed serving platters, carved wooden accents, and warm studio lamps.",
    story:
      "Trained in a family pottery workshop in Khurja, Arjun pairs raw mineral glazes with seasoned timber to bring calm, tactile craft into everyday dining and living spaces.",
    profileImage: "/images/artisans/arjun.jpg",
    city: "Khurja",
    state: "Uttar Pradesh",
    specialties: ["Pottery & Ceramics", "Carved Wood", "Terracotta Planters"]
  }
];

const CATALOG_PRODUCTS = [
  // 1. HANDMADE JEWELLERY (4 products)
  {
    name: "Lotus Bloom Earrings",
    category: "Handmade Jewellery",
    artisanEmail: "meera123@example.com",
    price: 1299,
    stock: 15,
    images: [
      "/images/products/lotus-bloom-earrings.jpg",
      "/images/products/lotus-bloom-earrings-angle.jpg",
      "/images/products/lotus-bloom-earrings-closeup.jpg",
      "/images/products/lotus-bloom-earrings-detail.jpg",
      "/images/products/lotus-bloom-earrings-lifestyle.jpg"
    ],
    shortDescription:
      "Hand-shaped antique gold-tone lotus drop earrings with fine etched petal detailing.",
    description:
      "Inspired by sacred temple lotus motifs, these handcrafted drop earrings balance airy movement with sculpted petal ridges and milgrain edges. Finished with a warm antique-brass sheen, they elevate cotton kurtas, linen sarees, and evening silhouettes alike.",
    materials: "Handcrafted brass alloy with antique gold-tone finish",
    craftsmanship: "Hand-cast, etched radial veining, and French hook earwires crafted in Vadodara",
    color: "Antique Brass Gold",
    dimensions: "4 cm × 3 cm",
    weight: "25 g (pair)",
    careInstructions:
      "Keep away from water, perfume, and sprays. Wipe gently with a soft dry cloth and store in a fabric pouch.",
    collectionTags: ["the-artisan-edit", "everyday-handmade", "contemporary-craft"],
    isFeatured: true
  },
  {
    name: "Terracotta Statement Necklace",
    category: "Handmade Jewellery",
    artisanEmail: "meera123@example.com",
    price: 1599,
    stock: 10,
    images: [
      "/images/products/terracotta-necklace.jpg",
      "/images/products/terracotta-necklace-angle.jpg",
      "/images/products/terracotta-necklace-lifestyle.jpg"
    ],
    shortDescription:
      "Kiln-baked clay pendant adorned with floral stone accents and rose-pink clay beads on a braided dori cord.",
    description:
      "Each bead and crescent motif on this terracotta statement necklace is hand-moulded from natural river clay, sun-dried, kiln-fired, and painted with vibrant pigments. Lightweight yet expressive, it brings warm regional character to festive and contemporary attire.",
    materials: "Natural kiln-fired terracotta clay, decorative stones, braided dori cord",
    craftsmanship: "Hand-moulded, kiln-fired, and brush-painted",
    color: "Terracotta, Rose Pink & Bronze",
    dimensions: "45 cm adjustable cord",
    weight: "95 g",
    careInstructions:
      "Avoid impact and direct water exposure. Store flat in a cushioned box.",
    collectionTags: ["the-artisan-edit", "heritage-at-home", "thoughtful-gifting"],
    isFeatured: false
  },
  {
    name: "Pearl Drop Bracelet",
    category: "Handmade Jewellery",
    artisanEmail: "meera123@example.com",
    price: 899,
    stock: 20,
    images: [
      "/images/products/pearl-bracelet.jpg",
      "/images/products/pearl-bracelet-angle.jpg",
      "/images/products/pearl-bracelet-closeup.jpg"
    ],
    shortDescription:
      "Delicate freshwater-style seed pearls intertwined along slender hand-wrapped brass wire.",
    description:
      "Designed for understated everyday grace, this handmade bracelet pairs luminous pearl clusters with fine hand-wrapped brass wire and a secure clasp. Wear it solo for subtle polish or layered beside woven bangles.",
    materials: "Decorative seed pearls and hand-wrapped brass wire",
    craftsmanship: "Hand-twisted wirework with spring-ring clasp",
    color: "Ivory Pearl & Warm Gold",
    dimensions: "Adjustable 16–20 cm",
    weight: "28 g",
    careInstructions:
      "Store separately in a dry jewellery box. Wipe clean with a soft cloth after wear.",
    collectionTags: ["everyday-handmade", "thoughtful-gifting", "contemporary-craft"],
    isFeatured: true
  },
  {
    name: "Oxidised Silver Jhumkas",
    category: "Handmade Jewellery",
    artisanEmail: "meera123@example.com",
    price: 1450,
    stock: 14,
    images: [
      "/images/products/oxidised-silver-jhumkas.jpg"
    ],
    shortDescription:
      "Handcrafted oxidised silver bell jhumkas with floral mandala studs and delicate ghungroo drops.",
    description:
      "Detailed with carved paisley filigree, blackened patina recesses, twisted rope rims, and a fringe of tiny silver ghungroo beads, these classic jhumkas echo traditional Gujarati silverwork while remaining comfortable for all-day wear.",
    materials: "Oxidised sterling-finish silver alloy",
    craftsmanship: "Hand-carved filigree dome with soldered bead drops",
    color: "Antique Oxidised Silver",
    dimensions: "4.5 cm drop × 2.5 cm dome width",
    weight: "32 g (pair)",
    careInstructions:
      "Store in an airtight zip pouch away from moisture and perfumes. Buff lightly with a silver polishing cloth.",
    collectionTags: ["the-artisan-edit", "heritage-at-home"],
    isFeatured: true
  },

  // 2. FASHION & ACCESSORIES (4 products)
  {
    name: "Handwoven Everyday Tote",
    category: "Fashion & Accessories",
    artisanEmail: "ananya@craftora.demo",
    price: 999,
    stock: 12,
    images: [
      "/images/products/handwoven-everyday-tote.jpg",
      "/images/products/handwoven-everyday-tote-angle.jpg"
    ],
    shortDescription:
      "Textured cream & indigo chevron handloom cotton tote finished with woven tassel trim and sturdy straps.",
    description:
      "Woven on traditional looms from breathable heavy-gauge cotton, this everyday tote carries books, market finds, and daily essentials effortlessly. Its natural weave and playful pom-trim celebrate authentic handspun craft.",
    materials: "100% handwoven cotton canvas",
    craftsmanship: "Handloom-woven fabric with double-stitched seams",
    color: "Cream Ivory & Deep Indigo",
    dimensions: "35 cm × 30 cm × 10 cm",
    weight: "340 g",
    careInstructions:
      "Spot clean with mild soap and cold water. Air dry in shade.",
    collectionTags: ["everyday-handmade", "contemporary-craft"],
    isFeatured: true
  },
  {
    name: "Traditional Embroidered Sling Bag",
    category: "Fashion & Accessories",
    artisanEmail: "ananya@craftora.demo",
    price: 1499,
    stock: 8,
    images: [
      "/images/products/embroidered-sling-bag.jpg",
      "/images/products/embroidered-sling-bag-angle.jpg"
    ],
    shortDescription:
      "Deep indigo cotton crossbody bag enriched with dense floral thread embroidery and tan leather strap.",
    description:
      "Featuring botanical floral stitchwork inspired by western Indian folk textiles, this structured sling bag pairs a rounded embroidered flap with antique brass D-rings and an adjustable crossbody strap.",
    materials: "Handloom cotton outer, embroidery threads, brass hardware, leather-style strap",
    craftsmanship: "Hand-embroidered motifs finished in Jaipur",
    color: "Deep Indigo, Terracotta & Tan",
    dimensions: "22 cm × 18 cm × 6 cm",
    weight: "280 g",
    careInstructions:
      "Dry clean recommended. Keep away from prolonged moisture.",
    collectionTags: ["the-artisan-edit", "thoughtful-gifting"],
    isFeatured: false
  },
  {
    name: "Handwoven Cotton Scarf",
    category: "Fashion & Accessories",
    artisanEmail: "ananya@craftora.demo",
    price: 799,
    stock: 18,
    images: [
      "/images/products/cotton-scarf.jpg"
    ],
    shortDescription:
      "Featherlight handloom cotton stole with textured selvedge borders and tassel ends.",
    description:
      "Spun for year-round comfort, this airy cotton scarf drapes softly across the shoulders and softens further with every wash. Subtle woven stripes lend quiet depth to minimalist wardrobes.",
    materials: "Fine handspun cotton",
    craftsmanship: "Handloom-woven with hand-knotted fringe",
    color: "Natural Oatmeal & Terracotta Stripe",
    dimensions: "180 cm × 50 cm",
    weight: "145 g",
    careInstructions:
      "Gentle hand wash in cold water with mild detergent. Dry flat in shade.",
    collectionTags: ["everyday-handmade", "thoughtful-gifting", "contemporary-craft"],
    isFeatured: true
  },
  {
    name: "Artisan Embroidered Pouch",
    category: "Fashion & Accessories",
    artisanEmail: "ananya@craftora.demo",
    price: 1150,
    stock: 11,
    images: [
      "/images/products/artisan-embroidered-pouch.jpg",
      "/images/products/artisan-embroidered-pouch-angle.jpg",
      "/images/products/artisan-embroidered-pouch-closeup.jpg",
      "/images/products/artisan-embroidered-pouch-detail.jpg",
      "/images/products/artisan-embroidered-pouch-lifestyle.jpg"
    ],
    shortDescription:
      "Structured woven silk-brocade clasp pouch with braided cord handles and botanical landscape weave.",
    description:
      "Crafted in intricate jacquard brocade with braided indigo handles and a toggle clasp, this heirloom-style pouch holds evening essentials, jewellery, or travel keepsakes with refined artistry.",
    materials: "Woven silk-blend brocade fabric, cotton lining, braided cord handle",
    craftsmanship: "Loom-woven patterned brocade with hand-braided trim",
    color: "Slate Indigo, Gold & Terracotta",
    dimensions: "21 cm × 14 cm × 9 cm",
    weight: "210 g",
    careInstructions:
      "Spot clean gently or dry clean. Store stuffed with acid-free tissue.",
    collectionTags: ["the-artisan-edit", "thoughtful-gifting"],
    isFeatured: false
  },

  // 3. POTTERY & CERAMICS (4 products)
  {
    name: "Earthbound Ceramic Vase",
    category: "Pottery & Ceramics",
    artisanEmail: "arjun@craftora.demo",
    price: 1899,
    stock: 9,
    images: [
      "/images/products/earthbound-ceramic-vase.jpg"
    ],
    shortDescription:
      "Wheel-thrown stoneware vase finished in a tactile matte oatmeal mineral glaze.",
    description:
      "Turned on the potter's wheel and fired at high temperature, this sculptural ceramic vase pairs a gently tapered neck with an organic speckled stoneware body. Beautiful with dried pampas stems or fresh seasonal blooms.",
    materials: "High-fired stoneware clay and lead-free mineral glaze",
    craftsmanship: "Wheel-thrown and kiln-fired in Khurja",
    color: "Speckled Oatmeal & Warm Sand",
    dimensions: "25 cm height × 12 cm diameter",
    weight: "850 g",
    careInstructions:
      "Wipe exterior with a damp cloth; rinse interior with warm water and mild soap.",
    collectionTags: ["the-artisan-edit", "heritage-at-home", "contemporary-craft"],
    isFeatured: true
  },
  {
    name: "Rustic Clay Coffee Mug",
    category: "Pottery & Ceramics",
    artisanEmail: "arjun@craftora.demo",
    price: 599,
    stock: 22,
    images: [
      "/images/products/clay-coffee-mug.jpg"
    ],
    shortDescription:
      "Hand-thrown stoneware coffee mug with an unglazed warm clay foot and comfortable handle.",
    description:
      "Shaped for slow mornings, this tactile mug retains warmth naturally while showcasing subtle throwing rings beneath an earthy glaze. Each mug carries the quiet signature of the potter's hands.",
    materials: "Food-safe glazed stoneware clay",
    craftsmanship: "Wheel-thrown with hand-pulled handle",
    color: "Rustic Sienna & Cream Glaze",
    dimensions: "10 cm height × 9 cm diameter (300 ml)",
    weight: "310 g",
    careInstructions:
      "Hand wash with mild detergent. Avoid thermal shock from freezer to boiling water.",
    collectionTags: ["everyday-handmade", "thoughtful-gifting"],
    isFeatured: false
  },
  {
    name: "Handcrafted Ceramic Bowl",
    category: "Pottery & Ceramics",
    artisanEmail: "arjun@craftora.demo",
    price: 899,
    stock: 14,
    images: [
      "/images/products/ceramic-bowl.jpg"
    ],
    shortDescription:
      "Deep artisan serving bowl with organic rim contours and satin ivory glaze.",
    description:
      "Crafted on a slow wheel for everyday meals and shared table gatherings, this ceramic bowl features an undulating hand-finished rim and a durable satin glaze that frames warm dishes beautifully.",
    materials: "Lead-free glazed ceramic stoneware",
    craftsmanship: "Wheel-thrown and twice kiln-fired",
    color: "Warm Cream & Raw Clay Rim",
    dimensions: "16 cm diameter × 6 cm depth",
    weight: "410 g",
    careInstructions:
      "Wash gently with soft sponge and mild dish soap.",
    collectionTags: ["everyday-handmade", "heritage-at-home"],
    isFeatured: true
  },
  {
    name: "Ceramic Serving Platter",
    category: "Pottery & Ceramics",
    artisanEmail: "arjun@craftora.demo",
    price: 1650,
    stock: 8,
    images: [
      "/images/products/ceramic-serving-platter.jpg"
    ],
    shortDescription:
      "Hand-painted underglaze blue, turquoise, and charcoal geometric ceramic serving platter.",
    description:
      "Finished with intricate underglaze brushwork beneath a luminous clear glaze, this generous ceramic platter serves equally well for festive hospitality or as a wall-mounted decorative centerpiece.",
    materials: "Glazed earthenware clay with mineral underglaze pigments",
    craftsmanship: "Hand-formed and brush-decorated prior to glazing",
    color: "Cobalt Indigo, Turquoise & Ivory",
    dimensions: "30 cm diameter × 3.5 cm height",
    weight: "920 g",
    careInstructions:
      "Hand wash gently with mild soap. Avoid abrasive scrubbers.",
    collectionTags: ["the-artisan-edit", "heritage-at-home"],
    isFeatured: false
  },

  // 4. ART & PAINTINGS (4 products)
  {
    name: "Botanical Art Print",
    category: "Art & Paintings",
    artisanEmail: "meera123@example.com",
    price: 1499,
    stock: 11,
    images: [
      "/images/products/botanical-art-print.jpg"
    ],
    shortDescription:
      "Fine-art botanical study printed on textured deckle-style cotton rag paper.",
    description:
      "Drawn from Indian medicinal flora and wild courtyard foliage, this serene botanical study is reproduced with pigment inks on archival textured paper. Ideal for quiet study corners, reading nooks, or gallery walls.",
    materials: "300 gsm cotton rag archival paper and pigment ink",
    craftsmanship: "Original illustration reproduced in small studio editions",
    color: "Muted Sage, Charcoal & Parchment",
    dimensions: "30 cm × 40 cm (unframed)",
    weight: "190 g",
    careInstructions:
      "Keep away from direct sunlight and humidity. Frame behind glass for longevity.",
    collectionTags: ["the-artisan-edit", "contemporary-craft"],
    isFeatured: true
  },
  {
    name: "Traditional Madhubani Artwork",
    category: "Art & Paintings",
    artisanEmail: "meera123@example.com",
    price: 2499,
    stock: 5,
    images: [
      "/images/products/madhubani-artwork.jpg"
    ],
    shortDescription:
      "Hand-painted Mithila folk composition with fine double-line kachni and bharni strokes.",
    description:
      "Rooted in the storied Madhubani painting lineage, this original composition weaves sacred flora, birds, and geometric borders using fine nib pens and natural-toned mineral pigments on handmade paper.",
    materials: "Handmade cotton paper and mineral-tone pigments",
    craftsmanship: "Hand-drawn and painted with fine nibs and brushes",
    color: "Indigo, Ochre, Terracotta & Crimson Accents",
    dimensions: "35 cm × 45 cm",
    weight: "240 g",
    careInstructions:
      "Store flat in dry conditions until framed. Avoid direct moisture.",
    collectionTags: ["the-artisan-edit", "heritage-at-home"],
    isFeatured: false
  },
  {
    name: "Floral Canvas Painting",
    category: "Art & Paintings",
    artisanEmail: "ananya@craftora.demo",
    price: 1999,
    stock: 6,
    images: [
      "/images/products/floral-canvas.jpg"
    ],
    shortDescription:
      "Textured impasto acrylic floral painting on stretched cotton canvas.",
    description:
      "Layered palette-knife brushwork brings soft movement and warm earthy tones to this original floral canvas. Ready to anchor an entryway console, living room wall, or sunlit bedroom.",
    materials: "Stretched cotton canvas and artist-grade acrylics",
    craftsmanship: "Hand-painted original studio work",
    color: "Warm Ochre, Terracotta & Ivory",
    dimensions: "40 cm × 50 cm",
    weight: "620 g",
    careInstructions:
      "Dust lightly with a dry soft brush. Keep away from damp walls and harsh sunlight.",
    collectionTags: ["heritage-at-home", "contemporary-craft"],
    isFeatured: true
  },
  {
    name: "Rajasthani Miniature Painting",
    category: "Art & Paintings",
    artisanEmail: "meera123@example.com",
    price: 2799,
    stock: 4,
    images: [
      "/images/products/rajasthani-miniature-painting.jpg"
    ],
    shortDescription:
      "Detailed Rajasthani court-style miniature framed by hand-drawn gilded floral borders.",
    description:
      "Painted with single-hair squirrel-style fine brushes in the classic Rajasthani miniature tradition, this vibrant composition showcases expressive portraiture, jewel-toned drapery, and ornate foliate border scrollwork.",
    materials: "Archival paper, mineral pigments, antique gold-tone ink",
    craftsmanship: "Traditional miniature brushwork and fine border illumination",
    color: "Saffron, Emerald, Indigo & Gold",
    dimensions: "28 cm × 38 cm",
    weight: "210 g",
    careInstructions:
      "Frame behind UV-protective glass away from damp areas.",
    collectionTags: ["the-artisan-edit", "heritage-at-home"],
    isFeatured: false
  },

  // 5. HOME DECOR (4 products)
  {
    name: "Handcrafted Wooden Table Decor",
    category: "Home Decor",
    artisanEmail: "arjun@craftora.demo",
    price: 1199,
    stock: 9,
    images: [
      "/images/products/wooden-table-decor.jpg"
    ],
    shortDescription:
      "Hand-carved solid hardwood sculpture rubbed with natural beeswax finish.",
    description:
      "Carved from seasoned Indian timber and sanded by hand to reveal rich grain lines, this sculptural accent adds grounded warmth to bookshelves, coffee tables, and work desks.",
    materials: "Seasoned Indian hardwood with natural oil and wax finish",
    craftsmanship: "Hand-carved and hand-burnished",
    color: "Warm Walnut Timber",
    dimensions: "18 cm × 12 cm × 8 cm",
    weight: "450 g",
    careInstructions:
      "Wipe with a soft dry cloth. Avoid water soaking or harsh chemical cleaners.",
    collectionTags: ["heritage-at-home", "contemporary-craft"],
    isFeatured: true
  },
  {
    name: "Decorative Terracotta Planter",
    category: "Home Decor",
    artisanEmail: "arjun@craftora.demo",
    price: 749,
    stock: 15,
    images: [
      "/images/products/terracotta-planter.jpg"
    ],
    shortDescription:
      "Breathable hand-thrown terracotta pot with subtle carved geometric band.",
    description:
      "Porous natural terracotta helps plant roots breathe and regulate moisture, while subtle etched bands elevate this classic planter for indoor balconies, window sills, and sunlit corners.",
    materials: "Natural kiln-fired terracotta clay",
    craftsmanship: "Wheel-thrown and hand-etched",
    color: "Natural Sunbaked Terracotta",
    dimensions: "15 cm diameter × 14 cm height",
    weight: "520 g",
    careInstructions:
      "Use with a protective saucer indoors. Rinse gently when repotting.",
    collectionTags: ["everyday-handmade", "heritage-at-home"],
    isFeatured: false
  },
  {
    name: "Handmade Macrame Wall Hanging",
    category: "Home Decor",
    artisanEmail: "ananya@craftora.demo",
    price: 1699,
    stock: 7,
    images: [
      "/images/products/macrame-wall-hanging.jpg"
    ],
    shortDescription:
      "Intricately hand-knotted unbleached cotton cord wall tapestry on a natural wood dowel.",
    description:
      "Hours of rhythmic square and clove-hitch knotting shape this calming ivory wall hanging. Suspended from a smoothed timber dowel, it softens acoustic echoes and adds artisan texture to living rooms.",
    materials: "Braided natural cotton macrame cord, seasoned wooden dowel",
    craftsmanship: "Hand-knotted over 8–10 hours in Jaipur",
    color: "Warm Ivory",
    dimensions: "45 cm width × 65 cm drop",
    weight: "410 g",
    careInstructions:
      "Dust gently with a lint roller or soft brush; do not machine wash.",
    collectionTags: ["the-artisan-edit", "heritage-at-home", "contemporary-craft"],
    isFeatured: true
  },
  {
    name: "Wooden Table Lamp",
    category: "Home Decor",
    artisanEmail: "arjun@craftora.demo",
    price: 2299,
    stock: 6,
    images: [
      "/images/products/wooden-table-lamp.jpg"
    ],
    shortDescription:
      "Hand-turned tripod wooden bedside lamp with miniature folk painting and pleated fringed shade.",
    description:
      "Turned from dark seasoned wood on a hand lathe and embellished with delicate folk figure brushwork, this tripod table lamp pairs heritage craftsmanship with a softly diffused pleated textile shade.",
    materials: "Hand-turned painted wood base, pleated textile shade with braided trim",
    craftsmanship: "Lathe-turned timber with hand-painted folk motifs",
    color: "Ebony Timber, Deep Crimson & Antique Gold Trim",
    dimensions: "48 cm total height × 24 cm shade diameter",
    weight: "1.1 kg",
    careInstructions:
      "Dust shade gently with a soft dry brush; wipe wooden base with a dry cloth. Unplug before cleaning.",
    collectionTags: ["heritage-at-home", "the-artisan-edit"],
    isFeatured: false
  },

  // 6. GIFTS & LIFESTYLE (4 products)
  {
    name: "Handcrafted Gift Hamper",
    category: "Gifts & Lifestyle",
    artisanEmail: "ananya@craftora.demo",
    price: 1799,
    stock: 10,
    images: [
      "/images/products/handcrafted-gift-hamper.jpg"
    ],
    shortDescription:
      "Curated celebratory keepsake box pairing handmade stationery, woven textiles, and ceramic accents.",
    description:
      "Thoughtfully assembled for housewarmings, festivals, and milestone celebrations, this artisan gift hamper brings together tactile handmade essentials wrapped in reusable ribboned craft packaging.",
    materials: "Assorted handmade cotton, ceramic, and paper creations in rigid keepsake box",
    craftsmanship: "Curated multi-craft gift edition",
    color: "Warm Ivory, Brass & Terracotta Accents",
    dimensions: "30 cm × 25 cm × 12 cm",
    weight: "900 g",
    careInstructions:
      "Store in a cool, dry place. Handle enclosed ceramic pieces carefully.",
    collectionTags: ["the-artisan-edit", "thoughtful-gifting"],
    isFeatured: true
  },
  {
    name: "Artisan Handmade Journal",
    category: "Gifts & Lifestyle",
    artisanEmail: "meera123@example.com",
    price: 699,
    stock: 25,
    images: [
      "/images/products/handmade-journal.jpg"
    ],
    shortDescription:
      "Hand-stitched cotton-rag paper notebook bound in a textured heritage cover.",
    description:
      "Bound using traditional long-stitch spine work with thick, bleed-resistant handmade sheets inside, this journal invites daily sketching, travel notes, and unhurried reflections.",
    materials: "Upcycled cotton handmade paper and woven fabric-wrapped cover",
    craftsmanship: "Hand-bound and stitched without harsh adhesives",
    color: "Natural Parchment & Indigo Binding",
    dimensions: "21 cm × 15 cm (120 unruled pages)",
    weight: "290 g",
    careInstructions:
      "Keep dry and store away from direct moisture.",
    collectionTags: ["everyday-handmade", "thoughtful-gifting"],
    isFeatured: false
  },
  {
    name: "Decorative Handmade Gift Box",
    category: "Gifts & Lifestyle",
    artisanEmail: "meera123@example.com",
    price: 899,
    stock: 12,
    images: [
      "/images/products/handmade-gift-box.jpg"
    ],
    shortDescription:
      "Sturdy fabric-clad keepsake chest for jewellery, letters, and treasured gifts.",
    description:
      "Wrapped in rich artisan-printed paper and lined softly inside, this decorative keepsake box turns gift presentation into a lasting heirloom for dressing tables and study shelves.",
    materials: "Recycled rigid board, decorative handmade paper, cotton lining",
    craftsmanship: "Hand-mitered corners and lined interior",
    color: "Indigo, Gold & Terracotta Motif",
    dimensions: "18 cm × 14 cm × 8 cm",
    weight: "260 g",
    careInstructions:
      "Wipe lightly with a dry cloth. Keep away from water.",
    collectionTags: ["thoughtful-gifting", "heritage-at-home"],
    isFeatured: true
  },
  {
    name: "Handmade Scented Candle",
    category: "Gifts & Lifestyle",
    artisanEmail: "ananya@craftora.demo",
    price: 649,
    stock: 18,
    images: [
      "/images/products/handmade-scented-candle.jpg"
    ],
    shortDescription:
      "Hand-poured warm spiced wax pillar candle crafted with a braided cotton wick.",
    description:
      "Poured in small studio batches for an even, warm glow, this natural-wax pillar candle fills evening spaces with calm ambient warmth and subtle warm spice notes—an effortless gift or self-care staple.",
    materials: "Natural wax blend, essential aromatic oils, unbleached cotton wick",
    craftsmanship: "Hand-poured in small batches",
    color: "Warm Terracotta Amber",
    dimensions: "8 cm diameter × 10 cm height",
    weight: "360 g",
    careInstructions:
      "Trim wick to 5 mm before each lighting. Place on a heat-safe tray away from drafts.",
    collectionTags: ["everyday-handmade", "thoughtful-gifting", "contemporary-craft"],
    isFeatured: false
  }
];

async function seedCatalog() {
  await connectDB();

  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    let doc = await Category.findOne({ name: { $in: cat.aliases } });

    if (doc) {
      doc.name = cat.name;
      doc.description = cat.description;
      doc.image = cat.image;
      doc.isActive = true;
      await doc.save();
    } else {
      doc = await Category.create({
        name: cat.name,
        description: cat.description,
        image: cat.image,
        isActive: true
      });
    }

    categoryMap.set(cat.name, doc._id);
  }

  const defaultPasswordHash = await bcrypt.hash("CraftoraArtisan@2026", 10);
  const artisanMap = new Map();

  for (const art of ARTISANS) {
    let user = await User.findOne({ email: art.email });
    if (!user) {
      user = await User.create({
        name: art.name,
        email: art.email,
        password: defaultPasswordHash,
        role: "artisan",
        artisanStatus: "approved"
      });
    } else {
      user.role = "artisan";
      user.artisanStatus = "approved";
      if (!user.name) user.name = art.name;
      await user.save();
    }

    await ArtisanProfile.findOneAndUpdate(
      { artisan: user._id },
      {
        $set: {
          shopName: art.shopName,
          tagline: art.tagline,
          description: art.description,
          story: art.story,
          profileImage: art.profileImage,
          city: art.city,
          state: art.state,
          country: "India",
          specialties: art.specialties,
          isPublished: true
        },
        $setOnInsert: { artisan: user._id }
      },
      { upsert: true, returnDocument: "after" }
    );

    artisanMap.set(art.email, user._id);
  }

  let created = 0;
  let updated = 0;

  for (const item of CATALOG_PRODUCTS) {
    const categoryId = categoryMap.get(item.category);
    const artisanId = artisanMap.get(item.artisanEmail);
    const existing = await Product.findOne({ name: item.name });

    const payload = {
      name: item.name,
      slug: normalizeSlug(item.name),
      shortDescription: item.shortDescription,
      description: item.description,
      price: item.price,
      mainImage: item.images[0] || "",
      images: item.images,
      category: categoryId,
      artisan: artisanId,
      stock: item.stock,
      materials: item.materials,
      craftsmanship: item.craftsmanship,
      color: item.color,
      dimensions: item.dimensions,
      weight: item.weight,
      careInstructions: item.careInstructions,
      shippingInfo:
        "Dispatched within 3–5 business days in protective eco-friendly packaging.",
      collectionTags: item.collectionTags,
      isFeatured: item.isFeatured,
      isIllustrative: true,
      isActive: true
    };

    if (existing) {
      await Product.updateOne({ _id: existing._id }, { $set: payload });
      updated += 1;
    } else {
      await Product.create(payload);
      created += 1;
    }
  }

  console.log(
    `Catalog seed complete: ${CATEGORIES.length} categories, ${ARTISANS.length} artisan studios, ${created} products created, ${updated} products updated (total: ${CATALOG_PRODUCTS.length}).`
  );
  process.exit(0);
}

seedCatalog().catch((err) => {
  console.error("Catalog seed failed:", err);
  process.exit(1);
});
