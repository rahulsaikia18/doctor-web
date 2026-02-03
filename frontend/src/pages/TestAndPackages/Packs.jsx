// Packs.jsx
import React, { useState } from 'react';
import Layout from "../../Layout/Layout";

const Packs = () => {
  // Sample package data
  const packagesData = [
    {
      id: 'PL218',
      name: 'HEALTHKIND ACTIVE',
      image: 'https://www.pathkindlabs.com/uploads/packages/pl218_3.jpg',
      profiles: 8,
      tests: 11,
      parameters: 66,
      mrp: 5535,
      price: 1449,
      discount: 74,
      category: 'heart'
    },
    {
      id: 'PL37',
      name: 'HEALTHKIND TOTAL',
      image: 'https://www.pathkindlabs.com/uploads/packages/pl371.jpg',
      profiles: 10,
      tests: 13,
      parameters: 85,
      mrp: 7365,
      price: 1949,
      discount: 74,
      category: 'liver'
    },
    {
      id: 'PL101',
      name: 'HEALTHKIND ADVANCE',
      image: 'https://www.pathkindlabs.com/uploads/packages/pl101_3.jpg',
      profiles: 15,
      tests: 19,
      parameters: 97,
      mrp: 11915,
      price: 4999,
      discount: 58,
      category: 'bone'
    },
    {
      id: 'PL20',
      name: 'HEALTHKIND COMPLETE',
      image: 'https://www.pathkindlabs.com/uploads/packages/pl20_3.jpg',
      profiles: 13,
      tests: 17,
      parameters: 92,
      mrp: 10065,
      price: 3299,
      discount: 67,
      category: 'thyroid'
    },
    {
      id: 'PL217',
      name: 'HEALTHKIND LITE',
      image: 'https://www.pathkindlabs.com/uploads/packages/pl217_3.jpg',
      profiles: 6,
      tests: 9,
      parameters: 35,
      mrp: 4735,
      price: 1099,
      discount: 77,
      category: 'kidney'
    },
    {
      id: 'PL102',
      name: 'HEALTHKIND PLATINUM',
      image: 'https://www.pathkindlabs.com/uploads/packages/pl102_3.jpg',
      profiles: 16,
      tests: 21,
      parameters: 99,
      mrp: 13855,
      price: 5999,
      discount: 57,
      category: 'heart'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Packages', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/All-icon.png' },
    { id: 'bone', name: 'Bone Health', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/bone.png' },
    { id: 'liver', name: 'Liver Health', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Liver.png' },
    { id: 'kidney', name: 'Kidney Health', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Kidney.png' },
    { id: 'thyroid', name: 'Thyroid Health', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/thyroid.png' },
    { id: 'heart', name: 'Heart Health', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png' }
  ];

  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter packages based on selected category and search term
  const filteredPacks = packagesData.filter(pack => {
    const matchesCategory = filter === 'all' || pack.category === filter;
    const matchesSearch = searchTerm === '' || 
      pack.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleBuyNow = (pack) => {
    alert(`Buy will be work after backend integration for package: ${pack.name}`);
    console.log('Buying package:', pack);
    // Implement buy now functionality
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
            <span className="text-gray-800 font-medium">Health Packages</span>
          </div>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Comprehensive Health Packages
          </h1>
          <p className="text-gray-600 text-lg max-w-3xl">
            Choose from our wide range of health checkup packages designed for your specific needs
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-2xl">
            <input
              type="text"
              placeholder="Search for health packages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            />
            <i className="fa fa-search absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
          </div>
        </div>

        {/* Category Filter Section */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Filter by Health Category</h2>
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
            Showing <span className="font-semibold text-gray-800">{filteredPacks.length}</span> packages
            {filter !== 'all' && (
              <span> in <span className="font-semibold text-blue-600">
                {categories.find(c => c.id === filter)?.name}
              </span></span>
            )}
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-12">
          {filteredPacks.map((pack) => (
            <div 
              key={pack.id} 
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group"
            >
              {/* Package Image with Badge */}
              <div className="relative h-52 overflow-hidden">
                <img 
                  src={pack.image} 
                  alt={pack.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-4 right-4">
                  <span className="bg-red-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
                    {pack.discount}% OFF
                  </span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              
              {/* Package Details */}
              <div className="p-6">
                {/* Package Name */}
                <h3 className="text-xl font-bold text-gray-900 mb-4 line-clamp-1">
                  {pack.name}
                </h3>
                
                {/* Package Stats */}
                <div className="mb-5">
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-700">{pack.profiles}</div>
                      <div className="text-xs text-gray-600 mt-1">Profiles</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-700">{pack.tests}</div>
                      <div className="text-xs text-gray-600 mt-1">Tests</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-700">{pack.parameters}</div>
                      <div className="text-xs text-gray-600 mt-1">Parameters</div>
                    </div>
                  </div>
                  
                  {/* Price Display */}
                  <div className="flex items-baseline justify-between mb-6">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <del className="text-gray-400 text-sm">₹{pack.mrp.toLocaleString()}</del>
                        <div className="text-2xl font-bold text-blue-600">
                          ₹{pack.price.toLocaleString()}
                        </div>
                      </div>
                      <div className="text-green-600 font-semibold text-sm mt-1">
                        Save ₹{(pack.mrp - pack.price).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Single Action Button */}
                <button
                  onClick={() => handleBuyNow(pack)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3.5 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl active:scale-[0.98]"
                >
                  Buy Now
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredPacks.length === 0 && (
          <div className="text-center py-16 px-4 my-8 bg-gray-50 rounded-2xl">
            <div className="text-gray-400 text-6xl mb-6">
              <i className="fa fa-search"></i>
            </div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-3">
              No packages found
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
              View All Packages
            </button>
          </div>
        )}

        {/* Footer Note */}
        <div className="text-center mt-12 pt-8 border-t border-gray-200">
          <div className="inline-flex items-center gap-2 text-gray-500">
            <i className="fa fa-shield text-blue-500"></i>
            <p className="text-sm">
              All tests conducted in NABL accredited labs
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Packs;