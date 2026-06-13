import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import userApi from '../../services/userApi';
import { AppUrl } from '../../lib/AppUrl';
import { 
  Download, 
  FileText, 
  Eye, 
  Calendar, 
  User, 
  Search,
  Filter,
  MoreVertical,
  Printer,
  Share2,
  AlertCircle,
  CheckCircle,
  Clock,
  // FileImage,
  // FilePdf,
  // FileMedical,
  X,
  ChevronDown
} from 'lucide-react';

function DownloadReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await userApi.getReports();
      if (response.success && response.reports) {
        // Map backend report data to frontend format
        const mappedReports = response.reports.map(report => {
          const extension = report.fileUrl?.split('.').pop().toLowerCase() || 'pdf';
          let category = 'General';
          if (['jpg', 'jpeg', 'png', 'gif'].includes(extension)) category = 'Imaging';
          else if (extension === 'pdf') category = 'Blood Tests';
          
          return {
            id: report._id || Math.random().toString(),
            _id: report._id,
            orderId: report.orderId,
            title: report.title || 'Medical Report',
            description: report.description || 'Report details',
            doctor: 'Doctor', // Not directly available on report
            date: report.uploadedAt,
            fileType: extension,
            fileSize: 'N/A',
            status: 'Completed',
            category: category,
            downloadCount: 0, // Mocked for now
            thumbnail: ['jpg', 'jpeg', 'png', 'gif'].includes(extension) ? '🖼️' : '📄',
            fileUrl: report.fileUrl
          };
        });
        setReports(mappedReports);
      } else {
        toast.error('Failed to load reports');
      }
    } catch (error) {
      toast.error('Error fetching reports');
    } finally {
      setLoading(false);
    }
  };

  // Categories
  const categories = [
    'All Categories',
    'Blood Tests',
    'Imaging',
    'General',
    'Viral Tests',
    'Cardiology',
    'Neurology'
  ];

  // Status options
  const statuses = ['all', 'Completed', 'Pending', 'In Progress'];

  // File type icon
  const getFileTypeIcon = (type) => {
    switch(type) {
      // case 'pdf': return <FilePdf className="text-red-600" size={20} />;
      // case 'image': return <FileImage className="text-blue-600" size={20} />;
      default: return <FileText className="text-gray-600" size={20} />;
    }
  };

  // Status badge
  const StatusBadge = ({ status }) => {
    const config = {
      'Completed': { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      'Pending': { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      'In Progress': { color: 'bg-blue-100 text-blue-800', icon: Clock }
    };
    
    const statusConfig = config[status] || { color: 'bg-gray-100 text-gray-800', icon: AlertCircle };
    const Icon = statusConfig.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
        <Icon size={14} className="mr-1" />
        {status}
      </span>
    );
  };

  // Handle download
  const handleDownload = async (report) => {
    try {
      if (report.orderId && report._id) {
        const response = await userApi.downloadReport(report.orderId, report._id);
        const url = window.URL.createObjectURL(new Blob([response]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', report.title || 'report.pdf');
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } else if (report.fileUrl) {
        window.open(`${AppUrl}${report.fileUrl}`, '_blank');
      }
      toast.success('Download started');
      
      setReports(prev => prev.map(r => 
        r.id === report.id ? { ...r, downloadCount: r.downloadCount + 1 } : r
      ));
    } catch (error) {
      toast.error('Failed to download report');
    }
  };

  // Handle preview
  const handlePreview = (report) => {
    setSelectedReport(report);
    setShowPreviewModal(true);
  };

  // Handle share
  const handleShare = (report) => {
    // In real implementation, this would use Web Share API or other sharing methods
    if (navigator.share) {
      navigator.share({
        title: report.title,
        text: report.description,
        url: `#report-${report.id}`
      });
    } else {
      alert('Share functionality would open here');
    }
  };

  // Filter reports
  const filteredReports = reports.filter(report => {
    const matchesSearch = 
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.doctor.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || filterCategory === 'All Categories' || report.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || report.status === filterStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="p-4 lg:p-6">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Download Reports</h1>
            <p className="text-gray-600 mt-2">Access and download your medical reports</p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              <Printer size={20} className="mr-2" />
              Print All
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Download size={20} className="mr-2" />
              Download All
            </button>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Reports</p>
              <p className="text-2xl font-bold text-gray-800">{reports.length}</p>
            </div>
            {/* <FileMedical size={24} className="text-blue-600" /> */}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Ready to Download</p>
              <p className="text-2xl font-bold text-green-600">
                {reports.filter(r => r.status === 'Completed').length}
              </p>
            </div>
            <CheckCircle size={24} className="text-green-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Downloads</p>
              <p className="text-2xl font-bold text-purple-600">
                {reports.reduce((sum, report) => sum + report.downloadCount, 0)}
              </p>
            </div>
            <Download size={24} className="text-purple-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Reports</p>
              <p className="text-2xl font-bold text-yellow-600">
                {reports.filter(r => r.status === 'Pending').length}
              </p>
            </div>
            <Clock size={24} className="text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 bg-white rounded-xl p-4 shadow border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Bar */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search reports by title, description, or doctor name"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <Filter size={20} className="text-gray-500 mr-2" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {statuses.map(status => (
                  <option key={status} value={status}>
                    {status === 'all' ? 'All Status' : status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReports.map((report) => (
          <div key={report.id} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow">
            {/* Report Header */}
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-3">
                  <div className="text-2xl">
                    {report.thumbnail}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-1">{report.title}</h3>
                    <div className="mt-1">
                      <StatusBadge status={report.status} />
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedReport(selectedReport?.id === report.id ? null : report)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <MoreVertical size={20} />
                </button>
              </div>

              {/* Report Description */}
              <p className="text-gray-600 mb-4 line-clamp-2">{report.description}</p>

              {/* Doctor Info */}
              <div className="flex items-center text-gray-700 mb-4">
                <User size={16} className="mr-2 text-gray-400" />
                <span className="text-sm font-medium">By: {report.doctor}</span>
              </div>

              {/* File Info */}
              <div className="flex items-center justify-between text-sm text-gray-500 mb-6">
                <div className="flex items-center">
                  {getFileTypeIcon(report.fileType)}
                  <span className="ml-2">{report.fileSize}</span>
                </div>
                <div className="flex items-center">
                  <Calendar size={14} className="mr-1" />
                  {new Date(report.date).toLocaleDateString()}
                </div>
              </div>

              {/* Download Count */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Downloaded</span>
                  <span className="font-medium text-gray-800">{report.downloadCount} times</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${Math.min(report.downloadCount * 25, 100)}%` }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handlePreview(report)}
                  className="flex flex-col items-center justify-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  title="Preview"
                >
                  <Eye size={18} className="text-blue-600 mb-1" />
                  <span className="text-xs text-gray-600">Preview</span>
                </button>
                <button
                  onClick={() => handleDownload(report)}
                  className="flex flex-col items-center justify-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  title="Download"
                >
                  <Download size={18} className="text-green-600 mb-1" />
                  <span className="text-xs text-gray-600">Download</span>
                </button>
                <button
                  onClick={() => handleShare(report)}
                  className="flex flex-col items-center justify-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  title="Share"
                >
                  <Share2 size={18} className="text-purple-600 mb-1" />
                  <span className="text-xs text-gray-600">Share</span>
                </button>
              </div>
            </div>

            {/* Category Footer */}
            <div className="border-t border-gray-100 px-6 py-3 bg-gray-50">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{report.category}</span>
                <span className="text-xs text-gray-500">Report ID: {report.id}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredReports.length === 0 && (
        <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-200 mt-6">
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-blue-50 flex items-center justify-center">
              {/* <FileMedical size={48} className="text-blue-400" /> */}
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Reports Found</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {searchTerm || filterCategory !== 'all' || filterStatus !== 'all' 
                ? 'Try adjusting your search or filters' 
                : 'You don\'t have any reports yet. Reports will appear here when ready.'}
            </p>
            {(searchTerm || filterCategory !== 'all' || filterStatus !== 'all') && (
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setFilterCategory('all');
                  setFilterStatus('all');
                }}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="mt-6 flex justify-between items-center">
        <p className="text-gray-600">
          Showing {filteredReports.length} of {reports.length} reports
        </p>
        <div className="text-sm text-gray-500">
          Reports are typically available within 24-48 hours after test completion
        </div>
      </div>

      {/* Preview Modal */}
      {showPreviewModal && selectedReport && (
        <>
          <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setShowPreviewModal(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">
                    {selectedReport.thumbnail}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{selectedReport.title}</h3>
                    <p className="text-sm text-gray-600">Preview Mode</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => handleDownload(selectedReport)}
                    className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Download size={16} className="mr-2" />
                    Download
                  </button>
                  <button 
                    onClick={() => setShowPreviewModal(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                {/* Report Details */}
                <div className="mb-6">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Doctor</p>
                      <p className="font-medium">{selectedReport.doctor}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Date</p>
                      <p className="font-medium">
                        {new Date(selectedReport.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg mb-4">
                    <p className="text-sm text-gray-600 mb-2">Description</p>
                    <p className="text-gray-800">{selectedReport.description}</p>
                  </div>
                </div>

                {/* Preview Area */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
                  <div className="text-center">
                    {selectedReport.fileType === 'pdf' ? (
                      <>
                        {/* <FilePdf size={64} className="mx-auto text-red-400 mb-4" /> */}
                        <h4 className="text-lg font-medium text-gray-800 mb-2">PDF Report Preview</h4>
                        <p className="text-gray-600 mb-4">
                          This is a preview of the PDF report. Click Download to get the complete file.
                        </p>
                      </>
                    ) : (
                      <>
                        {/* <FileImage size={64} className="mx-auto text-blue-400 mb-4" /> */}
                        <h4 className="text-lg font-medium text-gray-800 mb-2">Image Report Preview</h4>
                        <p className="text-gray-600 mb-4">
                          This is a preview of the image report. Click Download to get the high-resolution file.
                        </p>
                      </>
                    )}
                    
                    <div className="bg-gray-100 rounded-lg p-4 max-w-md mx-auto">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">File Size:</span>
                        <span className="font-medium">{selectedReport.fileSize}</span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Format:</span>
                        <span className="font-medium uppercase">{selectedReport.fileType}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Downloads:</span>
                        <span className="font-medium">{selectedReport.downloadCount} times</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start">
                    <AlertCircle size={20} className="text-yellow-600 mr-3 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-yellow-800 font-medium mb-1">Medical Information Disclaimer</p>
                      <p className="text-xs text-yellow-700">
                        This report is for informational purposes only. Please consult with your healthcare provider for proper interpretation and treatment.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <Printer size={20} />
                  </button>
                  <button 
                    onClick={() => handleShare(selectedReport)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Share2 size={20} />
                  </button>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setShowPreviewModal(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Close Preview
                  </button>
                  <button
                    onClick={() => handleDownload(selectedReport)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Download size={16} className="mr-2 inline" />
                    Download Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default DownloadReports;