import React from 'react'
import Navbar from '../../components/Navbar/Navbar'
import HeroSection from '../../components/HomeComponents/HeroSection'
import PopularPack from '../../components/HomeComponents/PopularPack'
import BookTest from '../../components/HomeComponents/BookTest'
import WhyChooseUs from '../../components/HomeComponents/WhyChooseUs'
import TrustBadges from '../../components/HomeComponents/TrustBadges'
import Testimonial from '../../components/HomeComponents/Testimonial'
import Footer from '../../components/Footer/Footer'

function Home() {
  return (
    <>
    <Navbar/>
    <HeroSection/>
    <PopularPack/>
    <BookTest/>
    <WhyChooseUs/>
    <TrustBadges/>
    <Testimonial/>
    <Footer/>
    </>
  )
}

export default Home