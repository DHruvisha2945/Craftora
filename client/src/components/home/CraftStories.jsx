
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const stories = [
  {
    number: "01",
    title: "The Beauty of Indian Crafts",
    description:
      "Discover the traditions, skills and creativity behind India's handmade heritage.",
    image: "/images/stories/indian-crafts.jpg",
    slug: "indian-crafts",
  },
  {
    number: "02",
    title: "Stories Behind the Artisans",
    description:
      "Meet the hands and people who bring every handmade creation to life.",
    image: "/images/stories/artisan-stories.jpg",
    slug: "artisan-stories",
  },
  {
    number: "03",
    title: "The Art of Pottery",
    description:
      "Explore the beautiful process of transforming simple clay into timeless art.",
    image: "/images/stories/pottery-story.jpg",
    slug: "pottery",
  },
];

function CraftStories() {
  return (
    <section className="craft-stories-section">
      <div className="craft-stories-heading">
        <span>JOURNAL OF CRAFT</span>
        <h2>Stories Worth Discovering</h2>
        <p>
          A closer look at the people, traditions and artistry
          behind handmade creations.
        </p>
      </div>

      <div className="craft-stories-grid">
        {stories.map((story) => (
          <article className="craft-story-card" key={story.slug}>
            <div className="craft-story-image-wrap">
              <img
                src={story.image}
                alt={story.title}
                className="craft-story-image"
              />
            </div>

            <div className="craft-story-content">
              <span className="craft-story-number">
                STORY {story.number}
              </span>

              <h3>{story.title}</h3>

              <p>{story.description}</p>

              <Link
                to={`/stories/${story.slug}`}
                className="craft-story-link"
              >
                READ STORY
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default CraftStories;
