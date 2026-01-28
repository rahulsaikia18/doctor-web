// Packs.jsx
import React, { useState, useEffect } from 'react';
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
      discount: 74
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
      discount: 74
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
      discount: 58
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
      discount: 67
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
      discount: 77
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
      discount: 57
    }
  ];

  const [packs, setPacks] = useState(packagesData);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [compareList, setCompareList] = useState([]);

  const categories = [
    { id: 'all', name: 'Clear Filter', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/All-icon.png' },
    { id: 'bone', name: 'Bone', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/bone.png' },
    { id: 'liver', name: 'Liver', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Liver.png' },
    { id: 'kidney', name: 'Kidney', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Kidney.png' },
    { id: 'thyroid', name: 'Thyroid', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/thyroid.png' },
    { id: 'heart', name: 'Heart', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png' }
  ];

  useEffect(() => {
    let filteredPacks = [...packagesData];
    
    // Apply filtering logic based on category
    if (filter !== 'all') {
      filteredPacks = filteredPacks.filter(pack => 
        pack.name.toLowerCase().includes(filter.toLowerCase())
      );
    }

    // Apply sorting
    switch(sortBy) {
      case 'asc':
        filteredPacks.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'desc':
        filteredPacks.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'price-asc':
        filteredPacks.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filteredPacks.sort((a, b) => b.price - a.price);
        break;
      default:
        // Default sort
        break;
    }

    setPacks(filteredPacks);
  }, [filter, sortBy]);

  const handleAddToCompare = (packId) => {
    setCompareList(prev => {
      if (prev.includes(packId)) {
        return prev.filter(id => id !== packId);
      } else {
        return [...prev, packId];
      }
    });
  };

  const handleAddToCart = (pack) => {
    console.log('Added to cart:', pack);
    // Implement cart functionality
  };

  const handleBookNow = (pack) => {
    console.log('Book now:', pack);
    // Implement booking functionality
  };

  return (
    <Layout>
      {/* Breadcrumb */}
      <div className="mb-6">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <span>Home</span>
          <span className="fa fa-angle-right"></span>
          <a href="#" className="text-blue-600 hover:underline">Tests and Packages</a>
          <span className="fa fa-angle-right"></span>
          <span className="font-medium text-blue-600">Packages</span>
        </div>
      </div>

      {/* Toggle between Tests and Packages */}
      <div className="mb-6 flex justify-end">
        <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1">
          <button
            className="px-4 py-2 text-sm font-medium text-blue-600 rounded-md bg-blue-50"
          >
            PACKAGES
          </button>
          <button
            className="px-4 py-2 text-sm font-medium text-gray-600 rounded-md hover:text-gray-900"
            onClick={() => window.location.href = '/tests'}
          >
            TESTS
          </button>
        </div>
      </div>

      {/* Search Section */}
      <div className="mb-8">
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search City"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Search for a test, health package or Labs"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <i className="fa fa-search absolute right-3 top-3 text-gray-400"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter with Icons */}
      <div className="mb-8">
        <div className="bg-white rounded-lg shadow-md p-4 overflow-x-auto">
          <div className="flex space-x-6 min-w-max pb-4">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setFilter(category.id)}
                className={`flex flex-col items-center space-y-2 px-4 py-3 rounded-lg transition-all duration-300 flex-shrink-0 ${
                  filter === category.id 
                  ? 'bg-blue-50 border-2 border-blue-500' 
                  : 'border border-gray-200 hover:border-blue-300'
                }`}
              >
                <img 
                  src={category.icon} 
                  alt={category.name}
                  className="w-16 h-16 object-contain"
                />
                <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
                  {category.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Header with Results Count and Sort */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Test Packages in <span className="text-blue-600">Gurugram</span>
            </h1>
            <p className="text-gray-600 mt-1">
              (Showing <span className="font-medium">1</span>-<span className="font-medium">{packs.length}</span> of <span className="font-medium">{packs.length}</span> results)
            </p>
          </div>
          
          <div className="mt-4 md:mt-0">
            <label htmlFor="sort" className="mr-2 text-gray-700">Sort by</label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="popular">Popular Tests & Packages</option>
              <option value="asc">A - Z</option>
              <option value="desc">Z - A</option>
              <option value="price-asc">Price (Low - High)</option>
              <option value="price-desc">Price (High - Low)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Compare Indicator */}
      {compareList.length > 0 && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800">
            {compareList.length} package(s) selected for comparison
          </p>
        </div>
      )}

      {/* Packages Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {packs.map((pack) => (
          <div key={pack.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
            {/* Package Image */}
            <div className="h-48 overflow-hidden">
              <img 
                src={pack.image} 
                alt={pack.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Package Details */}
            <div className="p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">
                {pack.name}
              </h3>
              
              <div className="mb-3">
                <p className="text-sm text-gray-600">
                  {pack.profiles} Profiles, {pack.tests} Tests and {pack.parameters} Parameters
                </p>
              </div>
              
              {/* Compare Checkbox */}
              <div className="mb-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={compareList.includes(pack.id)}
                    onChange={() => handleAddToCompare(pack.id)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Compare</span>
                </label>
              </div>
              
              {/* Price Section */}
              <div className="mb-4">
                <div className="flex items-baseline space-x-2">
                  <del className="text-gray-500 text-sm">₹{pack.mrp}</del>
                  <div className="text-blue-600 text-xl font-bold">₹{pack.price}</div>
                  <div className="text-green-600 text-sm font-medium bg-green-50 px-2 py-1 rounded">
                    {pack.discount}% off
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={() => handleAddToCart(pack)}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors duration-300 flex items-center justify-center space-x-1"
                >
                  <span>Add</span>
                  <i className="fa fa-plus-circle"></i>
                </button>
                <button
                  onClick={() => handleBookNow(pack)}
                  className="flex-1 bg-yellow-500 text-gray-800 py-2 rounded-lg hover:bg-yellow-600 transition-colors duration-300 font-medium"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Show More Button */}
      <div className="text-center mt-8">
        <button className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300 font-medium">
          Show More
        </button>
      </div>
    </Layout>
  );
};

export default Packs;