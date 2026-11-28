// src/pages/Home.js

import React from "react";
import HeroSection from "../pages/home/HeroSection";
import PromoBanner from "../pages/home/PromoBanner";
import BrowseByCategory from "../pages/home/categories";
import FlashDeals from "../pages/home/flash";
import BestSellingProducts from "../pages/home/BestSellingProducts";
import Tailer from "../pages/home/tailer";
import ExploreProducts from "./home/Exploral";
import ServicesStrip from "./home/ServicesStrip";

function Home() {
  return (
    <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 20px" }}>
      <HeroSection />
      <PromoBanner />
      <FlashDeals />
      <BrowseByCategory />
      <BestSellingProducts />
      <Tailer />
      <ExploreProducts />
      <ServicesStrip />
    </main>
  );
}

export default Home;
