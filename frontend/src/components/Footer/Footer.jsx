import React, { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Facebook, Twitter, Linkedin, Instagram, Youtube, ChevronUp } from 'lucide-react';

function Footer() {
  const currentYear = new Date().getFullYear();
  const [showBackToTop, setShowBackToTop] = useState(false);

  const quickLinks = [
    'Get in Touch',
    'Terms of Use',
    'Disclaimer',
    'Privacy Policy',
    'Blogs',
    'Video',
    'EDOS'
  ];

  const socialMedia = [
    { icon: <Facebook className="h-5 w-5" />, name: 'Facebook', url: '#' },
    { icon: <Twitter className="h-5 w-5" />, name: 'Twitter', url: '#' },
    { icon: <Linkedin className="h-5 w-5" />, name: 'LinkedIn', url: '#' },
    { icon: <Instagram className="h-5 w-5" />, name: 'Instagram', url: '#' },
    { icon: <Youtube className="h-5 w-5" />, name: 'YouTube', url: '#' }
  ];

  const cities = ['Varanasi', 'Kolkata', 'Gurgaon'];

  // Show/hide back to top button based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <footer className="bg-gray-900 text-white relative">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-blue-800 rounded-lg flex items-center justify-center">
                <span className="text-lg font-bold">P</span>
              </div>
              <div>
                <h3 className="text-xl font-bold">Pathkind Labs</h3>
                <p className="text-gray-400 text-sm">Trusted Diagnostics</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm">
              Delivering accurate diagnostic services with care and precision across India.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a 
                    href="#" 
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-6">Contact Us</h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Phone className="h-5 w-5 text-blue-400 mt-0.5" />
                <div>
                  <div className="font-medium">Call Us</div>
                  <div className="text-gray-400 text-sm">11111 11111</div>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <Mail className="h-5 w-5 text-blue-400 mt-0.5" />
                <div>
                  <div className="font-medium">Mail Us</div>
                  <div className="text-gray-400 text-sm">example@gmail.com</div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-blue-400 mt-0.5" />
                <div>
                  <div className="font-medium">Radiology Test Available in</div>
                  <div className="text-gray-400 text-sm">
                    {cities.map((city, index) => (
                      <span key={city}>
                        {city}
                        {index < cities.length - 1 && ', '}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Social Media & Newsletter */}
          <div>
            <h4 className="text-lg font-semibold mb-6">Follow Us</h4>
            <div className="flex space-x-3 mb-8">
              {socialMedia.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  className="w-10 h-10 bg-gray-800 hover:bg-blue-800 rounded-full flex items-center justify-center transition-colors"
                  aria-label={social.name}
                >
                  {social.icon}
                </a>
              ))}
            </div>

            {/* <div>
              <h5 className="font-medium mb-3">Stay Updated</h5>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-4 py-2 rounded-l-lg bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-800"
                />
                <button className="px-4 py-2 bg-blue-800 hover:bg-blue-900 rounded-r-lg text-sm font-medium transition-colors">
                  Subscribe
                </button>
              </div>
            </div> */}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800 py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            {/* Copyright */}
            <div className="text-gray-400 text-sm">
              © {currentYear} Dupleix Diagnostic Center. All Rights Reserved | 
              <a href="#" className="hover:text-white ml-1 transition-colors">Unsubscribe</a>
            </div>

            {/* Certifications */}
            <div className="flex items-center space-x-6">
              <div className="text-xs text-gray-400">
                <span className="font-medium">Certifications:</span> NABL | ISO 9001 | CAP
              </div>
            </div>

            {/* Payment Methods */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-5 bg-gray-800 rounded"></div>
              <div className="w-8 h-5 bg-gray-800 rounded"></div>
              <div className="w-8 h-5 bg-gray-800 rounded"></div>
              <div className="w-8 h-5 bg-gray-800 rounded"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top Button - Appears on scroll */}
      <button 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-6 right-6 w-12 h-12 bg-blue-900 hover:bg-blue-950 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 z-50 ${
          showBackToTop 
            ? 'opacity-100 translate-y-0' 
            : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
        aria-label="Back to top"
        style={{ marginRight: 'calc((100vw - 100%) / 2)' }} // Prevents horizontal page shift
      >
        {/* Animated Arrows Container */}
        <div className="relative w-6 h-6 overflow-hidden">
          {/* Arrow 1 */}
          <div className="absolute inset-0 flex items-center justify-center animate-arrow-up-1">
            <ChevronUp className="w-5 h-5 text-white" />
          </div>
          
          {/* Arrow 2 */}
          <div className="absolute inset-0 flex items-center justify-center animate-arrow-up-2">
            <ChevronUp className="w-5 h-5 text-white" />
          </div>
          
          {/* Arrow 3 */}
          <div className="absolute inset-0 flex items-center justify-center animate-arrow-up-3">
            <ChevronUp className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* Ripple Effect */}
        <div className="absolute inset-0 rounded-full border-2 border-blue-700/30 animate-ripple"></div>
      </button>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes arrowUp1 {
          0%, 100% {
            transform: translateY(100%);
            opacity: 0;
          }
          10%, 30% {
            transform: translateY(0%);
            opacity: 1;
          }
          40% {
            transform: translateY(-100%);
            opacity: 0;
          }
        }

        @keyframes arrowUp2 {
          0%, 33% {
            transform: translateY(100%);
            opacity: 0;
          }
          43%, 63% {
            transform: translateY(0%);
            opacity: 1;
          }
          73% {
            transform: translateY(-100%);
            opacity: 0;
          }
        }

        @keyframes arrowUp3 {
          0%, 66% {
            transform: translateY(100%);
            opacity: 0;
          }
          76%, 96% {
            transform: translateY(0%);
            opacity: 1;
          }
          100% {
            transform: translateY(-100%);
            opacity: 0;
          }
        }

        @keyframes ripple {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(1.5);
            opacity: 0;
          }
        }

        .animate-arrow-up-1 {
          animation: arrowUp1 3s infinite ease-in-out;
        }

        .animate-arrow-up-2 {
          animation: arrowUp2 3s infinite ease-in-out;
        }

        .animate-arrow-up-3 {
          animation: arrowUp3 3s infinite ease-in-out;
        }

        .animate-ripple {
          animation: ripple 2s infinite ease-in-out;
        }
      `}</style>
    </footer>
  );
}

export default Footer;