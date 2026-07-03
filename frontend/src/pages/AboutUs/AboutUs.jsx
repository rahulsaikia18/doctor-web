import React, { useState, useEffect } from "react";
import Layout from "../../Layout/Layout";
import {
  Shield, Award, Users, Clock, CheckCircle, Star,
  Heart, Target, Microscope, Building2, ChevronRight,
  Heart, Target, Microscope, Building2, ChevronRight,
  Home, Zap, Globe
} from "lucide-react";
import sujitSenImg from '../../assets/Sujit Sen.jpeg';
import pratimaSenImg from '../../assets/Pratima Sen.jpeg';

const stats = [
  { value: "30+", label: "Years of Excellence", icon: Award, color: "blue" },
  { value: "2+", label: "Collection centers", icon: Building2, color: "green" },
  { value: "1M+", label: "Tests Conducted", icon: Microscope, color: "purple" },
  { value: "99.9%", label: "Accuracy Rate", icon: Target, color: "amber" },
];

const missionPillars = [
  { icon: "⭐", title: "Trusted Brand", description: "Building trust through accuracy and transparency", color: "from-blue-500 to-blue-600" },
  { icon: "🗺️", title: "Pan-India Footprint", description: "Nationwide presence in 200+ cities", color: "from-indigo-500 to-indigo-600" },
  { icon: "💰", title: "Affordable", description: "World-class diagnostics at reasonable cost", color: "from-green-500 to-green-600" },
  { icon: "💡", title: "Innovation", description: "AI-powered diagnostics & digital records", color: "from-amber-500 to-amber-600" },
  { icon: "🔬", title: "Superior Quality", description: "NABL-accredited labs & ISO certification", color: "from-red-500 to-red-600" },
  { icon: "🏥", title: "Accessibility", description: "Healthcare available for all — anytime", color: "from-purple-500 to-purple-600" },
];

const boardMembers = [
  {
    name: "Sujit Sen",
    designation: "Founder and Chairman",
    image: sujitSenImg,
    description: "Leading the diagnostic center with a foundational vision for accessible, high-quality healthcare.",
  },
  {
    name: "Subham Sen",
    designation: "CEO",
    image: "",
    description: "Driving operational excellence and strategic vision across all branches.",
  },
  {
    name: "Sujit Sen",
    designation: "MD",
    image: sujitSenImg,
    description: "Ensuring clinical excellence and pioneering specialized care.",
  },
  {
    name: "Pratima Sen",
    designation: "Medical Director and Operations Director",
    image: pratimaSenImg,
    description: "Maintaining gold-standard quality benchmarks and robust digital transformations.",
  },
];

const milestones = [
  { year: "1995", title: "Foundation", description: "Established our first diagnostic center with a foundational vision for accessible, high-quality healthcare by Our Founder Mr. Sujit Sen", icon: Heart },
  { year: "2005", title: "Service Excellence", description: "Launched professional home collection services and upgraded our infrastructure with advanced semi-automatic analyzers to enhance testing accuracy.", icon: Globe },
  { year: "2019", title: "Specialized Care", description: "Expanded our clinical capabilities by introducing specialized in-house testing, including EEG and NCV services.", icon: Zap },
  { year: "2023", title: "Comprehensive Imaging & Expansion", description: "Inaugurated our second branch, reinforcing our commitment to operational excellence, while simultaneously launching comprehensive in-house X-ray imaging services.", icon: Building2 },
  { year: "2025", title: "Operational Integration", description: "Implemented a fully integrated Laboratory Information Management System (LIMS) across all locations to streamline patient data and laboratory efficiency.", icon: Clock },
  { year: "2026", title: "Digital Transformation", description: "Launched our robust online booking platform and instant digital report delivery system to provide a seamless, patient-first experience.", icon: Microscope },
  { year: "2027", title: "The Future of Diagnostics", description: "Coming Soon: We are pioneering AI-assisted diagnostics to deliver faster, smarter, and more precise health insights for our community.", icon: Target },
];

const whyChooseUs = [
  {
    icon: CheckCircle,
    title: "Accuracy & Precision",
    description: "State-of-the-art equipment and expert technicians ensure 99.9% accuracy in every result.",
    color: "blue",
  },
  {
    icon: Clock,
    title: "Quick Turnaround",
    description: "Most reports delivered digitally within 24 hours for immediate access from anywhere.",
    color: "green",
  },
  {
    icon: Users,
    title: "Expert Team",
    description: "Experienced pathologists, microbiologists, and biochemists with international expertise.",
    color: "purple",
  },
  {
    icon: Shield,
    title: "NABL Certified",
    description: "All our labs are NABL-accredited and ISO-certified for highest quality standards.",
    color: "amber",
  },
  {
    icon: Home,
    title: "Home Collection",
    description: "Free home sample collection at your doorstep — no queues, no travel needed.",
    color: "red",
  },
  {
    icon: Star,
    title: "Trusted by Millions",
    description: "Trusted by 5M+ patients across CHINSURAH with an average rating of 4.8 stars.",
    color: "indigo",
  },
];

