import React, { useState } from 'react';
import { 
  MapPin, 
  Plus, 
  Home, 
  Briefcase, 
  Map, 
  Edit2, 
  Trash2, 
  CheckCircle,
  Search,
  Filter,
  Navigation,
  X,
  MoreVertical,
  Pin
} from 'lucide-react';

function Address() {
  // State for addresses list
  const [addresses, setAddresses] = useState([]);
  // Uncomment below to see addresses with sample data
  /*
  const [addresses, setAddresses] = useState([
    {
      id: 1,
      line1: '123 Main Street',
      line2: 'Apartment 4B',
      city: 'New York',
      state: 'NY',
      locality: 'Manhattan',
      pincode: '10001',
      type: 'Home',
      isDefault: true,
      label: 'Home Address'
    },
    {
      id: 2,
      line1: '456 Business Avenue',
      line2: 'Suite 500',
      city: 'New York',
      state: 'NY',
      locality: 'Financial District',
      pincode: '10005',
      type: 'Work',
      isDefault: false,
      label: 'Office'
    },
    {
      id: 3,
      line1: '789 Park Road',
      line2: '',
      city: 'Brooklyn',
      state: 'NY',
      locality: 'Williamsburg',
      pincode: '11249',
      type: 'Other',
      isDefault: false,
      label: 'Weekend Home'
    }
  ]);
  */

  // State for add address modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedAddress, setSelectedAddress] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    line1: '',
    line2: '',
    city: '',
    state: '',
    locality: '',
    pincode: '',
    type: 'Home',
    label: '',
    isDefault: false
  });

  // Address types
  const addressTypes = [
    { value: 'Home', label: 'Home', icon: Home, color: 'bg-blue-100 text-blue-800' },
    { value: 'Work', label: 'Work', icon: Briefcase, color: 'bg-purple-100 text-purple-800' },
    { value: 'Other', label: 'Other', icon: Map, color: 'bg-green-100 text-green-800' }
  ];

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle add address
  const handleAddAddress = (e) => {
    e.preventDefault();
    
    if (!formData.line1 || !formData.city || !formData.state || !formData.pincode) {
      alert('Please fill in all required fields');
      return;
    }

    const newAddress = {
      id: addresses.length + 1,
      ...formData,
      label: formData.label || `${formData.type} Address`
    };

    // If this is set as default, update other addresses
    if (formData.isDefault) {
      setAddresses(prev => prev.map(addr => ({ ...addr, isDefault: false })));
    }

    setAddresses(prev => [...prev, newAddress]);
    setFormData({
      line1: '',
      line2: '',
      city: '',
      state: '',
      locality: '',
      pincode: '',
      type: 'Home',
      label: '',
      isDefault: false
    });
    setShowAddModal(false);
  };

  // Handle delete address
  const handleDeleteAddress = (id) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      const addressToDelete = addresses.find(addr => addr.id === id);
      
      // If deleting default address, set another as default
      if (addressToDelete.isDefault && addresses.length > 1) {
        const otherAddress = addresses.find(addr => addr.id !== id);
        if (otherAddress) {
          setAddresses(prev => prev
            .filter(addr => addr.id !== id)
            .map((addr, index) => 
              index === 0 ? { ...addr, isDefault: true } : addr
            )
          );
          return;
        }
      }
      
      setAddresses(prev => prev.filter(address => address.id !== id));
    }
  };

  // Handle set as default
  const handleSetDefault = (id) => {
    setAddresses(prev => prev.map(address => ({
      ...address,
      isDefault: address.id === id
    })));
  };

  // Filter addresses
  const filteredAddresses = addresses.filter(address => {
    const matchesSearch = 
      address.line1.toLowerCase().includes(searchTerm.toLowerCase()) ||
      address.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      address.locality.toLowerCase().includes(searchTerm.toLowerCase()) ||
      address.pincode.includes(searchTerm);
    
    const matchesType = filterType === 'all' || address.type === filterType;
    
    return matchesSearch && matchesType;
  });

  // Address type badge component
  const AddressTypeBadge = ({ type }) => {
    const typeConfig = addressTypes.find(t => t.value === type) || addressTypes[2];
    const Icon = typeConfig.icon;
    
    return (
      <span className={`inline-flex items-Centre px-3 py-1 rounded-full text-sm font-medium ${typeConfig.color}`}>
        <Icon size={14} className="mr-1" />
        {typeConfig.label}
      </span>
    );
  };

  return (
    <div className="p-4 lg:p-6">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-Centre justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Addresses</h1>
            <p className="text-gray-600 mt-2">Manage your delivery addresses</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-Centre px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Add New Address
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-Centre justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Addresses</p>
              <p className="text-2xl font-bold text-gray-800">{addresses.length}</p>
            </div>
            <MapPin size={24} className="text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-Centre justify-between">
            <div>
              <p className="text-sm text-gray-600">Home Addresses</p>
              <p className="text-2xl font-bold text-blue-600">
                {addresses.filter(a => a.type === 'Home').length}
              </p>
            </div>
            <Home size={24} className="text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-Centre justify-between">
            <div>
              <p className="text-sm text-gray-600">Work Addresses</p>
              <p className="text-2xl font-bold text-purple-600">
                {addresses.filter(a => a.type === 'Work').length}
              </p>
            </div>
            <Briefcase size={24} className="text-purple-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
          <div className="flex items-Centre justify-between">
            <div>
              <p className="text-sm text-gray-600">Default Address</p>
              <p className="text-lg font-bold text-green-600 truncate">
                {addresses.find(a => a.isDefault)?.city || 'Not Set'}
              </p>
            </div>
            <CheckCircle size={24} className="text-green-600" />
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
                placeholder="Search by address, city, locality, or pincode"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Type Filter */}
          <div className="flex items-Centre space-x-4">
            <div className="flex items-Centre">
              <Filter size={20} className="text-gray-500 mr-2" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                {addressTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {addresses.length === 0 ? (
        <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-200">
          <div className="text-Centre py-12">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-blue-50 flex items-Centre justify-Centre">
              <MapPin size={48} className="text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Addresses Saved</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              You haven't saved any addresses yet. Add your first address for quick delivery.
            </p>
            <button 
              onClick={() => setShowAddModal(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Your First Address
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Addresses Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredAddresses.map((address) => (
              <div 
                key={address.id} 
                className={`bg-white rounded-xl shadow-lg border ${address.isDefault ? 'border-blue-500 border-2' : 'border-gray-200'} overflow-hidden`}
              >
                {/* Address Header */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-Centre mb-2">
                        <h3 className="text-lg font-bold text-gray-800">{address.label}</h3>
                        {address.isDefault && (
                          <span className="ml-3 px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                            Default
                          </span>
                        )}
                      </div>
                      <div className="mt-1">
                        <AddressTypeBadge type={address.type} />
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedAddress(selectedAddress?.id === address.id ? null : address)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <MoreVertical size={20} />
                    </button>
                  </div>

                  {/* Address Details */}
                  <div className="space-y-3">
                    <div className="flex items-start">
                      <MapPin size={16} className="mr-3 text-gray-400 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-gray-800">{address.line1}</p>
                        {address.line2 && (
                          <p className="text-gray-800">{address.line2}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-Centre text-gray-600">
                        <Pin size={16} className="mr-2 text-gray-400" />
                        <span>{address.locality || 'Not specified'}</span>
                      </div>
                      
                      <div className="flex items-Centre text-gray-600">
                        <Navigation size={16} className="mr-2 text-gray-400" />
                        <span>{address.city}, {address.state}</span>
                      </div>
                    </div>

                    <div className="flex items-Centre justify-between pt-3 border-t border-gray-100">
                      <div className="flex items-Centre">
                        <span className="text-sm font-medium text-gray-700">Pincode:</span>
                        <span className="ml-2 px-3 py-1 bg-gray-100 text-gray-800 rounded-md text-sm font-medium">
                          {address.pincode}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="border-t border-gray-100 px-6 py-4 bg-gray-50">
                  <div className="flex items-Centre justify-between">
                    <div className="flex items-Centre space-x-3">
                      <button 
                        onClick={() => handleSetDefault(address.id)}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                          address.isDefault 
                            ? 'bg-blue-100 text-blue-700 cursor-default' 
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                        disabled={address.isDefault}
                      >
                        {address.isDefault ? 'Default Address' : 'Set as Default'}
                      </button>
                    </div>
                    <div className="flex items-Centre space-x-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteAddress(address.id)}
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
              Showing {filteredAddresses.length} of {addresses.length} addresses
            </p>
            <div className="text-sm text-gray-500">
              Default address is used for all deliveries unless specified otherwise
            </div>
          </div>
        </>
      )}

      {/* Add Address Modal */}
      {showAddModal && (
        <>
          <div className="fixed inset-0 backdrop-blur-2xl bg-opacity-50 z-40" onClick={() => setShowAddModal(false)} />
          <div className="fixed inset-0 z-50 flex items-Centre justify-Centre p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-Centre justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">Add New Address</h3>
                  <p className="text-sm text-gray-600 mt-1">Add a new delivery address</p>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleAddAddress} className="p-6">
                <div className="space-y-4">
                  {/* Address Line 1 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address Line 1 *
                    </label>
                    <input
                      type="text"
                      name="line1"
                      value={formData.line1}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="House no., Building, Street, Area"
                      required
                    />
                  </div>

                  {/* Address Line 2 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address Line 2
                    </label>
                    <input
                      type="text"
                      name="line2"
                      value={formData.line2}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Landmark, Near by location (optional)"
                    />
                  </div>

                  {/* City and State */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        City *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter city"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        State *
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter state"
                        required
                      />
                    </div>
                  </div>

                  {/* Locality and Pincode */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nearby Locality
                      </label>
                      <input
                        type="text"
                        name="locality"
                        value={formData.locality}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Locality/Area name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Pincode *
                      </label>
                      <input
                        type="text"
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="6-digit pincode"
                        pattern="[0-9]{6}"
                        required
                      />
                    </div>
                  </div>

                  {/* Address Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Address Type *
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {addressTypes.map(type => (
                        <label key={type.value} className="relative">
                          <input
                            type="radio"
                            name="type"
                            value={type.value}
                            checked={formData.type === type.value}
                            onChange={handleInputChange}
                            className="sr-only peer"
                            required
                          />
                          <div className={`p-4 border-2 rounded-lg text-Centre cursor-pointer transition-all ${
                            formData.type === type.value 
                              ? 'border-blue-500 bg-blue-50' 
                              : 'border-gray-300 hover:border-gray-400'
                          }`}>
                            <div className="flex flex-col items-Centre">
                              <type.icon size={20} className="mb-2" />
                              <span className="text-sm font-medium">{type.label}</span>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Address Label */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address Label (Optional)
                    </label>
                    <input
                      type="text"
                      name="label"
                      value={formData.label}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Home, Office, Weekend Home"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Give this address a name for easy identification
                    </p>
                  </div>

                  {/* Set as Default */}
                  <div className="flex items-Centre">
                    <input
                      type="checkbox"
                      id="isDefault"
                      name="isDefault"
                      checked={formData.isDefault}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="isDefault" className="ml-2 text-sm text-gray-700">
                      Set as default address
                    </label>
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
                    Save Address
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

export default Address;