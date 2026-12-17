
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const stories = [
  {
    category: "TRADITION & HERITAGE",
    title: "The Art of Keeping Traditions Alive",
    description:
      "Discover the stories and skills passed down through generations.",
    image: "/images/stories/indian-crafts.jpg",
    link: "/about",
  },
  {
    category: "MEET THE MAKERS",
    title: "The People Behind Every Creation",
    description:
      "Get to know the artisans who turn imagination into handmade beauty.",
    image: "/images/stories/artisan-stories.jpg",
    link: "/artisans",
  },
  {
    category: "THE MAKING PROCESS",
    title: "From Skilled Hands to Your Home",
    description:
      "Explore the patience, detail and care behind every handmade piece.",
    image: "/images/stories/pottery-story.jpg",
    link: "/about",
  },
];

function CraftStories() {
  return (
    <section className="stories-section">
      <div className="page-container">
        <div className="section-heading">
          <span className="section-eyebrow">MORE THAN JUST OBJECTS</span>
          <h2>Stories Behind the Craft</h2>
          <p>
            Every handmade creation carries a story worth discovering.
          </p>
        </div>

        <div className="stories-grid">
          {stories.map((story) => (
            <article className="story-card" key={story.title}>
              <Link to={story.link}>
                <img src={story.image} alt={story.title} loading="lazy" />
                <span>{story.category}</span>
                <h3>{story.title}</h3>
                <p>{story.description}</p>
                <span className="text-link">
                  READ THE STORY <ArrowUpRight size={16} />
                </span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CraftStories;
