import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Phone, 
  User, 
  Mail, 
  Calendar, 
  Edit2, 
  Trash2, 
  MoreVertical,
  Search,
  Filter,
  Download,
  X,
  Check,
  AlertCircle
} from 'lucide-react';

function Members() {
  // State for members list
  // const [members, setMembers] = useState([]);
  // Uncomment below to see members with sample data
 
  const [members, setMembers] = useState([
    {
      id: 1,
      name: 'John Doe',
      relation: 'Self',
      phone: '+1 (555) 123-4567',
      email: 'john@example.com',
      gender: 'Male',
      age: 35,
      addedDate: '2024-01-15',
      status: 'Active'
    },
    {
      id: 2,
      name: 'Jane Doe',
      relation: 'Spouse',
      phone: '+1 (555) 987-6543',
      email: 'jane@example.com',
      gender: 'Female',
      age: 32,
      addedDate: '2024-01-14',
      status: 'Active'
    },
    {
      id: 3,
      name: 'Michael Doe',
      relation: 'Son',
      phone: '+1 (555) 456-7890',
      email: 'michael@example.com',
      gender: 'Male',
      age: 10,
      addedDate: '2024-01-13',
      status: 'Active'
    }
  ]);
  

  // State for add member modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRelation, setFilterRelation] = useState('all');
  const [selectedMember, setSelectedMember] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    relation: '',
    phone: '',
    email: '',
    gender: '',
    age: ''
  });

  // Relations options
  const relations = [
    'Self', 'Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Brother', 'Sister', 'Other'
  ];

  // Gender options
  const genders = ['Male', 'Female', 'Other'];

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle add member
  const handleAddMember = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.relation || !formData.phone || !formData.gender) {
      alert('Please fill in all required fields');
      return;
    }

    const newMember = {
      id: members.length + 1,
      ...formData,
      addedDate: new Date().toISOString().split('T')[0],
      status: 'Active'
    };

    setMembers(prev => [...prev, newMember]);
    setFormData({
      name: '',
      relation: '',
      phone: '',
      email: '',
      gender: '',
      age: ''
    });
    setShowAddModal(false);
  };

  // Handle delete member
  const handleDeleteMember = (id) => {
    if (window.confirm('Are you sure you want to delete this member?')) {
      setMembers(prev => prev.filter(member => member.id !== id));
    }
  };

  // Filter members
  const filteredMembers = members.filter(member => {
    const matchesSearch = 
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.phone.includes(searchTerm) ||
      (member.email && member.email.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesRelation = filterRelation === 'all' || member.relation === filterRelation;
    
    return matchesSearch && matchesRelation;
  });

  // Relation badge component
  const RelationBadge = ({ relation }) => {
    const colors = {
      'Self': 'bg-blue-100 text-blue-800',
      'Father': 'bg-purple-100 text-purple-800',
      'Mother': 'bg-pink-100 text-pink-800',
      'Spouse': 'bg-green-100 text-green-800',
      'Son': 'bg-yellow-100 text-yellow-800',
      'Daughter': 'bg-red-100 text-red-800',
      'Brother': 'bg-indigo-100 text-indigo-800',
      'Sister': 'bg-teal-100 text-teal-800',
      'Other': 'bg-gray-100 text-gray-800'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[relation] || colors.Other}`}>
        {relation}
      </span>
    );
  };

  return (
    <div className="p-4 lg:p-6">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-Centre justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Family Members</h1>
            <p className="text-gray-600 mt-2">Manage your family members for quick bookings</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-Centre px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <UserPlus size={20} className="mr-2" />
            Add Member
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-Centre justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Members</p>
              <p className="text-2xl font-bold text-gray-800">{members.length}</p>
            </div>
            <Users size={24} className="text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-Centre justify-between">
            <div>
              <p className="text-sm text-gray-600">Active</p>
              <p className="text-2xl font-bold text-green-600">
                {members.filter(m => m.status === 'Active').length}
              </p>
            </div>
            <Check size={24} className="text-green-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-Centre justify-between">
            <div>
              <p className="text-sm text-gray-600">Primary</p>
              <p className="text-2xl font-bold text-purple-600">
                {members.filter(m => m.relation === 'Self').length}
              </p>
            </div>
            <User size={24} className="text-purple-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-Centre justify-between">
            <div>
              <p className="text-sm text-gray-600">Children</p>
              <p className="text-2xl font-bold text-yellow-600">
                {members.filter(m => m.relation === 'Son' || m.relation === 'Daughter').length}
              </p>
            </div>
            <Users size={24} className="text-yellow-600" />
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
                placeholder="Search by name, phone, or email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Relation Filter */}
          <div className="flex items-Centre space-x-4">
            <div className="flex items-Centre">
              <Filter size={20} className="text-gray-500 mr-2" />
              <select
                value={filterRelation}
                onChange={(e) => setFilterRelation(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Relations</option>
                {relations.map(relation => (
                  <option key={relation} value={relation}>{relation}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {members.length === 0 ? (
        <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-200">
          <div className="text-Centre py-12">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-blue-50 flex items-Centre justify-Centre">
              <Users size={48} className="text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Family Members Added</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              You haven't added any family members yet. Add members for quick and easy bookings.
            </p>
            <button 
              onClick={() => setShowAddModal(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Your First Member
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Members Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMembers.map((member) => (
              <div key={member.id} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                {/* Member Header */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-Centre mb-2">
                        <div className={`w-12 h-12 rounded-full flex items-Centre justify-Centre mr-3 ${
                          member.gender === 'Female' ? 'bg-pink-100' : 
                          member.gender === 'Male' ? 'bg-blue-100' : 'bg-gray-100'
                        }`}>
                          <User size={24} className={
                            member.gender === 'Female' ? 'text-pink-600' : 
                            member.gender === 'Male' ? 'text-blue-600' : 'text-gray-600'
                          } />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-800">{member.name}</h3>
                          <div className="mt-1">
                            <RelationBadge relation={member.relation} />
                          </div>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedMember(selectedMember?.id === member.id ? null : member)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <MoreVertical size={20} />
                    </button>
                  </div>

                  {/* Member Details */}
                  <div className="space-y-3">
                    <div className="flex items-Centre text-gray-600">
                      <Phone size={16} className="mr-3 text-gray-400" />
                      <span>{member.phone}</span>
                    </div>
                    
                    {member.email && (
                      <div className="flex items-Centre text-gray-600">
                        <Mail size={16} className="mr-3 text-gray-400" />
                        <span className="truncate">{member.email}</span>
                      </div>
                    )}

                    <div className="flex items-Centre justify-between">
                      <div className="flex items-Centre text-gray-600">
                        <User size={16} className="mr-3 text-gray-400" />
                        <span>{member.gender}</span>
                      </div>
                      
                      {member.age && (
                        <div className="flex items-Centre text-gray-600">
                          <Calendar size={16} className="mr-2 text-gray-400" />
                          <span>{member.age} years</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="border-t border-gray-100 px-6 py-4 bg-gray-50">
                  <div className="flex items-Centre justify-between">
                    <span className="text-sm text-gray-500">
                      Added: {new Date(member.addedDate).toLocaleDateString()}
                    </span>
                    <div className="flex items-Centre space-x-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteMember(member.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" 
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="mt-6 flex justify-between items-Centre">
            <p className="text-gray-600">
              Showing {filteredMembers.length} of {members.length} members
            </p>
            <button className="flex items-Centre px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              <Download size={18} className="mr-2" />
              Export List
            </button>
          </div>
        </>
      )}

      {/* Add Member Modal */}
      {showAddModal && (
        <>
          <div className="fixed inset-0 backdrop-blur-xl bg-opacity-50 z-40" onClick={() => setShowAddModal(false)} />
          <div className="fixed inset-0 z-50 flex items-Centre justify-Centre p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-Centre justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">Add Family Member</h3>
                  <p className="text-sm text-gray-600 mt-1">Add a new member to your family list</p>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleAddMember} className="p-6">
                <div className="space-y-4">
                  {/* Full Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter full name"
                      required
                    />
                  </div>

                  {/* Select Relation */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Select Relation *
                    </label>
                    <select
                      name="relation"
                      value={formData.relation}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select relation</option>
                      {relations.map(relation => (
                        <option key={relation} value={relation}>{relation}</option>
                      ))}
                    </select>
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mobile Number *
                    </label>
                    <div className="flex">
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter mobile number"
                        required
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter email address"
                    />
                  </div>

                  {/* Select Gender */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Select Gender *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {genders.map(gender => (
                        <label key={gender} className="relative">
                          <input
                            type="radio"
                            name="gender"
                            value={gender}
                            checked={formData.gender === gender}
                            onChange={handleInputChange}
                            className="sr-only peer"
                            required
                          />
                          <div className="p-3 border border-gray-300 rounded-lg text-Centre cursor-pointer peer-checked:border-blue-500 peer-checked:bg-blue-50">
                            {gender}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Age */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Age (Optional)
                    </label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleInputChange}
                      min="0"
                      max="120"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter age"
                    />
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="mt-8 flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add Member
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Members;