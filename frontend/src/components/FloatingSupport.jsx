import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';

const FloatingSupport = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = () => setIsOpen(!isOpen);

  const supportOptions = [
    {
      name: 'WhatsApp',
      icon: <i className="fab fa-whatsapp text-2xl"></i>,
      color: 'bg-green-500 hover:bg-green-600',
      href: 'https://wa.me/919051489197', // Replace with actual WhatsApp number
      textColor: 'text-white'
    },
    {
      name: 'Instagram',
      icon: <i className="fab fa-instagram text-2xl"></i>,
      color: 'bg-pink-500 hover:bg-pink-600',
      href: 'https://www.instagram.com/dupleixdiagnostics?utm_source=qr', // Replace with actual profile
      textColor: 'text-white'
    },
    {
      name: 'Facebook',
      icon: <i className="fab fa-facebook-f text-2xl"></i>,
      color: 'bg-blue-600 hover:bg-blue-700',
      href: 'https://www.facebook.com/share/18gxfBKyCc/?mibextid=wwXIfr', // Replace with actual page
      textColor: 'text-white'
    },
    {
      name: 'Mail',
      icon: <i className="fas fa-envelope text-xl"></i>,
      color: 'bg-red-500 hover:bg-red-600',
      href: 'mailto:support@example.com', // Replace with actual email
      textColor: 'text-white'
    }
  ];

  return (
    <div className="fixed bottom-24 lg:bottom-6 left-6 z-50 flex flex-col items-start space-y-4 pointer-events-none">
      {/* Options Menu */}
      <div 
        className={`flex flex-col space-y-3 transition-all duration-300 ease-in-out origin-bottom-left ${
          isOpen ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-90 translate-y-8 pointer-events-none'
        }`}
      >
        {supportOptions.map((option, index) => (
          <a
            key={index}
            href={option.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-center w-12 h-12 rounded-full shadow-lg ${option.color} ${option.textColor} transition-transform hover:scale-110`}
            title={option.name}
          >
            {option.icon}
          </a>
        ))}
      </div>

      {/* Main Toggle Button */}
      <button
        onClick={toggleOpen}
        className={`pointer-events-auto flex items-center justify-center h-14 rounded-full shadow-2xl bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300 ${
          isOpen ? 'w-14' : 'px-5'
        }`}
      >
        {isOpen ? (
          <X className="w-6 h-6 flex-shrink-0" />
        ) : (
          <div className="flex items-center space-x-2">
            <MessageCircle className="w-6 h-6 flex-shrink-0" />
            <span className="font-semibold whitespace-nowrap text-sm md:text-base">Support</span>
          </div>
        )}
      </button>
    </div>
  );
};

export default FloatingSupport;
