import React, { useState, useEffect } from 'react';
import Layout from "../../Layout/Layout";

const Test = () => {
  // Sample test data
  const testData = [
    {
      id: 1,
      name: "Complete Blood Count",
      category: "Blood Test",
      price: 299,
      mrp: 500,
      discount: 40,
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png"
    },
    {
      id: 2,
      name: "Thyroid Profile",
      category: "Hormone Test",
      price: 599,
      mrp: 1000,
      discount: 40,
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/thyroid.png"
    },
    {
      id: 3,
      name: "Liver Function Test",
      category: "Organ Test",
      price: 699,
      mrp: 1200,
      discount: 42,
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Liver.png"
    },
    {
      id: 4,
      name: "Kidney Function Test",
      category: "Organ Test",
      price: 799,
      mrp: 1400,
      discount: 43,
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Kidney.png"
    }
  ];

  const [tests, setTests] = useState(testData);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');

  const categories = [
    { id: 'all', name: 'All Tests', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/All-icon.png' },
    { id: 'bone', name: 'Bone', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/bone.png' },
    { id: 'liver', name: 'Liver', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Liver.png' },
    { id: 'thyroid', name: 'Thyroid', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/thyroid.png' },
    { id: 'heart', name: 'Heart', icon: 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png' }
  ];

  useEffect(() => {
    let filteredTests = [...testData];
    
    // Apply category filter
    if (filter !== 'all') {
      filteredTests = filteredTests.filter(test => 
        test.category.toLowerCase().includes(filter.toLowerCase()) ||
        test.name.toLowerCase().includes(filter.toLowerCase())
      );
    }

    // Apply sorting
    switch(sortBy) {
      case 'asc':
        filteredTests.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'desc':
        filteredTests.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'price-asc':
        filteredTests.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filteredTests.sort((a, b) => b.price - a.price);
        break;
      default:
        // Default sort - by popularity or any other criteria
        break;
    }

    setTests(filteredTests);
  }, [filter, sortBy]);

  const handleAddToCart = (test) => {
    console.log('Added to cart:', test);
    // Implement cart functionality here
  };

  const handleBookNow = (test) => {
    console.log('Book now:', test);
    // Implement booking functionality here
  };

  return (
    <Layout>
      {/* Breadcrumb */}
      <div className="mb-6">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <span>Home</span>
          <span className="fa fa-angle-right"></span>
          <span className="font-medium text-blue-600">Tests</span>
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

      {/* Category Filter Section with Icons */}
      <div className="mb-8">
        <div className="bg-white rounded-lg shadow-md p-4 overflow-x-auto">
          <div className="flex space-x-6 min-w-max pb-4">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setFilter(category.id)}
                className={`flex flex-col items-center space-y-2 px-4 py-3 rounded-lg transition-all duration-300 ${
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
                <span className="text-sm font-medium text-gray-700">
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
              Tests in <span className="text-blue-600">Gurugram</span>
            </h1>
            <p className="text-gray-600 mt-1">
              (Showing <span className="font-medium">1</span>-<span className="font-medium">{tests.length}</span> of <span className="font-medium">{tests.length}</span> results)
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
              <option value="popular">Popular Tests</option>
              <option value="asc">A - Z</option>
              <option value="desc">Z - A</option>
              <option value="price-asc">Price (Low - High)</option>
              <option value="price-desc">Price (High - Low)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tests Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {tests.map((test) => (
          <div key={test.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
            {/* Test Image */}
            <div className="h-48 overflow-hidden">
              <img 
                src={test.icon} 
                alt={test.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Test Details */}
            <div className="p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">
                {test.name}
              </h3>
              
              <div className="flex items-center space-x-2 mb-3">
                <span className="text-sm text-gray-600">{test.category}</span>
              </div>
              
              {/* Price Section */}
              <div className="mb-4">
                <div className="flex items-baseline space-x-2">
                  <del className="text-gray-500 text-sm">₹{test.mrp}</del>
                  <div className="text-blue-600 text-xl font-bold">₹{test.price}</div>
                  <div className="text-green-600 text-sm font-medium bg-green-50 px-2 py-1 rounded">
                    {test.discount}% off
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={() => handleAddToCart(test)}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors duration-300 flex items-center justify-center space-x-1"
                >
                  <span>Add</span>
                  <i className="fa fa-plus-circle"></i>
                </button>
                <button
                  onClick={() => handleBookNow(test)}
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

export default Test;