import React, { useState, useEffect } from "react";
import axios from "axios";
import { MapPin, Briefcase, Calendar, Users, Clock } from "lucide-react";
import JobApplicationOffcanvas from "../../components/JobApplicationOffcanvas";
import { AppUrl } from "../../lib/AppUrl";
import Layout from "../../Layout/Layout";

const Careers = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isOffcanvasOpen, setIsOffcanvasOpen] = useState(false);
  const [expandedJobs, setExpandedJobs] = useState({});

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await axios.get(`${AppUrl}/api/public/jobs`);
        if (response.data.success) {
          setJobs(response.data.data);
          // Initialize all jobs as expanded initially
          const initialExpanded = {};
          response.data.data.forEach(job => {
            initialExpanded[job._id] = true;
          });
          setExpandedJobs(initialExpanded);
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const handleApplyClick = (job) => {
    setSelectedJob(job);
    setIsOffcanvasOpen(true);
  };

  const toggleExpand = (jobId) => {
    setExpandedJobs((prev) => ({
      ...prev,
      [jobId]: !prev[jobId],
    }));
  };

  const formatDate = (dateString) => {
    const options = { day: "numeric", month: "short", year: "numeric" };
    const date = new Date(dateString);
    const formatted = date.toLocaleDateString("en-US", options);
    // Add ordinal suffix logic if needed, simple version below:
    const day = date.getDate();
    const nth = (d) => {
      if (d > 3 && d < 21) return "th";
      switch (d % 10) {
        case 1:  return "st";
        case 2:  return "nd";
        case 3:  return "rd";
        default: return "th";
      }
    };
    return `${day}${nth(day)} ${formatted.split(" ")[0]} ${formatted.split(" ")[2]}`;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-red-600 mb-8">Current Job Openings</h1>

        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : jobs.length === 0 ? (
          <p className="text-gray-600">No job openings at the moment. Please check back later.</p>
        ) : (
          <div className="space-y-6">
            {jobs.map((job) => (
              <div key={job._id} className="bg-white rounded-lg shadow border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-[#0A2540] mb-3">{job.title}</h2>
                    <div className="flex flex-col space-y-2 text-gray-600 mb-4">
                      <div className="flex items-center">
                        <MapPin className="w-5 h-5 text-red-500 mr-2" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center">
                        <Briefcase className="w-5 h-5 text-red-500 mr-2" />
                        <span>{job.experience}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleApplyClick(job)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded transition duration-200"
                  >
                    Apply For This Job
                  </button>
                </div>

                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="border border-gray-300 rounded px-4 py-2 text-sm text-gray-700">
                    Posted on: {formatDate(job.postedOn)}
                  </div>
                  <div className="border border-gray-300 rounded px-4 py-2 text-sm text-gray-700">
                    Vacancies: {job.vacancies}
                  </div>
                  <div className="border border-gray-300 rounded px-4 py-2 text-sm text-gray-700">
                    Employment Type: {job.employmentType}
                  </div>
                </div>

                {expandedJobs[job._id] && (
                  <div className="mt-6 border-t pt-6">
                    <div className="mb-6">
                      <h3 className="text-xl font-bold text-[#0A2540] mb-4 border-b-2 border-[#0A2540] inline-block pb-1">
                        Job Description:
                      </h3>
                      <ul className="text-gray-600 space-y-1">
                        {job.jobDescription.map((desc, idx) => (
                          <li key={idx}>{desc}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-[#0A2540] mb-4 border-b-2 border-[#0A2540] inline-block pb-1">
                        Job Responsibilities:
                      </h3>
                      <ul className="text-gray-600 space-y-1">
                        {job.jobResponsibilities.map((resp, idx) => (
                          <li key={idx}>{resp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div className="mt-4 pt-4 flex justify-start">
                  <button
                    onClick={() => toggleExpand(job._id)}
                    className="bg-teal-400 hover:bg-teal-500 text-white px-4 py-1.5 rounded-full text-sm font-medium transition"
                  >
                    {expandedJobs[job._id] ? "View Less" : "View More"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <JobApplicationOffcanvas
        isOpen={isOffcanvasOpen}
        onClose={() => setIsOffcanvasOpen(false)}
        job={selectedJob}
      />
    </div>
    </Layout>
  );
};

export default Careers;
