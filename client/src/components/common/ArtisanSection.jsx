
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ArtisanCard from "../artisan/ArtisanCard";

function ArtisanSection({ artisans = [] }) {
  return (
    <section className="makers-section">
      <div className="page-container">
        <div className="section-heading">
          <span className="section-eyebrow">THE HANDS BEHIND THE CRAFT</span>
          <h2>Meet the Makers</h2>
          <p>
            Every creation begins with a person, a passion and a beautiful
            tradition.
          </p>
        </div>

        {artisans.length > 0 ? (
          <div className="makers-grid">
            {artisans.map((artisan) => (
              <ArtisanCard
                key={artisan._id || artisan.id || artisan.name}
                artisan={artisan}
              />
            ))}
          </div>
        ) : (
          <p className="empty-message">
            Meet our talented artisans soon.
          </p>
        )}

        <div className="section-action">
          <Link to="/artisans" className="text-link">
            MEET ALL ARTISANS <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ArtisanSection;
