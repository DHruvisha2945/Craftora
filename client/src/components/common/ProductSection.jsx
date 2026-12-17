import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ProductGrid from "../product/ProductGrid";

function ProductSection({
  title = "Handpicked for You",
  subtitle = "Discover beautiful pieces made by independent Indian artisans.",
  products = [],
  loading = false,
  viewAllLink = "/products",
  viewAllText = "VIEW ALL PRODUCTS",
  emptyMessage = "New handmade creations are coming soon.",
}) {
  return (
    <section className="section product-section">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">MADE WITH CARE</span>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>

        {viewAllLink && (
          <Link to={viewAllLink} className="section-link">
            {viewAllText}
            <ArrowRight size={16} />
          </Link>
        )}
      </div>

      <ProductGrid
        products={products}
        loading={loading}
        emptyMessage={emptyMessage}
      />
    </section>
  );
}

export default ProductSection;