
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function OurStoryBanner() {
  return (
    <section className="our-story-banner">
      <div className="our-story-content">
        <span className="our-story-eyebrow">
          THE STORY OF CRAFTORA
        </span>

        <h2>
          Every Creation
          <br />
          Has a Story.
        </h2>

        <p>
          We created Craftora to bring independent Indian artisans
          closer to people who appreciate handmade creations.
          Discover the people, passion and purpose behind every piece.
        </p>

        <Link to="/about" className="our-story-button">
          DISCOVER OUR STORY
          <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}

export default OurStoryBanner;
