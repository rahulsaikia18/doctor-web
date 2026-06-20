import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Info, Activity } from 'lucide-react';
import Layout from '../Layout/Layout';

export default function SeoTestInfo() {
  const { testName } = useParams();
  const navigate = useNavigate();

  // Decode the test name from the URL
  const decodedName = decodeURIComponent(testName || 'Health Test');

  // Generate some generic "About" content based on the test name for SEO
  const generateAboutContent = (name) => {
    return (
      <div className="space-y-6 text-gray-600 leading-relaxed">
        <p>
          The <strong>{name}</strong> is an important diagnostic tool used to help evaluate your overall health and detect potential medical conditions early. Routine testing and screening are a crucial part of preventative healthcare.
        </p>
        <h3 className="text-xl font-semibold text-gray-900 mt-8 mb-4">Why is this test important?</h3>
        <p>
          Getting a {name} done helps your healthcare provider accurately diagnose issues, monitor existing conditions, or check that your current treatments are working. We ensure the highest standard of accuracy and safety in our sample collection and testing processes.
        </p>
        <h3 className="text-xl font-semibold text-gray-900 mt-8 mb-4">How to prepare</h3>
        <p>
          Preparation for the {name} may vary depending on your specific health profile. Some tests require fasting for a certain number of hours, while others can be taken at any time of the day. Please consult with our specialists or your doctor for precise preparation instructions.
        </p>
      </div>
    );
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Button */}
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors mb-8"
          >
            <ChevronLeft className="h-4 w-4" /> Back
          </button>

          {/* Main Content Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Header Area */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-12 text-white">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <span className="text-blue-100 font-semibold tracking-wider uppercase text-sm">Test Information</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">
                {decodedName}
              </h1>
            </div>

            {/* Body Area */}
            <div className="p-8 md:p-10">
              <div className="flex items-center gap-3 mb-6">
                <Info className="h-6 w-6 text-blue-500" />
                <h2 className="text-2xl font-bold text-gray-900">About this test</h2>
              </div>
              
              {generateAboutContent(decodedName)}

              <div className="mt-12 p-6 bg-blue-50 rounded-xl border border-blue-100">
                <h4 className="font-bold text-blue-900 mb-2">Looking to book this test?</h4>
                <p className="text-blue-800 text-sm mb-4">
                  We offer home collection and fast, accurate reporting for a wide range of diagnostic tests.
                </p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => navigate('/tests')}
                    className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    View All Tests
                  </button>
                  <button 
                    onClick={() => navigate('/packages')}
                    className="px-6 py-2.5 bg-white text-blue-600 border border-blue-200 font-semibold rounded-lg hover:bg-blue-50 transition-colors text-sm"
                  >
                    View Packages
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
