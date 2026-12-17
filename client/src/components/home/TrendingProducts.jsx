
import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowUpRight, ShoppingBag } from "lucide-react";

const products = [
  {
    id: 1,
    name: "Lotus Bloom Earrings",
    artisan: "Meera",
    price: 1299,
    category: "HANDMADE JEWELLERY",
    image: "/images/products/lotus-bloom-earrings.jpg",
    slug: "lotus-bloom-earrings",
    tag: "BESTSELLER",
  },
  {
    id: 2,
    name: "Earthbound Ceramic Vase",
    artisan: "Arjun",
    price: 1899,
    category: "POTTERY & CERAMICS",
    image: "/images/products/earthbound-ceramic-vase.jpg",
    slug: "earthbound-ceramic-vase",
    tag: "ARTISAN PICK",
  },
  {
    id: 3,
    name: "Handwoven Everyday Tote",
    artisan: "Ananya",
    price: 999,
    category: "FASHION & ACCESSORIES",
    image: "/images/products/handwoven-everyday-tote.jpg",
    slug: "handwoven-everyday-tote",
    tag: "HANDMADE",
  },
  {
    id: 4,
    name: "Botanical Art Print",
    artisan: "Craftora Artists",
    price: 1499,
    category: "ART & PAINTINGS",
    image: "/images/products/botanical-art-print.jpg",
    slug: "botanical-art-print",
    tag: "UNIQUE FIND",
  },
];

function TrendingProducts() {
  const [wishlist, setWishlist] = useState([]);

  const toggleWishlist = (id) => {
    setWishlist((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const addToCart = (product) => {
    alert(`${product.name} added to cart!`);
  };

  return (
    <section className="bg-[#F7F3EB] px-[5%] py-24">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-montserrat text-xs tracking-[3px] text-[#B58338]">
            HANDPICKED FOR YOU
          </span>
          <h2 className="mt-3 font-cormorant text-5xl text-[#1D3557] md:text-6xl">
            Trending Handmade Finds
          </h2>
          <p className="mt-3 max-w-xl font-dm-sans text-sm leading-7 text-[#38302E]">
            Discover beautiful handmade creations, thoughtfully
            crafted by independent Indian artisans.
          </p>
        </div>

        <Link
          to="/products"
          className="flex items-center gap-2 border-b border-[#B58338] pb-2 font-montserrat text-xs tracking-widest text-[#1D3557]"
        >
          VIEW ALL PRODUCTS <ArrowUpRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <article key={product.id} className="group">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#E8E0D4]">
              <Link to={`/products/${product.slug}`}>
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />
              </Link>

              <span className="absolute left-4 top-4 bg-[#F7F3EB] px-3 py-2 font-montserrat text-[9px] tracking-widest text-[#1D3557]">
                {product.tag}
              </span>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-[#F7F3EB] text-[#1D3557] transition hover:text-[#B58338]"
              >
                <Heart
                  size={18}
                  fill={wishlist.includes(product.id) ? "currentColor" : "none"}
                />
              </button>

              <button
                type="button"
                onClick={() => addToCart(product)}
                className="absolute bottom-0 left-0 flex w-full translate-y-full items-center justify-center gap-2 bg-[#1D3557] py-4 font-montserrat text-[10px] tracking-[2px] text-[#F7F3EB] transition duration-300 group-hover:translate-y-0"
              >
                <ShoppingBag size={15} />
                ADD TO CART
              </button>
            </div>

            <div className="pt-5">
              <span className="font-montserrat text-[9px] tracking-[2px] text-[#B58338]">
                {product.category}
              </span>

              <Link to={`/products/${product.slug}`}>
                <h3 className="mt-2 font-cormorant text-2xl font-semibold text-[#1D3557]">
                  {product.name}
                </h3>
              </Link>

              <p className="mt-1 font-dm-sans text-xs text-[#38302E]">
                Crafted by {product.artisan}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-[#1D3557]/15 pt-4">
                <span className="font-dm-sans text-base font-semibold text-[#1D3557]">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>

                <Link
                  to={`/products/${product.slug}`}
                  aria-label={`View ${product.name}`}
                  className="text-[#B58338] transition hover:translate-x-1"
                >
                  <ArrowUpRight size={20} />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default TrendingProducts;
