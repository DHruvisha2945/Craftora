
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import CollectionCard from "./CollectionCard";

const collections = [
  {
    label: "THE ART OF EVERYDAY LIVING",
    title: "Objects with a Story",
    description:
      "Bring warmth and character into your home with thoughtfully handmade pieces.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
    href: "/collections/objects-with-a-story",
  },
  {
    label: "CRAFTED TO BE WORN",
    title: "Wear Your Story",
    description:
      "Artisan-made accessories that make every day a little more personal.",
    image:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85",
    href: "/collections/wear-your-story",
  },
  {
    label: "MADE WITH TRADITION",
    title: "Earth & Elements",
    description:
      "Discover beautiful pottery and ceramics inspired by nature.",
    image:
      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85",
    href: "/collections/earth-and-elements",
  },
];

function CollectionSection() {
  return (
    <section className="collection-section" id="collections">
      <div className="collection-heading">
        <div>
          <span className="section-eyebrow">THOUGHTFULLY CURATED</span>
          <h2>Collections with character.</h2>
          <p>
            A little inspiration for a life surrounded by things that mean
            something.
          </p>
        </div>

        <Link to="/collections" className="text-link">
          VIEW ALL COLLECTIONS <ArrowRight size={16} />
        </Link>
      </div>

      <div className="collection-feature">
        <div className="collection-feature-image">
          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=90"
            alt="Thoughtfully curated handmade home collection"
          />
        </div>

        <div className="collection-feature-content">
          <span>THE CRAFTORA EDIT</span>
          <h3>
            A home that tells your story.
          </h3>
          <p>
            Discover soulful objects, beautiful textures and handcrafted
            details that make a space feel uniquely yours.
          </p>
          <Link to="/collections/objects-with-a-story">
            DISCOVER THE COLLECTION <ArrowRight size={17} />
          </Link>
        </div>
      </div>

      <div className="collection-grid">
        {collections.map((collection) => (
          <CollectionCard
            key={collection.title}
            collection={collection}
          />
        ))}
      </div>
    </section>
  );
}

export default CollectionSection;
