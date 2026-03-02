import React from 'react';

function PackageDetails({ packageData, onNext }) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">Package Details</h2>
      
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {packageData.name}
        </h3>
        
        <p className="text-gray-600 mb-4">{packageData.description}</p>
        
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-700">{packageData.profiles || 0}</div>
            <div className="text-xs text-gray-600">Profiles</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-700">{packageData.testCount || 0}</div>
            <div className="text-xs text-gray-600">Tests</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-700">{packageData.parameterCount || 0}</div>
            <div className="text-xs text-gray-600">Parameters</div>
          </div>
        </div>
        
        <div className="flex items-baseline gap-2 mb-6">
          <del className="text-gray-400 text-sm">
            ₹{packageData.originalPrice?.toLocaleString()}
          </del>
          <div className="text-3xl font-bold text-blue-600">
            ₹{(packageData.discountedPrice || packageData.price).toLocaleString()}
          </div>
          {packageData.discountPercentage > 0 && (
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
              {packageData.discountPercentage}% OFF
            </span>
          )}
        </div>
        
        <div className="space-y-2 text-sm text-gray-600">
          <p><span className="font-medium">Sample Type:</span> {packageData.sampleType || 'Blood'}</p>
          <p><span className="font-medium">Report Time:</span> {packageData.reportTime || '24 hours'}</p>
          <p><span className="font-medium">Preparation Time:</span> {packageData.preparationTime || '8-10 hours fasting'}</p>
        </div>
      </div>
      
      <button
        onClick={onNext}
        className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
      >
        Next: Select Member & Address
      </button>
    </div>
  );
}

export default PackageDetails;