import Hero from "../../components/common/Hero";
import CategorySection from "../../components/home/CategorySection";
import CollectionSection from "../../components/home/CollectionSection";
import TrendingProducts from "../../components/home/TrendingProducts";
import CraftStories from "../../components/home/CraftStories";
import OurStoryBanner from "../../components/home/OurStoryBanner";

function Home() {
  return (
    <>
      <Hero />
      <CategorySection />
      <CollectionSection />
      <TrendingProducts />
      <CraftStories />
      <OurStoryBanner />
    </>
  );
}

export default Home;