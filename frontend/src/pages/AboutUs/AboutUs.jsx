import React, { useState, useEffect } from "react";
import Layout from "../../Layout/Layout";
import { useApi } from "../../hook/useApi";

const AboutUs = () => {
  const { data: aboutData, loading, error } = useApi('/api/public/about');
  
  const [boardMembers, setBoardMembers] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [heroContent, setHeroContent] = useState({});
  const [missionContent, setMissionContent] = useState({});
  const [whyChooseUs, setWhyChooseUs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (aboutData) {
      // Set hero content
      setHeroContent({
        title: aboutData.title || "Dupleix Diagnostic Center",
        subtitle: aboutData.subtitle || "Bharosa sahi jaanch ka",
        description: aboutData.description || "Making superior quality diagnostic services accessible across length and breadth of the country through innovative means.",
        bannerImage: aboutData.images?.[0] || "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/assets/img/aboutbanner.png"
      });

      // Set mission content
      setMissionContent({
        title: aboutData.missionTitle || "Our Mission",
        description: aboutData.missionDescription || "To be a Trusted Brand having Pan-India Footprint, making Superior Quality Diagnostics Services Accessible to the masses at Affordable Price through Innovative means.",
        image: aboutData.images?.[1] || "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/assets/img/mp.png"
      });

      // Set board members
      setBoardMembers(aboutData.boardOfDirectors || [
        {
          name: "Dr. Sushil Shah",
          designation: "Founder & Chairman",
          image: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/assets/img/sushil.png",
          description: "Pioneer in Indian diagnostics industry with over 4 decades of experience",
        },
        {
          name: "Mr. Ashutosh Raghuvanshi",
          designation: "CEO & MD",
          image: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/assets/img/ashutosh.png",
          description: "Leading healthcare transformation with strategic vision",
        },
        {
          name: "Dr. Kunal Sarkar",
          designation: "Medical Director",
          image: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/assets/img/kunal.png",
          description: "Renowned cardiologist ensuring clinical excellence",
        },
        {
          name: "Dr. Aarti Shah",
          designation: "Director - Operations",
          image: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/assets/img/aarti.png",
          description: "Driving operational efficiency and quality standards",
        },
      ]);

      // Set milestones (journey)
      setMilestones(aboutData.journey || [
        { year: "1996", title: "Foundation", description: "Started as a single lab in Mumbai" },
        { year: "2005", title: "Expansion", description: "Launched first franchise model" },
        { year: "2012", title: "Technology", description: "Implemented LIMS across all labs" },
        { year: "2018", title: "Digital", description: "Launched online booking platform" },
        { year: "2021", title: "Pan-India", description: "Reached 500+ collection centers" },
        { year: "2023", title: "Innovation", description: "AI-powered diagnostics launched" },
      ]);

      // Set Why Choose Us
      setWhyChooseUs(aboutData.whyChooseUs || [
        {
          icon: "✓",
          title: "Accuracy & Precision",
          description: "State-of-the-art equipment and highly trained technicians ensure 99.9% accuracy in test results."
        },
        {
          icon: "⏱️",
          title: "Quick Turnaround",
          description: "Most test reports delivered within 24 hours through digital platforms for immediate access."
        },
        {
          icon: "👥",
          title: "Expert Team",
          description: "Team of experienced pathologists, microbiologists, and biochemists with international expertise."
        }
      ]);

      setIsLoading(false);
    }
  }, [aboutData]);

  if (loading || isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="text-red-500 mb-4">Error loading about content</div>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-500 text-white rounded-lg"
          >
            Retry
          </button>
        </div>
      </Layout>
    );
  }

  const missionPillars = [
    { icon: "⭐", title: "Trusted Brand", description: "Building trust through accuracy" },
    { icon: "🗺️", title: "Pan-India Footprint", description: "Nationwide presence" },
    { icon: "💰", title: "Affordable", description: "Cost-effective solutions" },
    { icon: "💡", title: "Innovation", description: "Cutting-edge technology" },
    { icon: "🔬", title: "Superior Quality", description: "Premium diagnostics" },
    { icon: "🏥", title: "Accessibility", description: "Available to all" },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl overflow-hidden mb-16">
        <div className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Image */}
            <div className="relative">
              <img
                src={heroContent.bannerImage}
                alt="Pathkind Labs Team"
                className="rounded-2xl shadow-2xl w-full h-auto"
                loading="lazy"
              />
            </div>

            {/* Right Side - Content */}
            <div>
              <div className="mb-6">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                    <span className="text-white text-2xl font-bold">D</span>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-semibold text-gray-800">
                    Dupleix Diagnostic{" "}
                    <span className="text-blue-600">Center</span>
                  </h1>
                </div>

                <p className="text-2xl font-medium text-gray-600 italic mb-6">
                  "{heroContent.subtitle}"
                </p>

                <p className="text-lg text-gray-700 leading-relaxed">
                  {heroContent.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2 bg-white px-4 py-3 rounded-lg shadow-sm">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 font-bold text-xl">✓</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">
                      NABL Accredited
                    </p>
                    <p className="text-sm text-gray-600">
                      Highest Quality Standards
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 bg-white px-4 py-3 rounded-lg shadow-sm">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-xl">
                      500+
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">
                      Collection Centers
                    </p>
                    <p className="text-sm text-gray-600">Across India</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mission Section */}
      <div className="mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Image */}
          <div className="relative">
            <img
              src={missionContent.image}
              alt="Our Mission"
              className="rounded-2xl shadow-lg w-full h-auto"
              loading="lazy"
            />
          </div>

          {/* Right Side - Mission Content */}
          <div>
            <div className="mb-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-800">
                  {missionContent.title}
                </h2>
              </div>

              <p className="text-lg text-gray-700 leading-relaxed mb-8">
                {missionContent.description}
              </p>
            </div>

            {/* Mission Pillars */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {missionPillars.map((pillar, index) => (
                <div
                  key={index}
                  className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                >
                  <div className="text-3xl mb-3">{pillar.icon}</div>
                  <h3 className="font-bold text-gray-800 mb-1">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-gray-600">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Board of Directors */}
      {boardMembers.length > 0 && (
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Board of Directors
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Led by visionary leaders who bring decades of experience in
              healthcare and diagnostics
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {boardMembers.map((member, index) => (
              <div
                key={index}
                className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="relative h-64">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=3b82f6&color=fff&size=256`;
                    }}
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    {member.name}
                  </h3>
                  <p className="text-blue-600 font-medium mb-3">
                    {member.designation || member.position}
                  </p>
                  <p className="text-gray-600 text-sm">{member.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Journey Timeline */}
      {milestones.length > 0 && (
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Our Journey</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              From a humble beginning to becoming a leading diagnostic chain in
              India
            </p>
          </div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-blue-200"></div>

            {/* Milestones */}
            <div className="space-y-12">
              {milestones.map((milestone, index) => (
                <div
                  key={index}
                  className={`relative flex flex-col md:flex-row items-center ${
                    index % 2 === 0 ? "md:flex-row-reverse" : ""
                  }`}
                >
                  {/* Timeline Node */}
                  <div className="absolute left-1/2 transform -translate-x-1/2 md:left-1/2 md:-translate-x-1/2 w-8 h-8 bg-blue-600 rounded-full border-4 border-white z-10"></div>

                  {/* Content */}
                  <div
                    className={`md:w-5/12 ${index % 2 === 0 ? "md:pr-12" : "md:pl-12"}`}
                  >
                    <div className="bg-white p-6 rounded-xl shadow-lg">
                      <div className="flex items-center space-x-3 mb-3">
                        <span className="text-2xl font-bold text-blue-600">
                          {milestone.year}
                        </span>
                        <span className="text-lg font-bold text-gray-800">
                          {milestone.title}
                        </span>
                      </div>
                      <p className="text-gray-600">{milestone.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Why Choose Us */}
      {whyChooseUs.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 md:p-12 mb-16">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
            Why Choose Pathkind Labs
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {whyChooseUs.map((item, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-sm">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">{item.icon}</span>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Additional Information */}
      <div className="mt-16 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="text-5xl mb-6">🔬</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Continuing Our Legacy of Trust
          </h2>
          <p className="text-lg text-gray-700 leading-relaxed mb-8">
            At Pathkind Labs, we believe that accurate diagnostics form the
            foundation of good healthcare. With every test we conduct, we uphold
            our promise of reliability, accessibility, and excellence. Our
            journey continues as we innovate and expand, bringing world-class
            diagnostic services to every corner of India.
          </p>
          <p className="text-gray-600 italic">
            "Your health is our priority. Your trust is our commitment."
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default AboutUs;