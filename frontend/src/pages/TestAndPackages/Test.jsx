// Test.jsx
import React, { useState } from 'react';
import Layout from "../../Layout/Layout";

const Test = () => {
  // Sample test data
  const testData = [
    {
      id: 1,
      name: "Complete Blood Count",
      description: "Complete blood count test for overall health assessment",
      category: "blood",
      price: 299,
      mrp: 500,
      discount: 40,
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png"
    },
    {
      id: 2,
      name: "Thyroid Profile",
      description: "Comprehensive thyroid function test",
      category: "thyroid",
      price: 599,
      mrp: 1000,
      discount: 40,
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/thyroid.png"
    },
    {
      id: 3,
      name: "Liver Function Test",
      description: "Complete liver health assessment",
      category: "liver",
      price: 699,
      mrp: 1200,
      discount: 42,
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Liver.png"
    },
    {
      id: 4,
      name: "Kidney Function Test",
      description: "Comprehensive kidney health check",
      category: "kidney",
      price: 799,
      mrp: 1400,
      discount: 43,
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Kidney.png"
    },
    {
      id: 5,
      name: "Lipid Profile",
      description: "Complete cholesterol and lipid panel",
      category: "heart",
      price: 899,
      mrp: 1500,
      discount: 40,
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png"
    },
    {
      id: 6,
      name: "Diabetes Screening",
      description: "Complete diabetes assessment package",
      category: "blood",
      price: 499,
      mrp: 900,
      discount: 45,
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png"
    }
  ];

  const categories = [
    { id: 'all', name: 'All Tests', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/All-icon.png' },
    { id: 'blood', name: 'Blood Tests', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png' },
    { id: 'thyroid', name: 'Thyroid Tests', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/thyroid.png' },
    { id: 'liver', name: 'Liver Tests', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Liver.png' },
    { id: 'kidney', name: 'Kidney Tests', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Kidney.png' },
    { id: 'heart', name: 'Heart Tests', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png' }
  ];

  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter tests based on selected category and search term
  const filteredTests = testData.filter(test => {
    const matchesCategory = filter === 'all' || test.category === filter;
    const matchesSearch = searchTerm === '' || 
      test.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleBookNow = (test) => {
    alert(`Booking will be functional after backend integration for test: ${test.name}`);
    console.log('Book now:', test);
    // Implement booking functionality here
  };

  return (
    <Layout>
      {/* Main container with side padding */}
      <div className="px-4 sm:px-6 lg:px-8 xl:px-12 max-w-7xl mx-auto">
        
        {/* Breadcrumb */}
        <div className="mb-6 pt-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span className="hover:text-blue-600 cursor-pointer">Home</span>
            <span className="fa fa-angle-right"></span>
            <span className="text-gray-800 font-medium">Diagnostic Tests</span>
          </div>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Comprehensive Diagnostic Tests
          </h1>
          <p className="text-gray-600 text-lg max-w-3xl">
            Book reliable diagnostic tests from NABL accredited labs with accurate results
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-2xl">
            <input
              type="text"
              placeholder="Search for tests..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            />
            <i className="fa fa-search absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
          </div>
        </div>

        {/* Category Filter Section */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Filter by Test Category</h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setFilter(category.id)}
                className={`
                  flex items-center gap-3 px-5 py-3 rounded-xl transition-all duration-200
                  ${filter === category.id 
                    ? 'bg-blue-600 text-white shadow-lg transform scale-[1.02]' 
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-300 hover:shadow-md'
                  }
                `}
              >
                <img 
                  src={category.icon} 
                  alt={category.name}
                  className="w-6 h-6 object-contain"
                />
                <span className="font-medium whitespace-nowrap">
                  {category.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 px-2">
          <p className="text-gray-600">
            Showing <span className="font-semibold text-gray-800">{filteredTests.length}</span> tests
            {filter !== 'all' && (
              <span> in <span className="font-semibold text-blue-600">
                {categories.find(c => c.id === filter)?.name}
              </span></span>
            )}
          </p>
        </div>

        {/* Tests Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-12">
          {filteredTests.map((test) => (
            <div 
              key={test.id} 
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group"
            >
              {/* Test Icon/Image */}
              <div className="relative h-40 overflow-hidden bg-gradient-to-br from-blue-50 to-gray-50 p-8">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100/20 to-transparent"></div>
                <div className="relative h-full flex items-center justify-center">
                  <img 
                    src={test.icon} 
                    alt={test.name}
                    className="w-24 h-24 object-contain group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="absolute top-4 right-4">
                  <span className="bg-red-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
                    {test.discount}% OFF
                  </span>
                </div>
              </div>
              
              {/* Test Details */}
              <div className="p-6">
                {/* Test Name */}
                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
                  {test.name}
                </h3>
                
                {/* Test Description */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {test.description}
                </p>
                
                {/* Price Display */}
                <div className="flex items-baseline justify-between mb-6">
                  <div>
                    <div className="flex items-baseline gap-2 mb-1">
                      <del className="text-gray-400 text-sm">₹{test.mrp.toLocaleString()}</del>
                      <div className="text-2xl font-bold text-blue-600">
                        ₹{test.price.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-green-600 font-semibold text-sm">
                      Save ₹{(test.mrp - test.price).toLocaleString()}
                    </div>
                  </div>
                </div>
                
                {/* Single Book Now Button */}
                <button
                  onClick={() => handleBookNow(test)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3.5 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <i className="fa fa-calendar-check"></i>
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredTests.length === 0 && (
          <div className="text-center py-16 px-4 my-8 bg-gray-50 rounded-2xl">
            <div className="text-gray-400 text-6xl mb-6">
              <i className="fa fa-flask"></i>
            </div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-3">
              No tests found
            </h3>
            <p className="text-gray-500 text-lg max-w-md mx-auto mb-6">
              Try adjusting your search or filter to find what you're looking for.
            </p>
            <button
              onClick={() => {
                setFilter('all');
                setSearchTerm('');
              }}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold shadow-md"
            >
              View All Tests
            </button>
          </div>
        )}

        {/* Quality Assurance Note */}
        <div className="text-center mt-12 pt-8 border-t border-gray-200">
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 text-gray-600">
            <div className="flex items-center gap-2">
              <i className="fa fa-shield-check text-blue-500 text-xl"></i>
              <span className="font-medium">NABL Accredited Labs</span>
            </div>
            <div className="hidden sm:block text-gray-400">•</div>
            <div className="flex items-center gap-2">
              <i className="fa fa-clock text-blue-500 text-xl"></i>
              <span className="font-medium">Same Day Reports</span>
            </div>
            <div className="hidden sm:block text-gray-400">•</div>
            <div className="flex items-center gap-2">
              <i className="fa fa-home text-blue-500 text-xl"></i>
              <span className="font-medium">Home Sample Collection</span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Test;