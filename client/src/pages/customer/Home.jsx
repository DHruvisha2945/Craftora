import Hero from "@/components/common/Hero";
import CategorySection from "@/components/home/CategorySection";
import CollectionSection from "@/components/home/CollectionSection";
import MeetTheMakers from "@/components/home/MeetTheMakers";
import TrendingProducts from "@/components/home/TrendingProducts";
import CraftStories from "@/components/home/CraftStories";
import OurStoryBanner from "@/components/home/OurStoryBanner";
import { PageTransition } from "@/components/common/MotionPrimitives";

function Home() {
  return (
    <PageTransition>
      {/* 01. Editorial Hero */}
      <Hero />
      {/* 02. Shop by Category */}
      <CategorySection />
      {/* 03. Curated Collections */}
      <CollectionSection />
      {/* 04. Meet the Makers */}
      <MeetTheMakers />
      {/* 05. Trending Handmade Finds */}
      <TrendingProducts />
      {/* 06. Craft Stories */}
      <CraftStories />
      {/* 07. Our Story Banner */}
      <OurStoryBanner />
      {/* 08. Footer rendered by CustomerLayout */}
    </PageTransition>
  );
}

export default Home;
