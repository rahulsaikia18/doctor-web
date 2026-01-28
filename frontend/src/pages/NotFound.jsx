import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from "../Layout/Layout";

const NotFound = () => {
  const [particles, setParticles] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Create floating particles
  useEffect(() => {
    setIsLoaded(true);
    
    // Create floating animation particles
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      x: Math.random() * 100,
      y: Math.random() * 100,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5,
    }));
    setParticles(newParticles);

    // Animation loop for particles
    const interval = setInterval(() => {
      setParticles(prev => prev.map(p => ({
        ...p,
        x: (p.x + p.speedX + 100) % 100,
        y: (p.y + p.speedY + 100) % 100,
      })));
    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <Layout>
      <div className="min-h-[80vh] flex items-center justify-center p-4 relative overflow-hidden">
        {/* Background Particles */}
        <div className="absolute inset-0">
          {particles.map(particle => (
            <div
              key={particle.id}
              className="absolute rounded-full bg-blue-200 opacity-20"
              style={{
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                animation: `float ${3 + particle.id % 5}s ease-in-out infinite alternate`,
              }}
            />
          ))}
        </div>

        {/* Animated Background Elements */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>

        <div className="relative z-10 max-w-4xl w-full">
          <div className={`text-center transition-all duration-1000 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            
            {/* Animated 404 Number */}
            <div className="relative mb-8">
              <div className="text-[200px] md:text-[280px] font-bold tracking-tighter leading-none">
                <span className="relative inline-block">
                  <span className="text-blue-600 animate-bounce delay-100">4</span>
                  <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-6xl text-blue-300 rotate-12 animate-spin-slow">
                    🧬
                  </span>
                </span>
                <span className="text-purple-600 animate-pulse">0</span>
                <span className="text-green-600 animate-bounce delay-300">4</span>
              </div>
              
              {/* Floating elements around numbers */}
              <div className="absolute top-10 left-1/4 animate-float text-4xl">🔬</div>
              <div className="absolute top-20 right-1/4 animate-float text-4xl" style={{ animationDelay: '1s' }}>💉</div>
              <div className="absolute bottom-20 left-1/3 animate-float text-4xl" style={{ animationDelay: '2s' }}>🧪</div>
              <div className="absolute bottom-10 right-1/3 animate-float text-4xl" style={{ animationDelay: '1.5s' }}>🩺</div>
            </div>

            {/* Error Message */}
            <div className="mb-10">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4 animate-fade-in-up">
                Page Not Found
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                Oops! The page you're looking for seems to have wandered off into the digital wilderness.
              </p>
              <p className="text-gray-500 mt-2 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                Don't worry, our diagnostic tools are on the case!
              </p>
            </div>

            {/* Animated Search Icon */}
            <div className="mb-8 animate-pulse">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-50 rounded-full">
                <div className="relative">
                  <div className="w-12 h-12 border-4 border-blue-600 rounded-full"></div>
                  <div className="absolute -bottom-2 -right-2 w-4 h-8 bg-blue-600 transform rotate-45"></div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '0.9s' }}>
              <Link
                to="/"
                className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 overflow-hidden"
              >
                <span className="relative z-10">Return Home</span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-blue-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute -inset-1 bg-blue-400 rounded-xl blur opacity-0 group-hover:opacity-30 transition-opacity duration-500"></div>
              </Link>

              <button
                onClick={() => window.history.back()}
                className="group relative px-8 py-4 bg-white text-gray-700 border-2 border-gray-200 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 overflow-hidden"
              >
                <span className="relative z-10">Go Back</span>
                <div className="absolute inset-0 bg-gray-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
            </div>

            {/* Additional Help */}
            <div className="mt-12 pt-8 border-t border-gray-200 animate-fade-in-up" style={{ animationDelay: '1.2s' }}>
              <p className="text-gray-600 mb-4">You can also:</p>
              <div className="flex flex-wrap justify-center gap-6">
                <Link to="/tests" className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors">
                  <span className="text-2xl">🧪</span>
                  <span>Browse Tests</span>
                </Link>
                <Link to="/doctors" className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors">
                  <span className="text-2xl">👨‍⚕️</span>
                  <span>Find Doctors</span>
                </Link>
                <Link to="/contact" className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors">
                  <span className="text-2xl">📞</span>
                  <span>Contact Support</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Animated DNA Strand */}
        <div className="absolute bottom-0 right-0 w-64 h-64 opacity-10">
          <svg viewBox="0 0 200 200" className="w-full h-full animate-spin-slow">
            <path
              d="M20,100 C40,60 60,140 80,100 C100,60 120,140 140,100 C160,60 180,140 200,100"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              className="text-blue-300"
            />
            <circle cx="20" cy="100" r="4" fill="currentColor" className="text-blue-400 animate-pulse" />
            <circle cx="80" cy="100" r="4" fill="currentColor" className="text-blue-400 animate-pulse" style={{ animationDelay: '0.5s' }} />
            <circle cx="140" cy="100" r="4" fill="currentColor" className="text-blue-400 animate-pulse" style={{ animationDelay: '1s' }} />
            <circle cx="200" cy="100" r="4" fill="currentColor" className="text-blue-400 animate-pulse" style={{ animationDelay: '1.5s' }} />
          </svg>
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(10deg);
          }
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }

        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }

        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
      `}</style>
    </Layout>
  );
};

export default NotFound;