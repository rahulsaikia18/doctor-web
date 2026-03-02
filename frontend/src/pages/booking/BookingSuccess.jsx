import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../Layout/Layout';

function BookingSuccess() {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto py-16 text-center">
        <div className="mb-8">
          <svg className="w-24 h-24 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Booking Confirmed!</h1>
        <p className="text-lg text-gray-600 mb-8">
          Your health package has been booked successfully. You will receive a confirmation email shortly.
        </p>
        <Link
          to="/dashboard"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Go to Dashboard
        </Link>
      </div>
    </Layout>
  );
}

export default BookingSuccess;