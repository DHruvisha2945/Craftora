import { Link } from "react-router-dom";
import { MapPin, BadgeCheck } from "lucide-react";

function ArtisanCard({ artisan }) {
  if (!artisan) return null;

  const name = artisan.name || artisan.shopName || "Independent Artisan";
  const image =
    artisan.image ||
    artisan.profileImage ||
    "/images/artisans/default-artisan.jpg";

  return (
    <Link
      to={`/artisans/${artisan._id || artisan.id}`}
      className="artisan-card"
    >
      <div className="artisan-image-wrap">
        <img
          src={image}
          alt={name}
          className="artisan-image"
          loading="lazy"
        />
      </div>

      <div className="artisan-info">
        <div className="artisan-name-row">
          <h3>{name}</h3>
          {artisan.isVerified && (
            <BadgeCheck size={17} className="artisan-verified" />
          )}
        </div>

        {artisan.location && (
          <p className="artisan-location">
            <MapPin size={14} />
            {artisan.location}
          </p>
        )}

        {artisan.speciality && (
          <p className="artisan-speciality">{artisan.speciality}</p>
        )}

        <span className="artisan-link">DISCOVER THEIR CRAFT ↗</span>
      </div>
    </Link>
  );
}

export default ArtisanCard;