import React, { useState, useEffect } from 'react';
import userApi from '../../services/userApi';
import AddMemberModal from './AddMemberModal';
import AddAddressModal from './AddAddressModal';

function SelectMemberAddress({ onNext, onBack, selectedMember, setSelectedMember, selectedAddress, setSelectedAddress }) {
  const [members, setMembers] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [membersRes, addressesRes] = await Promise.all([
        userApi.getMembers(),
        userApi.getAddresses()
      ]);
      if (membersRes.success) setMembers(membersRes.members);
      if (addressesRes.success) setAddresses(addressesRes.addresses);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (memberData) => {
    const res = await userApi.addMember(memberData);
    if (res.success) {
      setMembers([...members, res.member]);
      setShowAddMember(false);
    }
  };

  const handleAddAddress = async (addressData) => {
    const res = await userApi.addAddress(addressData);
    if (res.success) {
      setAddresses([...addresses, res.address]);
      setShowAddAddress(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6">Select Member & Address</h2>
      
      {/* Members */}
      <div className="mb-8">
        <div className="flex justify-between items-Centre mb-4">
          <h3 className="text-lg font-semibold">Select Member</h3>
          <button onClick={() => setShowAddMember(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            + Add Member
          </button>
        </div>
        <div className="space-y-3">
          {members.map(member => (
            <label key={member._id} className="flex items-Centre p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input type="radio" name="member" checked={selectedMember?._id === member._id} onChange={() => setSelectedMember(member)} className="mr-3" />
              <div>
                <p className="font-medium">{member.fullName}</p>
                <p className="text-sm text-gray-600">{member.relation} • {member.age} yrs • {member.gender}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Addresses */}
      <div className="mb-8">
        <div className="flex justify-between items-Centre mb-4">
          <h3 className="text-lg font-semibold">Select Address</h3>
          <button onClick={() => setShowAddAddress(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            + Add Address
          </button>
        </div>
        <div className="space-y-3">
          {addresses.map(address => (
            <label key={address._id} className="flex items-Centre p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input type="radio" name="address" checked={selectedAddress?._id === address._id} onChange={() => setSelectedAddress(address)} className="mr-3" />
              <div>
                <p className="font-medium">{address.addressLine1}, {address.addressLine2}</p>
                <p className="text-sm text-gray-600">{address.locality}, {address.city}, {address.state} - {address.pincode}</p>
                <span className="text-xs bg-gray-200 px-2 py-1 rounded mt-1 inline-block">{address.addressType}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={onBack} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Back</button>
        <button onClick={onNext} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Next</button>
      </div>

      <AddMemberModal isOpen={showAddMember} onClose={() => setShowAddMember(false)} onAdd={handleAddMember} />
      <AddAddressModal isOpen={showAddAddress} onClose={() => setShowAddAddress(false)} onAdd={handleAddAddress} />
    </div>
  );
}

export default SelectMemberAddress;