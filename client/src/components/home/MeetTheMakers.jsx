
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const makers = [
  {
    name: "The Pottery Artisan",
    craft: "POTTERY & CERAMICS",
    image: "/images/artisans/pottery-artisan.jpg",
  },
  {
    name: "The Jewellery Artisan",
    craft: "HANDMADE JEWELLERY",
    image: "/images/artisans/jewellery-artisan.jpg",
  },
  {
    name: "The Textile Artisan",
    craft: "HANDWOVEN TEXTILES",
    image: "/images/artisans/textile-artisan.jpg",
  },
];

function MeetTheMakers() {
  return (
    <section className="makers-section" id="makers">
      <div className="page-container">
        <div className="section-heading">
          <span className="section-eyebrow">THE HANDS BEHIND THE CRAFT</span>
          <h2>Meet the Makers</h2>
          <p>
            Behind every handmade creation is an artisan whose passion,
            patience and skill bring it to life.
          </p>
        </div>

        <div className="makers-grid">
          {makers.map((maker) => (
            <article className="artisan-card" key={maker.name}>
              <Link to="/artisans">
                <img src={maker.image} alt={maker.name} loading="lazy" />
                <span className="section-eyebrow">{maker.craft}</span>
                <h3>{maker.name}</h3>
                <span className="text-link">
                  DISCOVER THEIR CRAFT <ArrowUpRight size={16} />
                </span>
              </Link>
            </article>
          ))}
        </div>

        <div className="section-action">
          <Link to="/artisans" className="text-link">
            MEET ALL ARTISANS <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default MeetTheMakers;
