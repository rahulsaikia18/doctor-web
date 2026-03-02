import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import publicApi from '../../services/publicApi';

// Static fallback data for Assam
const ASSAM_STATIC = {
  _id: 'static-assam',
  name: 'Assam',
  cities: [
    { name: 'Golaghat', isActive: true },
    { name: 'Jorhat', isActive: true }
  ]
};

function AddAddressModal({ isOpen, onClose, onAdd }) {
  const [form, setForm] = useState({
    addressLine1: '', addressLine2: '', state: '', city: '', locality: '', pincode: '', addressType: 'home'
  });
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    if (isOpen) {
      publicApi.getStates().then(res => {
        let statesList = res.success ? res.states : [];
        // Check if Assam is already in the list
        const hasAssam = statesList.some(s => s.name === 'Assam');
        if (!hasAssam) {
          // Add static Assam
          statesList = [...statesList, ASSAM_STATIC];
        }
        setStates(statesList);
      });
    }
  }, [isOpen]);

  useEffect(() => {
    if (form.state) {
      const selectedState = states.find(s => s.name === form.state);
      if (selectedState) {
        // Handle both API cities and static cities
        let cityNames = [];
        if (selectedState.cities) {
          cityNames = selectedState.cities
            .filter(c => c.isActive !== false) // if isActive is undefined, treat as active
            .map(c => c.name);
        }
        setCities(cityNames);
      } else {
        setCities([]);
      }
    } else {
      setCities([]);
    }
  }, [form.state, states]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(form);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Address">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Address Line 1 *"
          value={form.addressLine1}
          onChange={e => setForm({...form, addressLine1: e.target.value})}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="text"
          placeholder="Address Line 2"
          value={form.addressLine2}
          onChange={e => setForm({...form, addressLine2: e.target.value})}
          className="w-full p-2 border rounded"
        />
        <select
          value={form.state}
          onChange={e => setForm({...form, state: e.target.value, city: ''})}
          className="w-full p-2 border rounded"
          required
        >
          <option value="">Select State</option>
          {states.map(s => (
            <option key={s._id} value={s.name}>{s.name}</option>
          ))}
        </select>
        <select
          value={form.city}
          onChange={e => setForm({...form, city: e.target.value})}
          className="w-full p-2 border rounded"
          required
          disabled={!form.state}
        >
          <option value="">Select City</option>
          {cities.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Locality / Area"
          value={form.locality}
          onChange={e => setForm({...form, locality: e.target.value})}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="text"
          placeholder="Pincode"
          value={form.pincode}
          onChange={e => setForm({...form, pincode: e.target.value})}
          className="w-full p-2 border rounded"
          required
        />
        <select
          value={form.addressType}
          onChange={e => setForm({...form, addressType: e.target.value})}
          className="w-full p-2 border rounded"
        >
          <option value="home">Home</option>
          <option value="work">Work</option>
          <option value="other">Other</option>
        </select>
        <div className="flex justify-end space-x-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save Address</button>
        </div>
      </form>
    </Modal>
  );
}

export default AddAddressModal;