const AboutUs = () => {
  const [activeYear, setActiveYear] = useState(null);

  const colorMap = {
    blue: { bg: "bg-blue-50", border: "border-blue-100", icon: "bg-blue-100", text: "text-blue-700", badge: "bg-blue-600" },
    green: { bg: "bg-green-50", border: "border-green-100", icon: "bg-green-100", text: "text-green-700", badge: "bg-green-600" },
    purple: { bg: "bg-purple-50", border: "border-purple-100", icon: "bg-purple-100", text: "text-purple-700", badge: "bg-purple-600" },
    amber: { bg: "bg-amber-50", border: "border-amber-100", icon: "bg-amber-100", text: "text-amber-700", badge: "bg-amber-600" },
    red: { bg: "bg-red-50", border: "border-red-100", icon: "bg-red-100", text: "text-red-700", badge: "bg-red-600" },
    indigo: { bg: "bg-indigo-50", border: "border-indigo-100", icon: "bg-indigo-100", text: "text-indigo-700", badge: "bg-indigo-600" },
  };

  return (
    <Layout>
      <div className="min-h-screen">

        {/* Hero Section */}
        <div className="relative bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 pt-10 pb-24 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 right-20 w-96 h-96 bg-blue-300 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-10 w-80 h-80 bg-indigo-400 rounded-full blur-3xl" />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-blue-200 text-sm mb-8">
              <span className="hover:text-white flex items-center gap-1 cursor-pointer" onClick={() => window.history.back()}>
                <Home className="h-3.5 w-3.5" /> Home
              </span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-white font-semibold">About Us</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 text-blue-100 text-sm font-semibold mb-6">
                  <Shield className="h-4 w-4 text-blue-300" /> NABL Accredited · ISO Certified · Since 1996
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight">
                  Dupleix<br />
                  <span className="text-blue-300">Diagnostic Centre</span>
                </h1>
                <p className="text-xl text-blue-100 italic font-medium mb-4">"Bharosa sahi jaanch ka"</p>
                <p className="text-blue-100 text-lg leading-relaxed mb-8">
                  Making superior quality diagnostic services accessible across the length and breadth of the country through innovative means — empowering millions to take charge of their health.
                </p>
                <div className="flex flex-wrap gap-3">
                  <span className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 text-white text-sm font-semibold">
                    <CheckCircle className="h-4 w-4 text-green-400" /> NABL Accredited Labs
                  </span>
                  <span className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 text-white text-sm font-semibold">
                    <CheckCircle className="h-4 w-4 text-green-400" /> ISO Certified
                  </span>
                  <span className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 text-white text-sm font-semibold">
                    <CheckCircle className="h-4 w-4 text-green-400" /> Free Home Collection
                  </span>
                </div>
              </div>

              <div>
                <img
                  src="https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/assets/img/aboutbanner.png"
                  alt="Dupleix Diagnostic Centre"
                  className="rounded-3xl shadow-2xl w-full h-auto ring-4 ring-white/10"
                  loading="lazy"
                  onError={e => { e.target.style.display = 'none'; }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="bg-white shadow-lg border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-0">
            <div className="grid grid-cols-2 md:grid-cols-4 -mt-8 gap-4">
              {stats.map(({ value, label, icon: Icon, color }) => {
                const c = colorMap[color];
                return (
                  <div key={label} className={`${c.bg} ${c.border} border rounded-2xl p-5 text-center shadow-sm hover:shadow-md transition-shadow`}>
                    <div className={`w-12 h-12 ${c.icon} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                      <Icon className={`h-6 w-6 ${c.text}`} />
                    </div>
                    <p className={`text-3xl font-extrabold ${c.text}`}>{value}</p>
                    <p className="text-gray-600 text-sm font-semibold mt-1">{label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Mission Section */}
          <section className="py-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <img
                  src="https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/assets/img/mp.png"
                  alt="Our Mission"
                  className="rounded-3xl shadow-xl w-full h-auto"
                  loading="lazy"
                  onError={e => { e.target.style.display = 'none'; }}
                />
              </div>
              <div>
                <span className="text-blue-600 font-semibold text-sm uppercase tracking-widest">Our Purpose</span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2 mb-6">
                  Our Mission
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed mb-10">
                  To be a Trusted Brand having Pan-India Footprint, making Superior Quality Diagnostics Services Accessible to the masses at Affordable Price through Innovative means.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {missionPillars.map((pillar) => (
                    <div
                      key={pillar.title}
                      className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group"
                    >
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${pillar.color} flex items-center justify-center mb-3 text-2xl shadow-md`}>
                        {pillar.icon}
                      </div>
                      <h3 className="font-bold text-gray-900 text-sm mb-1">{pillar.title}</h3>
                      <p className="text-gray-500 text-xs leading-relaxed">{pillar.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Why Choose Us */}
          <section className="py-16">
            <div className="text-center mb-12">
              <span className="text-blue-600 font-semibold text-sm uppercase tracking-widest">Our Advantage</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2 mb-4">
                Why Choose Dupleix Diagnostic
              </h2>
              <p className="text-gray-500 max-w-2xl mx-auto">
                Delivering world-class diagnostics with unmatched accuracy, speed, and convenience across India.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {whyChooseUs.map(({ icon: Icon, title, description, color }) => {
                const c = colorMap[color];
                return (
                  <div key={title} className={`${c.bg} border ${c.border} rounded-2xl p-6 hover:shadow-lg transition-shadow group`}>
                    <div className={`w-12 h-12 ${c.icon} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className={`h-6 w-6 ${c.text}`} />
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg mb-2">{title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Board of Directors */}
          <section className="py-16">
            <div className="text-center mb-12">
              <span className="text-blue-600 font-semibold text-sm uppercase tracking-widest">Leadership</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2 mb-4">Board of Directors</h2>
              <p className="text-gray-500 max-w-2xl mx-auto">
                Led by visionary leaders who bring decades of experience in healthcare and diagnostics.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {boardMembers.map((member) => (
                <div key={member.name} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                  <div className="relative h-64 overflow-hidden bg-gradient-to-br from-blue-100 to-indigo-100">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                      onError={e => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=3b82f6&color=fff&size=256`;
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <span className="inline-block bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {member.designation}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-gray-900 text-base mb-2">{member.name}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{member.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Journey Timeline */}
          <section className="py-16">
            <div className="text-center mb-12">
              <span className="text-blue-600 font-semibold text-sm uppercase tracking-widest">Our Story</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2 mb-4">Our Journey</h2>
              <p className="text-gray-500 max-w-2xl mx-auto">
                From a humble beginning to becoming one of West Bengal's most trusted diagnostic chains.
              </p>
            </div>

            <div className="relative">
              {/* center line */}
              <div className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-200 via-blue-400 to-blue-200" />

              <div className="space-y-10">
                {milestones.map((milestone, index) => {
                  const Icon = milestone.icon;
                  const isLeft = index % 2 === 0;
                  return (
                    <div key={milestone.year} className={`relative flex flex-col md:flex-row items-center ${isLeft ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                      {/* Dot */}
                      <div className="absolute left-1/2 -translate-x-1/2 z-10 hidden md:flex">
                        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center shadow-lg ring-4 ring-white">
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                      </div>

                      {/* Card */}
                      <div className={`md:w-5/12 ${isLeft ? 'md:pr-16' : 'md:pl-16'}`}>
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-shadow group">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-3xl font-extrabold text-blue-600">{milestone.year}</span>
                            <div className="md:hidden w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                              <Icon className="h-5 w-5 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">{milestone.title}</h3>
                          </div>
                          <p className="text-gray-600 leading-relaxed">{milestone.description}</p>
                        </div>
                      </div>
                      {/* Spacer for other side */}
                      <div className="hidden md:block md:w-5/12" />
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Bottom CTA */}
        <div className="relative bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 py-20 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 right-20 w-64 h-64 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-10 w-48 h-48 bg-blue-300 rounded-full blur-3xl" />
          </div>
          <div className="relative max-w-3xl mx-auto px-4 text-center">
            <div className="text-6xl mb-6">🔬</div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-6">
              Continuing Our Legacy of Trust
            </h2>
            <p className="text-blue-100 text-lg leading-relaxed mb-8">
              At Dupleix Diagnostic Centre, we believe that accurate diagnostics form the foundation of good healthcare. With every test we conduct, we uphold our promise of reliability, accessibility, and excellence.
            </p>
            <blockquote className="text-blue-200 text-xl italic font-medium">
              "Your health is our priority. Your trust is our commitment."
            </blockquote>
          </div>
        </div>

      </div>
    </Layout>
  );
};

export default AboutUs;