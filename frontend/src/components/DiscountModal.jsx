import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import logo from '../assets/logo.jpg';
import { useDispatch, useSelector } from 'react-redux';
import { openAuthModal } from '../redux/slices/authSlice';

const DiscountModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    // Only show if the user hasn't seen it and isn't authenticated yet
    const hasSeenDiscountModal = localStorage.getItem('hasSeenDiscountModal');
    if (!hasSeenDiscountModal && !isAuthenticated) {
      // Add a slight delay for better UX
      const timer = setTimeout(() => {
        setIsOpen(true);
        localStorage.setItem('hasSeenDiscountModal', 'true');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-300 border border-gray-100">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors z-10"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
        
        <div className="px-8 pt-10 pb-8 text-center flex flex-col items-center">
          <img src={logo} alt="Dupleix Diagnostics" className="h-16 w-auto mb-6 object-contain" />
          
          <h2 className="text-4xl font-black text-gray-900 mb-3 tracking-tight">Wait!</h2>
          <p className="text-gray-600 mb-8 font-medium text-lg leading-snug">
            We want to give you <span className="font-extrabold text-blue-600">10% discount</span> on your first order.
          </p>
          
          <button
            onClick={() => {
              setIsOpen(false);
              dispatch(openAuthModal());
            }}
            className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-500/30 transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            Login to Claim
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiscountModal;
