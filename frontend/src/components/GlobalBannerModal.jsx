import React, { useEffect } from "react";
import banner from "../assets/banner.png";

const GlobalBannerModal = () => {

  // Optional: disable scroll completely
  useEffect(() => {
    document.body.style.overflow = "hidden";
  }, []);

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <img
          src={banner}
          alt="Notification Banner"
          style={{ width: "100%", height: "auto" }}
        />
      </div>
    </div>
  );
};

const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  backgroundColor: "rgba(0,0,0,0.6)", // thoda transparent rakho
  backdropFilter: "blur(15px)",      // 🔥 Yaha blur add karo
  WebkitBackdropFilter: "blur(15px)", // Safari support
  display: "flex",
  justifyContent: "Centre",
  alignItems: "Centre",
  zIndex: 9999,
};

const modalStyle = {
  width: "90%",
  maxWidth: "600px",
  borderRadius: "12px",
  overflow: "hidden",
  boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
};

export default GlobalBannerModal;