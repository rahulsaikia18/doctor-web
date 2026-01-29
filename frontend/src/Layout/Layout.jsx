import React from "react";
import { MessageCircle } from "lucide-react";
import Footer from "../components/Footer/Footer";
import Navbar from "../components/Navbar/Navbar";

function Layout({ children }) {
  const handleWhatsAppClick = () => {
    // Replace with your actual WhatsApp number
    const phoneNumber = "+919876543210"; // Example Indian number
    const message =
      "Hello! I would like to know more about your diagnostic services.";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Main Content */}
      <main className="flex-grow">{children}</main>

      {/* Footer - You'll need to import your Footer component */}
      {/* <Footer /> */}
      <div className="bg-gray-900 text-white p-4 text-center">
        <Footer />
      </div>

      {/* Floating WhatsApp Button */}
    </div>
  );
}

export default Layout;
