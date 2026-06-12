import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    experience: '',
    vacancies: 1,
    employmentType: '',
    jobDescription: '',
    jobResponsibilities: '',
    isActive: true
  });

  const fetchJobs = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/admin/jobs', {
        withCredentials: true
      });
      if (response.data.success) {
        setJobs(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch jobs');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Process textarea into arrays
      const payload = {
        ...formData,
        jobDescription: formData.jobDescription.split('\n').filter(s => s.trim() !== ''),
        jobResponsibilities: formData.jobResponsibilities.split('\n').filter(s => s.trim() !== '')
      };

      if (editingJob) {
        await axios.put(`http://localhost:5000/api/admin/jobs/${editingJob._id}`, payload, {
          withCredentials: true
        });
        toast.success('Job updated successfully');
      } else {
        await axios.post('http://localhost:5000/api/admin/jobs', payload, {
          withCredentials: true
        });
        toast.success('Job created successfully');
      }
      setIsModalOpen(false);
      setEditingJob(null);
      resetForm();
      fetchJobs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving job');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await axios.delete(`http://localhost:5000/api/admin/jobs/${id}`, {
          withCredentials: true
        });
        toast.success('Job deleted successfully');
        fetchJobs();
      } catch (error) {
        toast.error('Failed to delete job');
      }
    }
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setFormData({
      title: job.title,
      location: job.location,
      experience: job.experience,
      vacancies: job.vacancies,
      employmentType: job.employmentType,
      jobDescription: job.jobDescription.join('\n'),
      jobResponsibilities: job.jobResponsibilities.join('\n'),
      isActive: job.isActive
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      location: '',
      experience: '',
      vacancies: 1,
      employmentType: '',
      jobDescription: '',
      jobResponsibilities: '',
      isActive: true
    });
  };

  const openModal = () => {
    resetForm();
    setEditingJob(null);
    setIsModalOpen(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Jobs</h1>
        <button
          onClick={openModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Job
        </button>
      </div>

      {loading ? (
        <p>Loading jobs...</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Experience</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vacancies</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {jobs.map((job) => (
                <tr key={job._id}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{job.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-500">{job.location}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-500">{job.experience}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-500">{job.vacancies}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${job.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {job.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onClick={() => handleEdit(job)} className="text-blue-600 hover:text-blue-900 mr-4">
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button onClick={() => handleDelete(job._id)} className="text-red-600 hover:text-red-900">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">No jobs found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h2 className="text-xl font-bold">{editingJob ? 'Edit Job' : 'Add New Job'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
                  <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                  <input type="text" name="location" required value={formData.location} onChange={handleChange} className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Experience *</label>
                  <input type="text" name="experience" required value={formData.experience} onChange={handleChange} placeholder="e.g., 3 - 5 Years" className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employment Type *</label>
                  <input type="text" name="employmentType" required value={formData.employmentType} onChange={handleChange} placeholder="e.g., Full Time, Permanent" className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Vacancies *</label>
                  <input type="number" name="vacancies" required min="1" value={formData.vacancies} onChange={handleChange} className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div className="flex items-center mt-6">
                  <input type="checkbox" name="isActive" id="isActive" checked={formData.isActive} onChange={handleChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                  <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">Active (Visible on Careers Page)</label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Description (One bullet per line) *</label>
                <textarea name="jobDescription" required rows="4" value={formData.jobDescription} onChange={handleChange} className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" placeholder="MBA or equivalent degree...&#10;3-6 years of experience..."></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Responsibilities (One bullet per line) *</label>
                <textarea name="jobResponsibilities" required rows="4" value={formData.jobResponsibilities} onChange={handleChange} className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Provide accurate information...&#10;Coordinate with internal teams..."></textarea>
              </div>

              <div className="pt-4 flex justify-end">
                <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded mr-3 hover:bg-gray-300">Cancel</button>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Save Job</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageJobs;
