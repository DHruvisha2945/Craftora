
import { Link } from "react-router-dom";
import heroImage from "../../assets/hero.png";

function Hero() {
  return (
    <section className="craftora-hero">
      <img
        src={heroImage}
        alt="Indian handmade craftsmanship"
        className="craftora-hero-image"
      />

      <div className="craftora-hero-overlay">
        <span>THE ART OF HANDMADE</span>
        <h1>Stories Crafted<br />By Hand.</h1>
        <p>
          Discover thoughtfully made treasures from India's
          talented artisans.
        </p>
        <Link to="/products" className="craftora-hero-button">
          EXPLORE THE COLLECTION
        </Link>
      </div>
    </section>
  );
}

export default Hero;
