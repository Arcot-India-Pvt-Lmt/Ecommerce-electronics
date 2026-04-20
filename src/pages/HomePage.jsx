import { useState } from "react";

import HeroSection from "../components/HeroSection";
import CategoryStrip from "../components/CategoryStrip";
import FeaturedCategoryProducts from "../components/FeaturedCategoryProducts";
import IndustrialDeals from "../components/IndustrialDeals";
import TopDeals from "../components/TopDeals";
import TrustedBrandsSection from "../components/TrustedBrandsSection";
import { getDefaultHomeAudienceCategory } from "../data/appCore";

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState(getDefaultHomeAudienceCategory);

  return (
    <>
      <HeroSection
        key={`hero-${selectedCategory}`}
        selectedCategory={selectedCategory}
      />
      <CategoryStrip
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
      />
      <FeaturedCategoryProducts
        key={`featured-${selectedCategory}`}
        selectedCategory={selectedCategory}
      />
      <IndustrialDeals />
      <TopDeals />
      <TrustedBrandsSection />
    </>
  );
}
