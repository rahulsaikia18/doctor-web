import React, { useState } from 'react';
import Modal from './Modal';

function AddMemberModal({ isOpen, onClose, onAdd }) {
  const [form, setForm] = useState({ fullName: '', relation: 'self', mobileNumber: '', email: '', gender: 'male', age: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(form);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Family Member">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" placeholder="Full Name" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} className="w-full p-2 border rounded" required />
        <select value={form.relation} onChange={e => setForm({...form, relation: e.target.value})} className="w-full p-2 border rounded">
          <option value="self">Self</option><option value="spouse">Spouse</option><option value="child">Child</option><option value="parent">Parent</option><option value="other">Other</option>
        </select>
        <input type="tel" placeholder="Mobile Number" value={form.mobileNumber} onChange={e => setForm({...form, mobileNumber: e.target.value})} className="w-full p-2 border rounded" />
        <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full p-2 border rounded" />
        <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="w-full p-2 border rounded">
          <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
        </select>
        <input type="number" placeholder="Age" value={form.age} onChange={e => setForm({...form, age: e.target.value})} className="w-full p-2 border rounded" required />
        <div className="flex justify-end space-x-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Add</button>
        </div>
      </form>
    </Modal>
  );
}

export default AddMemberModal;