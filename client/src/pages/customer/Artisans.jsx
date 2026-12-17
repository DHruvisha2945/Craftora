
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const artisans = [
  {
    name: "Arjun",
    craft: "Pottery & Ceramics",
    image: "/images/artisans/arjun.jpg",
    story:
      "Discover handmade pottery and ceramic creations crafted with care.",
  },
  {
    name: "Meera",
    craft: "Handmade Jewellery",
    image: "/images/artisans/meera.jpg",
    story:
      "Explore beautiful jewellery inspired by creativity and craftsmanship.",
  },
  {
    name: "Ananya",
    craft: "Handwoven Textiles",
    image: "/images/artisans/ananya.jpg",
    story:
      "Discover thoughtfully made textile creations and handmade pieces.",
  },
];

function Artisans() {
  return (
    <main className="artisans-page">
      <section className="artisans-heading">
        <span>THE PEOPLE BEHIND THE CRAFT</span>
        <h1>Meet Our Artisans</h1>
        <p>
          Every creation has a story. Discover the talented artisans
          bringing handmade treasures to life.
        </p>
      </section>

      <section className="artisans-grid">
        {artisans.map((artisan) => (
          <article className="artisan-profile-card" key={artisan.name}>
            <div className="artisan-profile-image">
              <img
                src={artisan.image}
                alt={artisan.name}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>

            <div className="artisan-profile-info">
              <span>{artisan.craft}</span>
              <h2>{artisan.name}</h2>
              <p>{artisan.story}</p>

              <Link to="/products" className="artisan-shop-link">
                EXPLORE PRODUCTS
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

export default Artisans;
