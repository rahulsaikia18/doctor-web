import React from 'react';
import { CheckCircle, ShieldCheck, Clock, FileText, MessageCircle, Phone, MessageSquare } from 'lucide-react';
import heroBg from '../../assets/hero.png';

function HeroSection() {
  return (
    <section 
      className="relative min-h-[95vh] lg:min-h-screen flex items-center pt-24 pb-12 lg:pt-32 lg:pb-0 overflow-hidden"
    >
      <img src={heroBg} alt="Hero Background" className="absolute inset-0 w-full h-full object-cover z-[-2]" />
      {/* Dark/Gradient Overlay for readability and premium feel */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-900/80 to-blue-800/40 mix-blend-multiply"></div>
      
      {/* A subtle extra glass blur layer on the left side */}
      <div className="absolute inset-y-0 left-0 w-full lg:w-2/3 bg-blue-900/10 backdrop-blur-[2px] z-[-1]"></div>

      {/* Desktop Floating Socials (Right Side) */}
      <div className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 flex-col items-end space-y-4 z-20">
        <button
          onClick={() => window.open(`https://wa.me/+91000000000?text=${encodeURIComponent("Hello! I would like to know more about your diagnostic services.")}`, "_blank")}
          className="flex items-center justify-end bg-green-500 hover:bg-green-600 rounded-full shadow-lg transition-all duration-300 w-14 hover:w-44 group overflow-hidden whitespace-nowrap text-white h-14"
        >
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-semibold pl-4">WhatsApp Us</span>
          <div className="w-14 h-14 flex items-center justify-center flex-shrink-0">
             <MessageCircle className="h-6 w-6" />
          </div>
        </button>

        <button
          onClick={() => window.open('tel:+1234567890')}
          className="flex items-center justify-end bg-blue-600 hover:bg-blue-700 rounded-full shadow-lg transition-all duration-300 w-14 hover:w-40 group overflow-hidden whitespace-nowrap text-white h-14"
        >
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-semibold pl-4">Call Us Now</span>
          <div className="w-14 h-14 flex items-center justify-center flex-shrink-0">
             <Phone className="h-6 w-6" />
          </div>
        </button>

        <button
          onClick={() => {}}
          className="flex items-center justify-end bg-purple-600 hover:bg-purple-700 rounded-full shadow-lg transition-all duration-300 w-14 hover:w-40 group overflow-hidden whitespace-nowrap text-white h-14"
        >
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-semibold pl-4">Live Support</span>
          <div className="w-14 h-14 flex items-center justify-center flex-shrink-0">
             <MessageSquare className="h-6 w-6" />
          </div>
        </button>
      </div>

      <div className="container mx-auto px-4 relative z-10 h-full">
        <div className="flex flex-col justify-center h-full">
          
          {/* Text Content */}
          <div className="lg:w-[80%] text-white pt-8 lg:pt-0">
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-semibold mb-8 shadow-sm">
              <ShieldCheck className="h-4 w-4 text-blue-300" />
              <span>Trusted Diagnostic Center in Eastern India</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold leading-tight mb-6 drop-shadow-xl tracking-tight">
              India's Leading<br/>
              <span className="text-blue-300">Diagnostics Center.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-blue-50 mb-10 max-w-2xl drop-shadow-md font-medium leading-relaxed">
              Book top-quality lab tests and health packages from the comfort of your home. Experience fast, reliable, and secure digital health services.
            </p>
            
            {/* Mobile Socials (Horizontal) */}
            <div className="flex md:hidden flex-wrap gap-3 mb-8">
              <button
                onClick={() => window.open(`https://wa.me/+91000000000?text=${encodeURIComponent("Hello! I would like to know more about your diagnostic services.")}`, "_blank")}
                className="flex items-center bg-green-500 hover:bg-green-600 rounded-full shadow-lg px-4 py-2.5 text-white"
              >
                 <MessageCircle className="h-4 w-4 mr-2" />
                 <span className="font-semibold text-sm">WhatsApp</span>
              </button>
              <button
                onClick={() => window.open('tel:+1234567890')}
                className="flex items-center bg-blue-600 hover:bg-blue-700 rounded-full shadow-lg px-4 py-2.5 text-white"
              >
                 <Phone className="h-4 w-4 mr-2" />
                 <span className="font-semibold text-sm">Call Us</span>
              </button>
              <button
                onClick={() => {}}
                className="flex items-center bg-purple-600 hover:bg-purple-700 rounded-full shadow-lg px-4 py-2.5 text-white"
              >
                 <MessageSquare className="h-4 w-4 mr-2" />
                 <span className="font-semibold text-sm">Chat</span>
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 max-w-3xl">
               <div className="flex items-center space-x-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 shadow-lg">
                 <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-400/30 flex-shrink-0">
                   <Clock className="h-6 w-6 text-blue-300" />
                 </div>
                 <span className="font-bold text-sm leading-tight text-blue-50">Fast<br/>Reports</span>
               </div>
               
               <div className="flex items-center space-x-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 shadow-lg">
                 <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center border border-green-400/30 flex-shrink-0">
                   <CheckCircle className="h-6 w-6 text-green-300" />
                 </div>
                 <span className="font-bold text-sm leading-tight text-blue-50">NABL<br/>Certified</span>
               </div>
               
               <div className="flex items-center space-x-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 shadow-lg">
                 <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-400/30 flex-shrink-0">
                   <FileText className="h-6 w-6 text-purple-300" />
                 </div>
                 <span className="font-bold text-sm leading-tight text-blue-50">Digital<br/>Records</span>
               </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default HeroSection;