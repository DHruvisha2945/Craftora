
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function CategoryCard({ category }) {
  if (!category) return null;

  return (
    <Link
      to={`/products?category=${encodeURIComponent(category.slug || category.name)}`}
      className="category-card"
    >
      <img
        src={category.image}
        alt={category.name}
        className="category-image"
        loading="lazy"
      />

      <div className="category-content">
        <h3>{category.name}</h3>
        <span>
          EXPLORE CATEGORY <ArrowUpRight size={15} />
        </span>
      </div>
    </Link>
  );
}

export default CategoryCard;
