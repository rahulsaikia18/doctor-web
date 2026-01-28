import React, { useState } from 'react';
import Layout from "../../Layout/Layout";

const Doctors = () => {
  const doctorsData = [
    {
      id: 1,
      name: "Dr. Anjali Sharma",
      specialization: "Cardiologist",
      experience: "15 years",
      rating: 4.8,
      reviews: 1247,
      fee: 800,
      image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400",
      verified: true,
      online: true,
      languages: ["English", "Hindi"],
      availability: ["Today", "Tomorrow"]
    },
    {
      id: 2,
      name: "Dr. Rajesh Kumar",
      specialization: "Neurologist",
      experience: "12 years",
      rating: 4.7,
      reviews: 987,
      fee: 1200,
      image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400",
      verified: true,
      online: true,
      languages: ["English", "Hindi"],
      availability: ["Today"]
    },
    {
      id: 3,
      name: "Dr. Priya Singh",
      specialization: "Dermatologist",
      experience: "8 years",
      rating: 4.9,
      reviews: 1532,
      fee: 600,
      image: "https://images.unsplash.com/photo-1594824434340-7e7dfc37cabb?w-400",
      verified: true,
      online: true,
      languages: ["English", "Hindi", "Bengali"],
      availability: ["Today", "Tomorrow"]
    },
    {
      id: 4,
      name: "Dr. Amit Patel",
      specialization: "Orthopedic",
      experience: "20 years",
      rating: 4.6,
      reviews: 2341,
      fee: 1500,
      image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400",
      verified: true,
      online: false,
      languages: ["English", "Hindi", "Gujarati"],
      availability: ["Tomorrow"]
    },
    {
      id: 5,
      name: "Dr. Sneha Verma",
      specialization: "Pediatrician",
      experience: "10 years",
      rating: 4.8,
      reviews: 1890,
      fee: 700,
      image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400",
      verified: true,
      online: true,
      languages: ["English", "Hindi"],
      availability: ["Today", "Tomorrow"]
    },
    {
      id: 6,
      name: "Dr. Vikram Singh",
      specialization: "Psychiatrist",
      experience: "14 years",
      rating: 4.5,
      reviews: 876,
      fee: 1000,
      image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400",
      verified: true,
      online: true,
      languages: ["English", "Hindi"],
      availability: ["Today"]
    },
    {
      id: 7,
      name: "Dr. Neha Gupta",
      specialization: "Gynecologist",
      experience: "9 years",
      rating: 4.9,
      reviews: 2100,
      fee: 900,
      image: "https://images.unsplash.com/photo-1594824434340-7e7dfc37cabb?w=400",
      verified: true,
      online: true,
      languages: ["English", "Hindi", "Marathi"],
      availability: ["Today", "Tomorrow"]
    },
    {
      id: 8,
      name: "Dr. Sanjay Mehta",
      specialization: "ENT Specialist",
      experience: "18 years",
      rating: 4.7,
      reviews: 1450,
      fee: 750,
      image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400",
      verified: true,
      online: true,
      languages: ["English", "Hindi"],
      availability: ["Tomorrow"]
    }
  ];

  const specializations = [
    "All Doctors",
    "Cardiologist",
    "Neurologist",
    "Dermatologist",
    "Orthopedic",
    "Pediatrician",
    "Psychiatrist",
    "Gynecologist",
    "ENT Specialist"
  ];

  const [doctors, setDoctors] = useState(doctorsData);
  const [selectedSpecialization, setSelectedSpecialization] = useState("All Doctors");
  const [sortBy, setSortBy] = useState("rating");
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);

  // Filter and sort doctors
  const filteredDoctors = doctors
    .filter(doctor => {
      if (selectedSpecialization === "All Doctors") return true;
      return doctor.specialization === selectedSpecialization;
    })
    .filter(doctor => {
      if (!showOnlineOnly) return true;
      return doctor.online;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating;
        case "experience":
          return parseInt(b.experience) - parseInt(a.experience);
        case "fee-low":
          return a.fee - b.fee;
        case "fee-high":
          return b.fee - a.fee;
        default:
          return 0;
      }
    });

  const handleBookAppointment = (doctor) => {
    alert(`Booking appointment with ${doctor.name}`);
    // Implement booking logic here
  };

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Find & Consult with Doctors</h1>
        <p className="text-gray-600">Book appointments with certified doctors</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Specialization Filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Specialization
            </label>
            <div className="flex overflow-x-auto pb-2 space-x-2">
              {specializations.map((spec) => (
                <button
                  key={spec}
                  onClick={() => setSelectedSpecialization(spec)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap ${
                    selectedSpecialization === spec
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          {/* Other Filters */}
          <div className="flex flex-wrap gap-4">
            {/* Online Only Toggle */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="online-only"
                checked={showOnlineOnly}
                onChange={(e) => setShowOnlineOnly(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor="online-only" className="text-sm text-gray-700">
                Online Only
              </label>
            </div>

            {/* Sort Dropdown */}
            <div>
              <label htmlFor="sort" className="text-sm text-gray-700 mr-2">
                Sort by:
              </label>
              <select
                id="sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-1"
              >
                <option value="rating">Highest Rated</option>
                <option value="experience">Experience</option>
                <option value="fee-low">Fee: Low to High</option>
                <option value="fee-high">Fee: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-gray-600">
          Showing {filteredDoctors.length} of {doctorsData.length} doctors
        </p>
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredDoctors.map((doctor) => (
          <div
            key={doctor.id}
            className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
          >
            {/* Doctor Header */}
            <div className="p-6">
              <div className="flex items-start space-x-4">
                {/* Doctor Image */}
                <div className="relative">
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                  {doctor.verified && (
                    <div className="absolute -bottom-1 -right-1 bg-green-500 text-white p-1 rounded-full">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Doctor Info */}
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-800">{doctor.name}</h3>
                  <p className="text-blue-600 font-medium">{doctor.specialization}</p>
                  
                  {/* Rating and Experience */}
                  <div className="flex items-center mt-2 space-x-4">
                    <div className="flex items-center">
                      <span className="text-yellow-500 mr-1">★</span>
                      <span className="font-semibold">{doctor.rating}</span>
                      <span className="text-gray-500 text-sm ml-1">({doctor.reviews})</span>
                    </div>
                    <span className="text-gray-500">•</span>
                    <span className="text-gray-600">{doctor.experience} exp</span>
                  </div>
                </div>
              </div>

              {/* Languages */}
              <div className="mt-4">
                <div className="flex flex-wrap gap-2">
                  {doctor.languages.map((lang, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <div className="mt-4">
                <div className="flex flex-wrap gap-2">
                  {doctor.availability.map((day, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium"
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>

              {/* Online Status */}
              <div className="mt-4">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                  doctor.online
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  <span className={`w-2 h-2 rounded-full mr-2 ${
                    doctor.online ? 'bg-green-500' : 'bg-gray-400'
                  }`}></span>
                  {doctor.online ? 'Online Available' : 'Clinic Only'}
                </span>
              </div>
            </div>

            {/* Footer with Fee and Action */}
            <div className="border-t border-gray-100 px-6 py-4 bg-gray-50">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600">Consultation Fee</div>
                  <div className="text-xl font-bold text-gray-800">₹{doctor.fee}</div>
                </div>
                <button
                  onClick={() => handleBookAppointment(doctor)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* No Results Message */}
      {filteredDoctors.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No doctors found</h3>
          <p className="text-gray-500">Try changing your filters</p>
        </div>
      )}

      {/* Load More */}
      {filteredDoctors.length > 0 && (
        <div className="text-center mt-8">
          <button className="bg-gray-100 text-gray-700 px-8 py-3 rounded-lg hover:bg-gray-200 transition-colors font-medium">
            Load More Doctors
          </button>
        </div>
      )}
    </Layout>
  );
};

export default Doctors;