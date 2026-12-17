
import CategoryCard from "../product/CategoryCard";

const categories = [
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

function CategorySection() {
  return (
    <section className="category-section" id="categories">
      <div className="page-container">
        <div className="section-heading">
          <span className="section-eyebrow">EXPLORE CRAFTORA</span>
          <h2>Find Your Kind of Craft</h2>
          <p>
            From meaningful little gifts to timeless home pieces,
            discover something made with heart.
          </p>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <CategoryCard
              key={category.slug}
              category={category}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategorySection;
