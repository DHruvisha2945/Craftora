
import ProductCard from "./ProductCard";
import Loader from "../common/Loader";

function ProductGrid({
  products = [],
  loading = false,
  emptyMessage = "No products found.",
}) {
  if (loading) {
    return <Loader message="Finding beautiful handmade products..." />;
  }

  if (!products.length) {
    return (
      <div className="product-empty">
        <h3>Nothing here just yet</h3>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product._id || product.id}
          product={product}
        />
      ))}
    </div>
  );
}

export default ProductGrid;
