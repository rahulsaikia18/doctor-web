import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle, ShieldCheck, Clock, FileText, MessageCircle, Phone, MessageSquare, ChevronLeft, ChevronRight, Home, Plus } from 'lucide-react';
import axios from 'axios';
import { AppUrl } from '../../lib/AppUrl';
import heroBg  from '../../assets/hero.png';
import slide2  from '../../assets/hero_slide_2.png';
import slide3  from '../../assets/hero_slide_3.png';
import slide4  from '../../assets/hero_slide_4.png';

/* ─── Slide data ─────────────────────────────────────────────────── */
const slides = [
  {
    id: 0,
    image: heroBg,
    badge:    'Trusted Diagnostic Centre in Eastern India',
    heading1: "India's Leading",
    heading2: 'Diagnostics center.',
    sub:      'Book top-quality lab tests and health packages from the comfort of your home. Experience fast, reliable, and secure digital health services.',
  },
  {
    id: 1,
    image: slide2,
    badge:    'State-of-the-Art Laboratory',
    heading1: 'Advanced Medical',
    heading2: 'Diagnostics Lab.',
    sub:      'Equipped with the latest technology and staffed by expert professionals to deliver accurate results for every test.',
  },
  {
    id: 2,
    image: slide3,
    badge:    'Home Sample Collection Available',
    heading1: 'Healthcare At',
    heading2: 'Your Doorstep.',
    sub:      'Our trained phlebotomists collect samples from your home — no queues, no travel, just convenient care.',
  },
  {
    id: 3,
    image: slide4,
    badge:    'NABL Accredited & ISO Certified',
    heading1: 'Precision Science',
    heading2: 'Trusted Results.',
    sub:      'Cutting-edge diagnostic technology meets rigorous quality standards so you get results you can count on.',
  },
  {
    id: 4,
    image: 'https://media.gettyimages.com/id/917730202/photo/female-patient-lying-down-ready-for-an-xray-and-radiologist-getting-ready-the-machine.jpg?s=612x612&w=0&k=20&c=elv5bisJnhXi7dDgTH3kJbPy3cg6VG4FYqTs3_wYsDM=',
    badge:    'Advanced Imaging Services',
    heading1: 'Digital',
    heading2: 'X-Ray Services.',
    sub:      'We have this also. Experience high-quality digital X-Ray imaging for accurate and quick diagnosis.',
  },
];

const AUTOPLAY_DELAY = 4500; // ms

