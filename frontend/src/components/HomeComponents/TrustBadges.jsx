import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AppUrl } from '../../lib/AppUrl';
import cmcImage from './img/cmc.jpeg';
import isoImage from './img/iso.jpg';
import udyamImage from '../../assets/Udyam certificate.jpeg';
import tradeLicenseImage from '../../assets/Trade license.jpeg';

const certificates = [
  { id: 1, image: cmcImage,   alt: 'NABL Certificate',     title: 'NABL Certified',    desc: 'National Accreditation' },
  { id: 2, image: isoImage,   alt: 'ISO 9001 Certificate', title: 'ISO 9001:2015',     desc: 'Quality Management' },
  { id: 3, image: udyamImage, alt: 'Udyam Certificate',    title: 'Udyam Registered',  desc: 'Govt. of India' },
  { id: 4, image: tradeLicenseImage, alt: 'Trade License', title: 'Trade License', desc: 'Authorized Business' },
];

function TrustBadges() {
  const [trustedText, setTrustedText] = useState('Trusted & Certified');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await axios.get(`${AppUrl}/api/public/settings`);
        if (res.data.success && res.data.data?.trustedCertifiedText) {
          setTrustedText(res.data.data.trustedCertifiedText);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      }
    };
    fetchSettings();
  }, []);
  // Duplicate certificates for seamless infinite scroll
  const scrollItems = [...certificates, ...certificates];

  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-b from-slate-50 via-white to-blue-50/30">

      {/* Subtle dot pattern */}
      <div
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-60" />

      <div className="relative z-10 max-w-7xl mx-auto px-4">

        {/* Heading */}
        <div className="text-center mb-14">
          <span className="inline-block text-xs font-bold tracking-[0.25em] uppercase text-blue-600 mb-3">
            Our Credentials
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-800 mb-4">
            {trustedText}
          </h2>
          <p className="text-gray-500 max-w-md mx-auto text-sm md:text-base">
            Accredited by leading national and international bodies ensuring the highest quality standards.
          </p>
          <div className="flex items-center justify-center mt-5 gap-2">
            <div className="h-px w-12 bg-blue-300 rounded-full" />
            <div className="h-1.5 w-8 bg-blue-500 rounded-full" />
            <div className="h-px w-12 bg-blue-300 rounded-full" />
          </div>
        </div>

        {/* ───── Marquee: Right-to-Left scrolling ───── */}
        <div className="trust-marquee-wrapper">
          <div className="trust-marquee-track">
            {scrollItems.map((cert, index) => (
              <div key={`${cert.id}-${index}`} className="trust-marquee-card group">
                <div className="trust-card-inner">
                  {/* Shine sweep on hover */}
                  <div className="cert-shine absolute inset-0 -translate-x-full z-10" />

                  <img
                    src={cert.image}
                    alt={cert.alt}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 relative z-0"
                  />
                </div>
                <div className="mt-4 text-center">
                  <p className="font-bold text-gray-800 text-sm tracking-wide">{cert.title}</p>
                  <p className="text-gray-400 text-xs mt-1">{cert.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      <style>{`
        /* Marquee wrapper */
        .trust-marquee-wrapper {
          overflow: hidden;
          width: 100%;
          mask-image: linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%);
          -webkit-mask-image: linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%);
        }

        /* Scrolling track */
        .trust-marquee-track {
          display: flex;
          gap: 1.5rem;
          width: max-content;
          animation: marqueeScroll 20s linear infinite;
        }

        .trust-marquee-wrapper:hover .trust-marquee-track {
          animation-play-state: paused;
        }

        /* Individual card */
        .trust-marquee-card {
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 220px;
        }

        @media (min-width: 768px) {
          .trust-marquee-card {
            width: 260px;
          }
        }

        /* Card inner box */
        .trust-card-inner {
          width: 100%;
          aspect-ratio: 1 / 1;
          background: white;
          border: 1px solid #f1f5f9;
          border-radius: 1rem;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.07);
          padding: 1.75rem;
          overflow: hidden;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.5s ease;
        }

        .group:hover .trust-card-inner {
          box-shadow: 0 12px 40px rgba(59, 130, 246, 0.18);
          border-color: #bfdbfe;
          transform: translateY(-8px);
        }

        /* Shine effect */
        .cert-shine {
          background: linear-gradient(
            105deg,
            transparent 40%,
            rgba(255, 255, 255, 0.55) 50%,
            transparent 60%
          );
        }
        .group:hover .cert-shine {
          transform: translateX(200%);
          transition: transform 0.7s ease;
        }

        /* Right-to-left keyframe */
        @keyframes marqueeScroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
}

export default TrustBadges;