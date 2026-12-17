
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const collections = [
  {
    number: "01",
    name: "The Earth Edit",
    tagline: "INSPIRED BY NATURE",
    description:
      "Rooted in nature, shaped by hands, made to bring warmth to your home.",
    image:
      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85",
    slug: "earth-edit",
  },
  {
    number: "02",
    name: "Everyday Elegance",
    tagline: "BEAUTY IN EVERY DETAIL",
    description:
      "Handcrafted details that make everyday style beautifully yours.",
    image:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85",
    slug: "everyday-elegance",
  },
  {
    number: "03",
    name: "The Festive Edit",
    tagline: "CELEBRATE WITH CRAFT",
    description:
      "Celebrate traditions and special moments with the beauty of handmade.",
    image:
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=85",
    slug: "festive-edit",
  },
  {
    number: "04",
    name: "Gifts with Meaning",
    tagline: "GIVE SOMETHING PERSONAL",
    description:
      "Thoughtful handmade treasures that make every occasion unforgettable.",
    image:
      "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=85",
    slug: "gifts-with-meaning",
  },

];

function CollectionSection() {
  return (
    <section className="collection-section">
      
<div className="collection-heading">
  <span>OUR CURATED EDITS</span>
  <h2>A World of Handmade</h2>
  <p>
    Explore thoughtfully grouped creations for every style,
    space and occasion.
  </p>
</div>


      <div className="collection-grid">
        {collections.map((collection) => (
          <Link
            to="/products"
            className="collection-card"
            key={collection.slug}
          >
            <div className="collection-image-wrap">
              <img
                src={collection.image}
                alt={collection.name}
                className="collection-image"
              />
              <span className="collection-number">
                {collection.number}
              </span>
            </div>

            <div className="collection-card-content">
              <span className="collection-tagline">
                {collection.tagline}
              </span>

              <h3>{collection.name}</h3>

              <p>{collection.description}</p>

              <span className="collection-link">
                EXPLORE COLLECTION
                <ArrowUpRight size={17} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default CollectionSection;
