
import { Link, useSearchParams } from "react-router-dom";
import products from "../../data/products";

// Normalize category names
function normalizeCategory(value = "") {
  return value
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]/g, "");
}

// Handle common spelling variations
function normalizeSearchWord(word = "") {
  const aliases = {
    earing: "earring",
    earings: "earring",
    earrings: "earring",
    earring: "earring",
    jewellry: "jewellery",
    jewelry: "jewellery",
    jewlery: "jewellery",
    pot: "pottery",
    ceramic: "ceramics",
    painting: "paintings",
    accessory: "accessories",
    bag: "bags",
  };

  return aliases[word] || word;
}

// Normalize searchable text
function normalizeText(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map(normalizeSearchWord);
}

function Products() {
  const [searchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "";
  const searchTerm = searchParams.get("search") || "";

  const searchWords = normalizeText(searchTerm);

  // Filter products by category and search
  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory
      ? normalizeCategory(product.category) ===
        normalizeCategory(selectedCategory)
      : true;

    const searchableText = normalizeText([
      product.name,
      product.category,
      product.artisan,
      product.description,
    ].filter(Boolean).join(" "));

    const matchesSearch = searchWords.every((word) =>
      searchableText.includes(word)
    );

    return matchesCategory && matchesSearch;
  });

  return (
    <main className="products-page">
      <header className="products-page-heading">
        <span>DISCOVER HANDMADE</span>

        <h1>
          {searchTerm
            ? "Search Results"
            : selectedCategory || "Shop All Products"}
        </h1>

        <p>
          {searchTerm
            ? `Showing results for "${searchTerm}"`
            : "Explore thoughtfully crafted creations from independent artisans."}
        </p>
      </header>

      <div className="products-result-count">
        {filteredProducts.length}{" "}
        {filteredProducts.length === 1 ? "product" : "products"} found
      </div>

      {filteredProducts.length > 0 ? (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <Link
              to={`/products/${product.id}`}
              className="shop-product-card"
              key={product.id}
            >
              <div className="shop-product-image">
                <img
                  src={product.image}
                  alt={product.name}
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />

                {product.featured && (
                  <span className="shop-product-tag">
                    FEATURED
                  </span>
                )}
              </div>

              <div className="shop-product-info">
                <span className="shop-product-category">
                  {product.category}
                </span>

                <h3>{product.name}</h3>

                <p>By {product.artisan}</p>

                <strong>
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}
                </strong>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="products-empty">
          <h2>No products found</h2>

          <p>
            We couldn't find any products matching
            "{searchTerm || selectedCategory}".
            Try another search.
          </p>

          <Link to="/products">
            Explore all products
          </Link>
        </div>
      )}
    </main>
  );
}

export default Products;
