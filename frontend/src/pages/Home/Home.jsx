import React from "react";
import Navbar from "../../components/Navbar/Navbar";
import HeroSection from "../../components/HomeComponents/HeroSection";
import HomeCollection from "../../components/HomeComponents/HomeCollection";
import PopularPack from "../../components/HomeComponents/PopularPack";
import BookTest from "../../components/HomeComponents/BookTest";
import WhyChooseUs from "../../components/HomeComponents/WhyChooseUs";
import TrustBadges from "../../components/HomeComponents/TrustBadges";
import Testimonial from "../../components/HomeComponents/Testimonial";
import Footer from "../../components/Footer/Footer";
import Layout from "../../Layout/Layout";

function Home() {
  return (
    <Layout>
      <HeroSection />
      <HomeCollection />
      <PopularPack />
      <BookTest />
      <WhyChooseUs />
      <TrustBadges />
      <Testimonial />
    </Layout>
  );
}

export default Home;
