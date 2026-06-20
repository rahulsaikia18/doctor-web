import React from "react";
import Layout from "../../Layout/Layout";

export default function Privacy() {
  return (
    <Layout>
      <div className="bg-slate-50 min-h-screen py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-gray-100">
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#00008B] mb-8 text-center">Privacy Policy</h1>
          
          <div className="prose prose-blue max-w-none text-gray-600">
            <p className="mb-6 text-lg">
              <strong>Dupleix Diagnostic Centre</strong> ("we", "our", or "us") is committed to protecting the privacy of our users, including patients, healthcare professionals, and field staff. This Privacy Policy describes how we collect, use, and protect your personal information when you use our website, mobile applications, and services.
            </p>
            <p className="mb-6">
              By accessing or using our services, you agree to the terms of this Privacy Policy. If you do not agree, please do not use our services.
            </p>

            <h3 className="text-xl font-bold text-gray-900 mt-8 mb-3">1. Information We Collect</h3>
            <ul className="list-disc pl-6 mb-6 space-y-2">
              <li><strong>Personal Information:</strong> Name, contact number, gender, age, medical history, and other health-related data.</li>
              <li><strong>Device and Usage Data:</strong> IP address, browser type, device type, app usage, cookies, and operating system.</li>
              <li><strong>Location Data:</strong> We collect both coarse (e.g., city-level) and fine (e.g., GPS-based) location data.</li>
            </ul>

            <h3 className="text-xl font-bold text-gray-900 mt-6 mb-3">2. Use of Location Data</h3>
            <ul className="list-disc pl-6 mb-6 space-y-2">
              <li>Live tracking of our field staff (e.g., phlebotomists) during home sample collection to optimize routing and ensure timely service.</li>
              <li>Geofencing to confirm arrival at and departure from designated service locations.</li>
              <li>Auto Check-In/Check-Out functionality at patient homes or collection points.</li>
              <li>Image Geotagging to verify that photographs taken during sample collection are tagged with correct location data.</li>
              <li>Diagnostic and Troubleshooting support to resolve issues that may arise during field operations.</li>
            </ul>

            <h3 className="text-xl font-bold text-gray-900 mt-6 mb-3">3. Background Location Access</h3>
            <p className="mb-2">Our mobile application may collect location data even when the app is closed or not in use, if background location permission has been granted by the user. This is essential to:</p>
            <ul className="list-disc pl-6 mb-6 space-y-2">
              <li>Enable live tracking during scheduled field visits.</li>
              <li>Ensure compliance and transparency in service delivery.</li>
              <li>Support patient safety and accountability of service staff.</li>
            </ul>
            <p className="mb-6">This data is used only for internal operational purposes and is never shared with third parties.</p>

            <h3 className="text-xl font-bold text-gray-900 mt-6 mb-3">4. Data Protection and Security</h3>
            <p className="mb-4">We use appropriate technical and organizational measures to protect your personal and location data from unauthorized access, loss, or misuse. Data is stored securely, and access is limited to authorized personnel only.</p>
            <p className="mb-6">We do not sell, rent, or disclose your personal information to third parties without your explicit consent, except where required by law.</p>

            <h3 className="text-xl font-bold text-gray-900 mt-6 mb-3">5. Cookies and Analytics</h3>
            <p className="mb-4">We may use cookies and similar technologies to improve your experience on our website and to analyze usage patterns. Cookies do not store personal or financial information.</p>
            <p className="mb-6">You can choose to disable cookies through your browser settings.</p>

            <h3 className="text-xl font-bold text-gray-900 mt-6 mb-3">6. Your Consent</h3>
            <p className="mb-4">By using our services and granting permissions within the mobile app, you consent to the collection and use of your location and personal information as described in this Privacy Policy.</p>
            <p className="mb-6">You may revoke location permissions at any time through your device settings. However, this may limit certain functionalities of the app.</p>

            <h3 className="text-xl font-bold text-gray-900 mt-6 mb-3">7. Updates to This Policy</h3>
            <p className="mb-6">We may revise this Privacy Policy from time to time. Any changes will be posted on our website with an updated "Effective Date." Continued use of our services after such updates constitutes your acceptance of the revised policy.</p>

            <h3 className="text-xl font-bold text-gray-900 mt-6 mb-3">8. Contact Us</h3>
            <p className="mb-2">For any questions or concerns related to this Privacy Policy or your data, please contact us at:</p>
            <p className="mb-2"><strong>Email:</strong> dupleixdiagnostics@gmail.com</p>
            <p className="mb-6"><strong>Response Time:</strong> Within 48 hours</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
