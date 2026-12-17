
import { Link } from "react-router-dom";
import products from "../../data/products";

const categories = [
  "Handmade Jewellery",
  "Fashion & Accessories",
  "Pottery & Ceramics",
  "Art & Paintings",
  "Home Decor",
  "Gifts & Lifestyle"
];

function Categories() {
  return (
    <main className="categories-page">
      <header className="categories-page-heading">
        <span>EXPLORE OUR COLLECTION</span>
        <h1>Shop by Category</h1>
        <p>Discover thoughtfully made creations across six categories.</p>
      </header>

      <div className="categories-page-grid">
        {categories.map((category) => {
          const categoryProducts = products.filter(
            (product) =>
              product.category?.trim().toLowerCase() ===
              category.trim().toLowerCase()
          );

          return (
            <Link
              to={`/products?category=${encodeURIComponent(category)}`}
              className="category-page-card"
              key={category}
            >
              <div className="category-page-image">
                <img
                  src={categoryProducts[0]?.image}
                  alt={category}
                />
              </div>

              <div className="category-page-info">
                <h2>{category}</h2>
                <p>{categoryProducts.length} handmade creations</p>
                <span>EXPLORE CATEGORY ↗</span>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}

export default Categories;