function HeroSection() {
  const [current, setCurrent]   = useState(0);
  const [animDir, setAnimDir]   = useState(''); // 'slide-in-right' | 'slide-in-left'
  const [visible, setVisible]   = useState(true);
  const [heroBannerText, setHeroBannerText] = useState('Book Online to Avail Flat 10% OFF Now');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await axios.get(`${AppUrl}/api/public/settings`);
        if (res.data.success && res.data.data?.heroBannerText) {
          setHeroBannerText(res.data.data.heroBannerText);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      }
    };
    fetchSettings();
  }, []);

  /* ── helper: transition to a new slide ─────────────────────────── */
  const goTo = useCallback((next, direction = 'left') => {
    setVisible(false);
    setAnimDir(direction === 'left' ? 'slide-out-left' : 'slide-out-right');
    setTimeout(() => {
      setCurrent(next);
      setAnimDir(direction === 'left' ? 'slide-in-right' : 'slide-in-left');
      setVisible(true);
    }, 420);
  }, []);

  const next = useCallback(() => {
    goTo((current + 1) % slides.length, 'left');
  }, [current, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length, 'right');
  }, [current, goTo]);

  /* ── auto-play ──────────────────────────────────────────────────── */
  useEffect(() => {
    const timer = setInterval(next, AUTOPLAY_DELAY);
    return () => clearInterval(timer);
  }, [next]);

  const slide = slides[current];

  return (
    <>
      {/* ── keyframe styles injected once ─────────────────────────── */}
      <style>{`
        @keyframes slideInFromRight {
          from { transform: translateX(60px); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        @keyframes slideInFromLeft {
          from { transform: translateX(-60px); opacity: 0; }
          to   { transform: translateX(0);     opacity: 1; }
        }
        @keyframes slideOutToLeft {
          from { transform: translateX(0);    opacity: 1; }
          to   { transform: translateX(-60px); opacity: 0; }
        }
        @keyframes slideOutToRight {
          from { transform: translateX(0);   opacity: 1; }
          to   { transform: translateX(60px); opacity: 0; }
        }
        .slide-in-right  { animation: slideInFromRight  0.42s ease both; }
        .slide-in-left   { animation: slideInFromLeft   0.42s ease both; }
        .slide-out-left  { animation: slideOutToLeft    0.42s ease both; }
        .slide-out-right { animation: slideOutToRight   0.42s ease both; }

        /* background crossfade */
        .hero-bg {
          position: absolute; inset: 0;
          width: 100%; height: 100%;
          object-fit: cover;
          z-index: -2;
          transition: opacity 0.5s ease;
        }
      `}</style>

      <section className="relative min-h-[95vh] lg:min-h-screen flex items-center  pb-12 lg:pt-10 lg:pb-0 overflow-hidden">

        {/* ── background images (crossfade via opacity) ────────────── */}
        {slides.map((s, i) => (
          <img
            key={s.id}
            src={s.image}
            alt=""
            className="hero-bg"
            style={{ opacity: i === current ? 1 : 0 }}
          />
        ))}

        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-900/80 to-blue-800/40 mix-blend-multiply" />
        {/* Glass blur left */}
        <div className="absolute inset-y-0 left-0 w-full lg:w-2/3 bg-blue-900/10 backdrop-blur-[2px] z-[-1]" />

        {/* ── Desktop floating socials (right) ─────────────────────── */}
        <div className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 flex-col items-end space-y-4 z-20">
          <button
            onClick={() => window.open(`https://wa.me/919831188370?text=${encodeURIComponent('Hello! I would like to know more about your diagnostic services.')}`, '_blank')}
            className="flex items-center justify-end bg-green-500 hover:bg-green-600 rounded-full shadow-lg transition-all duration-300 w-14 hover:w-44 group overflow-hidden whitespace-nowrap text-white h-14"
          >
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-semibold pl-4">WhatsApp Us</span>
            <div className="w-14 h-14 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="h-6 w-6" />
            </div>
          </button>

          <button
            onClick={() => window.open('tel:919831188370')}
            className="flex items-center justify-end bg-blue-600 hover:bg-blue-700 rounded-full shadow-lg transition-all duration-300 w-14 hover:w-40 group overflow-hidden whitespace-nowrap text-white h-14"
          >
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-semibold pl-4">Call Us Now</span>
            <div className="w-14 h-14 flex items-center justify-center flex-shrink-0">
              <Phone className="h-6 w-6" />
            </div>
          </button>

          <button
            onClick={() => window.open('sms:919831188370')}
            className="flex items-center justify-end bg-purple-600 hover:bg-purple-700 rounded-full shadow-lg transition-all duration-300 w-14 hover:w-40 group overflow-hidden whitespace-nowrap text-white h-14"
          >
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-semibold pl-4">Live Support</span>
            <div className="w-14 h-14 flex items-center justify-center flex-shrink-0">
              <MessageSquare className="h-6 w-6" />
            </div>
          </button>
        </div>

        {/* ── Main content ─────────────────────────────────────────── */}
        <div className="container mx-auto px-4 relative z-10 h-full">
          <div className="flex flex-col justify-center h-full">

            {/* Animated text block */}
            <div className={`lg:w-[80%] text-white pt-8 lg:pt-0 ${animDir}`}>

              {/* Trust Badges - Horizontal top row (Responsive) */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6 mb-8 w-full max-w-4xl">
                {/* Card 1: 10% OFF */}
                <div className="flex items-center p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg w-full max-w-[320px] transform transition-transform duration-300 hover:scale-105 hover:bg-white/15 cursor-default relative overflow-hidden">
                  <div className="w-12 h-12 rounded-full bg-blue-500/30 flex items-center justify-center border border-blue-400/50 flex-shrink-0 text-white font-black text-2xl mr-4 shadow-inner">
                    %
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-bold text-sm leading-snug mb-1.5">{heroBannerText}</h4>
                    <hr className="border-white/20 mb-1.5" />
                    <p className="text-blue-100 text-[11px] leading-tight">Coupon Auto Applied on checkout</p>
                  </div>
                </div>

                {/* Card 2: Free Home Collection */}
                <div className="flex items-center p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg w-full max-w-[320px] transform transition-transform duration-300 hover:scale-105 hover:bg-white/15 cursor-default relative overflow-hidden">
                  <div className="w-12 h-12 rounded-full bg-green-500/30 flex items-center justify-center border border-green-400/50 flex-shrink-0 text-white relative mr-4 shadow-inner">
                    <Home className="w-6 h-6" />
                    <div className="absolute top-1.5 right-1.5 bg-green-500 rounded-full w-3.5 h-3.5 flex items-center justify-center border border-white/20">
                      <Plus className="w-3 h-3 text-white" strokeWidth={4} />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-bold text-sm leading-snug mb-1.5">Free Home Sample Collection</h4>
                    <hr className="border-white/20 mb-1.5" />
                    <p className="text-green-100 text-[11px] leading-tight">Free Home Collection</p>
                  </div>
                </div>
              </div>

              {/* Badge */}
              <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-semibold mb-8 shadow-sm">
                <ShieldCheck className="h-4 w-4 text-blue-300" />
                <span>{slide.badge}</span>
              </div>

              {/* Heading */}
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold leading-tight mb-6 drop-shadow-xl tracking-tight">
                {slide.heading1}<br />
                <span className="text-blue-300">{slide.heading2}</span>
              </h1>

              {/* Sub-text */}
              <p className="text-lg md:text-xl text-blue-50 mb-10 max-w-2xl drop-shadow-md font-medium leading-relaxed">
                {slide.sub}
              </p>

              {/* Mobile socials */}
              <div className="flex md:hidden flex-wrap gap-3 mb-8">
                <button
                  onClick={() => window.open(`https://wa.me/919831188370?text=${encodeURIComponent('Hello! I would like to know more about your diagnostic services.')}`, '_blank')}
                  className="flex items-center bg-green-500 hover:bg-green-600 rounded-full shadow-lg px-4 py-2.5 text-white"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  <span className="font-semibold text-sm">WhatsApp</span>
                </button>
                <button
                  onClick={() => window.open('tel:919831188370')}
                  className="flex items-center bg-blue-600 hover:bg-blue-700 rounded-full shadow-lg px-4 py-2.5 text-white"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  <span className="font-semibold text-sm">Call Us</span>
                </button>
                <button
                  onClick={() => window.open('sms:919831188370')}
                  className="flex items-center bg-purple-600 hover:bg-purple-700 rounded-full shadow-lg px-4 py-2.5 text-white"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  <span className="font-semibold text-sm">Chat</span>
                </button>
              </div>

              {/* Feature badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 max-w-3xl">
                <div className="flex items-center space-x-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 shadow-lg">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-400/30 flex-shrink-0">
                    <Clock className="h-6 w-6 text-blue-300" />
                  </div>
                  <span className="font-bold text-sm leading-tight text-blue-50">Fast<br />Reports</span>
                </div>

                <div className="flex items-center space-x-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 shadow-lg">
                  <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center border border-green-400/30 flex-shrink-0">
                    <CheckCircle className="h-6 w-6 text-green-300" />
                  </div>
                  <span className="font-bold text-sm leading-tight text-blue-50">NABL<br />Certified</span>
                </div>

                <div className="flex items-center space-x-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 shadow-lg">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-400/30 flex-shrink-0">
                    <FileText className="h-6 w-6 text-purple-300" />
                  </div>
                  <span className="font-bold text-sm leading-tight text-blue-50">Digital<br />Records</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Prev / Next arrows ───────────────────────────────────── */}
        {/* <button
          onClick={prev}
          aria-label="Previous slide"
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-200 shadow-lg"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={next}
          aria-label="Next slide"
          className="absolute right-20 md:right-24 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-200 shadow-lg"
        >
          <ChevronRight className="h-6 w-6" />
        </button> */}

        {/* ── Dot indicators ───────────────────────────────────────── */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => goTo(i, i > current ? 'left' : 'right')}
              aria-label={`Go to slide ${i + 1}`}
              className={`rounded-full transition-all duration-300 ${
                i === current
                  ? 'w-8 h-2.5 bg-white'
                  : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>

        {/* ── Progress bar ─────────────────────────────────────────── */}
        <div className="absolute bottom-0 left-0 w-full h-1 bg-white/10 z-20">
          <div
            key={current}
            className="h-full bg-blue-400/80"
            style={{
              animation: `progressBar ${AUTOPLAY_DELAY}ms linear forwards`,
            }}
          />
        </div>
        <style>{`
          @keyframes progressBar {
            from { width: 0%; }
            to   { width: 100%; }
          }
        `}</style>

      </section>
    </>
  );
}

export default HeroSection;