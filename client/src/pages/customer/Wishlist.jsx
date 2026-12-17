
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import { useWishlist } from "../../context/useWishlist";
import { useCart } from "../../context/useCart";
import { formatPrice } from "../../utils/formatPrice";

function Wishlist() {
  const wishlist = useWishlist();
  const cart = useCart();

  const items = wishlist.items || [];

  const removeItem = (product) => {
    const id = product._id || product.id;
    wishlist.removeFromWishlist(id);
  };

  const addToCart = (product) => {
    cart.addToCart(product);
    wishlist.removeFromWishlist(product._id || product.id);
  };

  return (
    <>
      <PageHeader
        eyebrow="SAVED WITH LOVE"
        title="Your Wishlist"
        description="Keep the handmade pieces you love close at hand."
      />

      <section className="section wishlist-page">
        {items.length === 0 ? (
          <div className="wishlist-empty">
            <Heart size={45} strokeWidth={1.2} />

            <h2>Your wishlist is empty</h2>

            <p>
              Save your favourite handmade finds here.
            </p>

            <Button to="/products">
              Discover Products
            </Button>
          </div>
        ) : (
          <>
            <div className="wishlist-heading">
              <p>
                {items.length} saved{" "}
                {items.length === 1 ? "product" : "products"}
              </p>

              <button
                type="button"
                className="wishlist-clear"
                onClick={wishlist.clearWishlist}
              >
                Clear Wishlist
              </button>
            </div>

            <div className="wishlist-grid">
              {items.map((product) => {
                const id = product._id || product.id;

                const image =
                  product.image ||
                  product.images?.[0]?.url ||
                  product.images?.[0] ||
                  "";

                return (
                  <article
                    className="wishlist-card"
                    key={id}
                  >
                    <Link
                      to={`/products/${id}`}
                      className="wishlist-image"
                    >
                      <img
                        src={image}
                        alt={product.name}
                      />
                    </Link>

                    <div className="wishlist-card-info">
                      <div>
                        <span className="shop-product-category">
                          {product.category}
                        </span>

                        <h3>{product.name}</h3>

                        <p>{formatPrice(product.price)}</p>
                      </div>

                      <button
                        type="button"
                        className="wishlist-remove"
                        onClick={() => removeItem(product)}
                        aria-label={`Remove ${product.name} from wishlist`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="wishlist-add-cart"
                      onClick={() => addToCart(product)}
                    >
                      <ShoppingBag size={16} />
                      Add to Bag
                    </button>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>
    </>
  );
}

export default Wishlist;
