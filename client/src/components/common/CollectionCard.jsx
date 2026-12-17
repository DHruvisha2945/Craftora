
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function CollectionCard({ collection }) {
  if (!collection) return null;

  return (
    <article className="collection-card">
      <Link to={collection.href || "/collections"}>
        <div className="collection-card-image">
          <img
            src={collection.image}
            alt={collection.title || "Craftora collection"}
            loading="lazy"
          />
        </div>

        <div className="collection-card-content">
          {collection.label && <span>{collection.label}</span>}
          <h3>{collection.title}</h3>
          {collection.description && <p>{collection.description}</p>}
          <span className="text-link">
            EXPLORE COLLECTION <ArrowUpRight size={16} />
          </span>
        </div>
      </Link>
    </article>
  );
}

export default CollectionCard;
