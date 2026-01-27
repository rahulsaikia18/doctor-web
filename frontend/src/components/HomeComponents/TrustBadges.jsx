import React, { useEffect, useRef } from 'react';

function TrustBadges() {
  const scrollContainerRef = useRef(null);

  // Certificate logos only - no text
  const certificates = [
    {
      id: 1,
      logo: 'https://img.freepik.com/premium-vector/iso-international-organization-standardization-logo-vector_1166422-961.jpg?semt=ais_user_personalization&w=740&q=80',
      alt: 'NABL'
    },
    {
      id: 2,
      logo: 'https://img.freepik.com/premium-vector/iso-international-organization-standardization-logo-vector_1166422-961.jpg?semt=ais_user_personalization&w=740&q=80',
      alt: 'ISO 9001'
    },
    {
      id: 3,
      logo: 'https://img.freepik.com/premium-vector/iso-international-organization-standardization-logo-vector_1166422-961.jpg?semt=ais_user_personalization&w=740&q=80',
      alt: 'CAP'
    },
    {
      id: 4,
      logo: 'https://img.freepik.com/premium-vector/iso-international-organization-standardization-logo-vector_1166422-961.jpg?semt=ais_user_personalization&w=740&q=80',
      alt: 'ISO 27001'
    }
  ];

  // Duplicate for seamless scroll
  const duplicatedCertificates = [...certificates, ...certificates, ...certificates];

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    let scrollSpeed = 1.5;
    let animationId;
    let isPaused = false;

    const autoScroll = () => {
      if (!isPaused) {
        scrollContainer.scrollLeft += scrollSpeed;
        
        // Reset for infinite scroll
        if (scrollContainer.scrollLeft >= scrollContainer.scrollWidth / 3) {
          scrollContainer.scrollLeft = 0;
        }
      }
      animationId = requestAnimationFrame(autoScroll);
    };

    // Start auto-scroll
    animationId = requestAnimationFrame(autoScroll);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <section className="py-8 bg-gray-50">
      <div className="relative">
        {/* Horizontal Auto-Scrolling Container */}
        <div
          ref={scrollContainerRef}
          className="flex overflow-hidden py-4"
        >
          {/* Certificates Logos */}
          <div className="flex items-center space-x-16 px-4">
            {duplicatedCertificates.map((cert, index) => (
              <div
                key={`${cert.id}-${index}`}
                className="flex-shrink-0"
              >
                {/* Just Logo - No Text, No Background */}
                <div className="w-40 h-40 flex items-center justify-center p-4">
                  <img
                    src={cert.logo}
                    alt={cert.alt}
                    className="w-full h-full object-contain opacity-80 hover:opacity-100 transition-opacity duration-300"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side Fades */}
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-gray-50 to-transparent"></div>
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-gray-50 to-transparent"></div>
      </div>

      <style jsx>{`
        .overflow-hidden {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .overflow-hidden::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}

export default TrustBadges;