import React from "react";
import { MessageCircle } from "lucide-react";
import Footer from "../components/Footer/Footer";
import Navbar from "../components/Navbar/Navbar";

function Layout({ children }) {
  const handleWhatsAppClick = () => {

    const phoneNumber = "919831188370";
    const message =
      "Hello! I would like to know more about your diagnostic services.";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow pt-20 lg:pt-40">{children}</main>

      <div className="bg-gray-900 text-white p-4 text-center">
        <Footer />
      </div>

    </div>
  );
}

export default Layout;
