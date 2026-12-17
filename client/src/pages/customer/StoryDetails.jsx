
import { useEffect } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

const stories = {
  craftora: {
    category: "OUR STORY",
    title: "Every Creation Has a Story.",
    subtitle: "The thought and purpose behind Craftora.",
    image: "/images/stories/craftora-story.jpg",
    sections: [
      {
        heading: "Why Craftora Began",
        text: "Craftora was created with a simple idea: to bring independent Indian artisans and people who appreciate handmade creations closer together. Behind every handmade product is a person, a skill and a story worth discovering."
      },
      {
        heading: "A Marketplace with a Purpose",
        text: "Many talented artisans create beautiful products but find it difficult to reach a wider audience. Craftora gives them a digital space to showcase their work, introduce their craft and connect with customers."
      },
      {
        heading: "More Than Just a Product",
        text: "Every creation carries the time, patience and creativity of its maker. We believe handmade products deserve to be appreciated not only for how they look, but also for the effort and tradition behind them."
      }
    ]
  },

  "indian-crafts": {
    category: "INDIAN HERITAGE",
    title: "The Beauty of Indian Crafts",
    subtitle: "A celebration of India's rich handmade traditions.",
    image: "/images/stories/indian-crafts.jpg",
    sections: [
      {
        heading: "A Heritage Passed Through Generations",
        text: "India has a rich history of traditional crafts. From intricate embroidery and handwoven textiles to beautiful pottery and jewellery, each region carries its own artistic identity."
      },
      {
        heading: "The Beauty of Handmade",
        text: "Unlike mass-produced items, handmade creations reflect the individuality of the artisan. Small details, natural variations and traditional techniques make every piece special."
      },
      {
        heading: "Keeping Traditions Alive",
        text: "Supporting handmade crafts helps preserve traditional skills and gives artisans opportunities to continue their work for future generations."
      }
    ]
  },

  "artisan-stories": {
    category: "PEOPLE BEHIND THE CRAFT",
    title: "Stories Behind the Artisans",
    subtitle: "Meet the people whose hands bring creativity to life.",
    image: "/images/stories/artisan-stories.jpg",
    sections: [
      {
        heading: "The Hands Behind Every Creation",
        text: "Every handmade product begins with an artisan. Their knowledge, patience and creativity turn simple materials into meaningful creations."
      },
      {
        heading: "Passion, Patience and Skill",
        text: "Artisans spend years learning and improving their craft. Each product represents countless hours of practice and attention to detail."
      },
      {
        heading: "Giving Artisans a Wider Reach",
        text: "A digital marketplace can help independent makers introduce their work to new customers and build opportunities for their craft."
      }
    ]
  },

  pottery: {
    category: "THE ART OF MAKING",
    title: "The Art of Pottery",
    subtitle: "From a simple piece of clay to something beautiful.",
    image: "/images/stories/pottery-story.jpg",
    sections: [
      {
        heading: "Where It Begins",
        text: "Pottery begins with clay, a simple natural material that can be shaped into beautiful and useful objects through skill and imagination."
      },
      {
        heading: "Shaped by Hand",
        text: "The potter carefully shapes the clay, giving each creation its own form. The process requires patience, practice and a steady hand."
      },
      {
        heading: "A Creation of Its Own",
        text: "After shaping, the piece is dried, fired and finished. The result is a unique creation that carries the touch of its maker."
      }
    ]
  }
};

function StoryDetails({ defaultSlug }) {
  const { slug } = useParams();
  const location = useLocation();

  const currentSlug = slug || defaultSlug || "craftora";
  const story = stories[currentSlug];

  // Always start from the top when opening another story.
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant"
    });
  }, [location.pathname]);

  if (!story) {
    return (
      <main className="story-not-found">
        <h1>Story Not Found</h1>
        <Link to="/">Return to Home</Link>
      </main>
    );
  }

  return (
    <main className="story-article-page">
      <div className="story-article-container">
        <Link to="/" className="story-back-link">
          <ArrowLeft size={16} />
          BACK TO HOME
        </Link>

        <header className="story-article-heading">
          <span>{story.category}</span>
          <h1>{story.title}</h1>
          <p>{story.subtitle}</p>
        </header>

        <div className="story-article-image">
          <img src={story.image} alt={story.title} />
        </div>

        <article className="story-article-content">
          {story.sections.map((section, index) => (
            <section key={section.heading}>
              <span className="story-section-number">
                0{index + 1}
              </span>

              <h2>{section.heading}</h2>
              <p>{section.text}</p>
            </section>
          ))}

          <div className="story-article-ending">
            <h2>Every creation tells a story.</h2>
            <p>Discover the beauty of handmade creations.</p>
            <Link to="/products">
              EXPLORE HANDMADE FINDS
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}

export default StoryDetails;
