
import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { useCart } from "../../context/useCart";
import { useWishlist } from "../../context/useWishlist";
import { formatPrice } from "../../utils/formatPrice";

function ProductCard({ product }) {
  const cart = useCart();
  const wishlist = useWishlist();

  if (!product) return null;

  const productId = product._id || product.id;
  const productName = product.name || product.title || "Handmade Product";
  const productImage =
    product.image ||
    product.images?.[0]?.url ||
    product.images?.[0] ||
    "/images/products/product-placeholder.jpg";

  const price = product.price || 0;

  const handleAddToCart = () => {
    cart?.addToCart?.(product);
    cart?.addItem?.(product);
  };

  const handleWishlist = () => {
    wishlist?.toggleWishlist?.(product);
    wishlist?.addToWishlist?.(product);
  };

  return (
    <article className="product-card">
      <div className="product-card-image">
        <Link to={`/products/${productId}`}>
          <img src={productImage} alt={productName} loading="lazy" />
        </Link>

        <button
          type="button"
          className="product-wishlist"
          onClick={handleWishlist}
          aria-label="Add to wishlist"
        >
          <Heart size={19} />
        </button>
      </div>

      <div className="product-card-content">
        <span className="section-eyebrow">
          {product.category?.name || product.category || "HANDMADE"}
        </span>

        <Link to={`/products/${productId}`}>
          <h3>{productName}</h3>
        </Link>

        <p className="product-card-price">{formatPrice(price)}</p>

        <button
          type="button"
          className="product-add-button"
          onClick={handleAddToCart}
          disabled={product.stock === 0}
        >
          <ShoppingBag size={16} />
          {product.stock === 0 ? "OUT OF STOCK" : "ADD TO CART"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
