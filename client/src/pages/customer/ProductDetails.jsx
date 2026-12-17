
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Star,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

import products from "../../data/products";
import { useCart } from "../../context/useCart";
import { useWishlist } from "../../context/useWishlist";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();
  const {
    addToWishlist,
    removeFromWishlist,
    isWishlisted,
  } = useWishlist();

  const product = products.find(
    (item) => String(item.id || item._id) === String(id)
  );

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState("description");
  const [message, setMessage] = useState("");

  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  if (!product) {
    return (
      <main className="product-not-found">
        <h2>Product not found</h2>
        <p>This handmade creation may no longer be available.</p>
        <Link to="/products">Explore all products</Link>
      </main>
    );
  }

  const productId = product.id || product._id;
  const stock = Number(product.stock || 0);
  const saved = isWishlisted(productId);

  // Use additional images if they exist in product data.
  const gallery = [
    product.image,
    ...(Array.isArray(product.galleryImages)
      ? product.galleryImages
      : []),
    ...(Array.isArray(product.images)
      ? product.images.map((image) =>
          typeof image === "string" ? image : image?.url
        )
      : []),
  ].filter(Boolean).filter(
    (image, index, array) => array.indexOf(image) === index
  );

  const currentImage = gallery[selectedImage] || product.image;

  const reviewStorageKey = `craftoraReviews_${productId}`;

  const [reviews, setReviews] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(reviewStorageKey)) || [];
    } catch {
      return [];
    }
  });

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((total, review) => total + review.rating, 0) /
          reviews.length
        ).toFixed(1)
      : null;

  const specifications = [
    ["Product", product.name],
    ["Category", product.category],
    ["Artisan", product.artisan],
    ["Material", product.material || "As described by the artisan"],
    ["Colour", product.color || product.colour || "As shown in images"],
    ["Dimensions", product.dimensions || "Refer to product details"],
    ["Weight", product.weight || "Not specified"],
    ["Care Instructions", product.careInstructions || "Handle with care"],
    ["Availability", stock > 0 ? "In Stock" : "Out of Stock"],
  ];

  const handleAddToCart = () => {
    if (stock <= 0) return;

    addToCart(product, quantity);
    setMessage(`${quantity} item(s) added to your shopping bag!`);
  };

  const handleBuyNow = () => {
    if (stock <= 0) return;

    addToCart(product, quantity);
    navigate("/checkout");
  };

  const handleWishlist = () => {
    if (saved) {
      removeFromWishlist(productId);
      setMessage("Removed from your wishlist.");
    } else {
      addToWishlist(product);
      setMessage("Added to your wishlist!");
    }
  };

  const handleReviewSubmit = (event) => {
    event.preventDefault();

    if (!reviewName.trim() || !reviewText.trim()) {
      setMessage("Please enter your name and review.");
      return;
    }

    const newReview = {
      id: Date.now(),
      name: reviewName.trim(),
      rating: Number(reviewRating),
      comment: reviewText.trim(),
      date: new Date().toLocaleDateString("en-IN"),
    };

    const updatedReviews = [newReview, ...reviews];

    setReviews(updatedReviews);
    localStorage.setItem(
      reviewStorageKey,
      JSON.stringify(updatedReviews)
    );

    setReviewName("");
    setReviewRating(5);
    setReviewText("");
    setMessage("Thank you! Your review has been added.");
  };

  return (
    <main className="product-detail-page">

      <div className="product-detail-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/products">Shop All</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      {/* PRODUCT GALLERY AND INFORMATION */}

      <section className="product-detail-grid">

        <div className="product-gallery">

          <div className="product-detail-main-image">
            {currentImage ? (
              <img src={currentImage} alt={product.name} />
            ) : (
              <div className="product-image-placeholder">
                Image unavailable
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="product-detail-thumbnails">
              {gallery.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={selectedImage === index ? "selected" : ""}
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img src={image} alt={`${product.name} view ${index + 1}`} />
                </button>
              ))}
            </div>
          )}

          <p className="product-gallery-note">
            {gallery.length} product image{gallery.length !== 1 ? "s" : ""} available
          </p>

        </div>

        <div className="product-detail-info">

          <span className="product-detail-category">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          <p className="product-detail-artisan">
            Handcrafted by <strong>{product.artisan}</strong>
          </p>

          <div className="product-detail-rating">
            <span className="rating-stars">
              ★★★★★
            </span>
            <span>
              {averageRating
                ? `${averageRating} (${reviews.length} reviews)`
                : "No reviews yet"}
            </span>
          </div>

          <p className="product-detail-price">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </p>

          <div className="product-detail-divider" />

          <p className="product-detail-description">
            {product.description ||
              "A thoughtfully handcrafted creation made by an independent Indian artisan. Every piece reflects the beauty of traditional craftsmanship."}
          </p>

          <p className="product-detail-stock">
            {stock > 0
              ? `In stock — ${stock} available`
              : "Currently out of stock"}
          </p>

          {/* QUANTITY */}

          <div className="product-quantity">
            <span>Quantity</span>

            <div>
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={() =>
                  setQuantity((value) => Math.min(stock, value + 1))
                }
                disabled={quantity >= stock}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <p className="product-detail-subtotal">
            Subtotal: <strong>
              ₹{(Number(product.price) * quantity).toLocaleString("en-IN")}
            </strong>
          </p>

          {/* ACTION BUTTONS */}

          <div className="product-detail-actions">

            <button
              type="button"
              className="product-detail-add"
              onClick={handleAddToCart}
              disabled={stock <= 0}
            >
              <ShoppingBag size={18} />
              ADD TO BAG
            </button>

            <button
              type="button"
              className="product-detail-wishlist"
              onClick={handleWishlist}
              aria-label="Toggle wishlist"
            >
              <Heart
                size={21}
                fill={saved ? "currentColor" : "none"}
              />
            </button>

          </div>

          <button
            type="button"
            className="product-buy-now"
            onClick={handleBuyNow}
            disabled={stock <= 0}
          >
            BUY NOW
          </button>

          {message && (
            <p className="product-action-message" role="status">
              {message}
            </p>
          )}

          <div className="product-detail-benefits">
            <p><Truck size={18} /> Delivery details available at checkout</p>
            <p><ShieldCheck size={18} /> Carefully crafted by independent artisans</p>
          </div>

          <div className="product-maker-info">
            <span>THE ARTISAN BEHIND THE CREATION</span>
            <h3>{product.artisan}</h3>
            <p>Made by hand. Meant to be cherished.</p>
          </div>

        </div>
      </section>

      {/* PRODUCT INFORMATION TABS */}

      <section className="product-information-section">

        <div className="product-information-tabs">

          <button
            type="button"
            className={activeTab === "description" ? "active" : ""}
            onClick={() => setActiveTab("description")}
          >
            Description
          </button>

          <button
            type="button"
            className={activeTab === "specifications" ? "active" : ""}
            onClick={() => setActiveTab("specifications")}
          >
            Specifications
          </button>

          <button
            type="button"
            className={activeTab === "reviews" ? "active" : ""}
            onClick={() => setActiveTab("reviews")}
          >
            Reviews ({reviews.length})
          </button>

        </div>

        {activeTab === "description" && (
          <div className="product-tab-content">
            <h2>The Story Behind This Creation</h2>
            <p>
              {product.description ||
                "A unique handmade creation that celebrates Indian craftsmanship and the skill of independent artisans."}
            </p>
            <p>
              Each handmade piece carries the individuality of its maker.
              Small variations in handcrafted products make every creation
              special.
            </p>
          </div>
        )}

        {activeTab === "specifications" && (
          <div className="product-tab-content">
            <h2>Product Specifications</h2>

            <div className="product-specifications">
              {specifications.map(([label, value]) => (
                <div className="product-specification-row" key={label}>
                  <strong>{label}</strong>
                  <span>{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="product-tab-content">

            <h2>Customer Reviews</h2>

            {reviews.length === 0 ? (
              <p className="no-product-reviews">
                No reviews yet. Be the first to share your experience!
              </p>
            ) : (
              <div className="product-reviews-list">
                {reviews.map((review) => (
                  <article className="product-review-card" key={review.id}>
                    <div className="product-review-heading">
                      <strong>{review.name}</strong>
                      <span>{review.date}</span>
                    </div>

                    <div className="review-stars">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </div>

                    <p>{review.comment}</p>
                  </article>
                ))}
              </div>
            )}

            <form
              className="product-review-form"
              onSubmit={handleReviewSubmit}
            >
              <h3>Write a Review</h3>

              <label htmlFor="reviewName">Your Name</label>
              <input
                id="reviewName"
                value={reviewName}
                onChange={(event) => setReviewName(event.target.value)}
                placeholder="Enter your name"
                required
              />

              <label htmlFor="reviewRating">Your Rating</label>
              <select
                id="reviewRating"
                value={reviewRating}
                onChange={(event) => setReviewRating(event.target.value)}
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Very Good</option>
                <option value={3}>3 - Good</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </select>

              <label htmlFor="reviewText">Your Review</label>
              <textarea
                id="reviewText"
                rows="4"
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                placeholder="Share your experience with this product..."
                required
              />

              <button type="submit" className="product-review-submit">
                SUBMIT REVIEW
              </button>
            </form>

          </div>
        )}

      </section>

      <div className="product-back-link">
        <Link to="/products">
          <ArrowLeft size={16} /> CONTINUE SHOPPING
        </Link>
      </div>

    </main>
  );
}

export default ProductDetails;
