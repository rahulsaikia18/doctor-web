import React from 'react';
// Import your local images
import cmcImage from './img/cmc.jpeg';
import isoImage from './img/iso.jpg';
import udyamImage from './img/udyam.jpeg';
import ukImage from './img/uk.jpeg';

function TrustBadges() {
  // Certificate data
  const certificates = [
    { id: 1, image: cmcImage, alt: 'NABL Certificate', title: 'NABL Certified' },
    { id: 2, image: isoImage, alt: 'ISO 9001 Certificate', title: 'ISO 9001:2015' },
    { id: 3, image: udyamImage, alt: 'Udyam Certificate', title: 'Udyam Registered' },
    { id: 4, image: ukImage, alt: 'UK Certificate', title: 'UK Certification' }
  ];

  // Duplicate for seamless marquee
  const marqueeItems = [...certificates, ...certificates, ...certificates, ...certificates];

  return (
    <section className="py-16 bg-white overflow-hidden relative border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 mb-10 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">Recognized & Certified By</h2>
        <div className="w-16 h-1.5 bg-blue-600 mx-auto rounded-full"></div>
      </div>

      <div className="relative w-full flex items-center group">
        {/* Gradient Fades for Smooth Edges */}
        <div className="absolute left-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
        <div className="absolute right-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>

        {/* Marquee Track */}
        <div className="flex animate-marquee group-hover:[animation-play-state:paused] py-6">
          {marqueeItems.map((cert, index) => (
            <div
              key={`${cert.id}-${index}`}
              className="flex-shrink-0 mx-6 sm:mx-10 flex flex-col items-center"
            >
              <div className="flex items-center justify-center w-40 h-40 sm:w-52 sm:h-52 bg-white border border-gray-100 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_10px_40px_rgba(0,0,0,0.12)] transition-all duration-500 transform hover:-translate-y-2 cursor-pointer p-6 grayscale hover:grayscale-0">
                <img
                  src={cert.image}
                  alt={cert.alt}
                  className="w-full h-full object-contain drop-shadow-sm"
                />
              </div>
              <p className="mt-5 font-bold text-gray-600 text-sm md:text-base tracking-wide uppercase">
                {cert.title}
              </p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee {
          animation: marquee 25s linear infinite;
          width: max-content;
        }
      `}</style>
    </section>
  );
}

export default TrustBadges;