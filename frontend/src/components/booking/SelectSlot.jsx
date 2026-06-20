import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import bookingApi from '../../services/bookingApi';

// Helper to determine shift from time string (e.g., "09:00 AM")
const getShiftFromTime = (timeStr) => {
  const [time, modifier] = timeStr.split(' ');
  let [hours] = time.split(':').map(Number);
  if (modifier === 'PM' && hours !== 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;

  if (hours >= 6 && hours < 12) return 'Morning';
  if (hours >= 12 && hours < 17) return 'Afternoon';
  if (hours >= 17 && hours < 22) return 'Evening';
  return 'Other';
};

// Generate dummy slots for a given date (returns array of time strings)
const generateDummySlots = (date) => {
  // Generate slots from 9 AM to 5 PM every hour
  const slots = [];
  for (let hour = 9; hour <= 17; hour++) {
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour;
    const timeStr = `${displayHour.toString().padStart(2, '0')}:00 ${ampm}`;
    slots.push(timeStr);
  }
  return slots;
};

function SelectSlot({ onNext, onBack, selectedSlot, setSelectedSlot, packageId }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [slotsByShift, setSlotsByShift] = useState({ Morning: [], Afternoon: [], Evening: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usingDummy, setUsingDummy] = useState(false);

  useEffect(() => {
    fetchSlots(selectedDate);
  }, [selectedDate]);

  const fetchSlots = async (date) => {
    setLoading(true);
    setError('');
    setUsingDummy(false);
    try {
      const formatted = date.toISOString().split('T')[0];
      const res = await bookingApi.getSlots(formatted, packageId);
      
      let slotsArray = [];
      if (res.success && Array.isArray(res.slots) && res.slots.length > 0) {
        slotsArray = res.slots;
      } else {
        // API returned no slots or empty array – fallback to dummy
        console.warn('No slots from API, using dummy slots');
        slotsArray = generateDummySlots(date);
        setUsingDummy(true);
      }

      // Group slots by shift
      const grouped = { Morning: [], Afternoon: [], Evening: [] };
      slotsArray.forEach(slot => {
        const shift = getShiftFromTime(slot);
        if (grouped[shift]) grouped[shift].push(slot);
      });
      setSlotsByShift(grouped);
    } catch (error) {
      console.error('Error fetching slots:', error);
      // Fallback to dummy on error
      const dummySlots = generateDummySlots(date);
      const grouped = { Morning: [], Afternoon: [], Evening: [] };
      dummySlots.forEach(slot => {
        const shift = getShiftFromTime(slot);
        if (grouped[shift]) grouped[shift].push(slot);
      });
      setSlotsByShift(grouped);
      setUsingDummy(true);
      setError('Using demo slots (backend unavailable)');
    } finally {
      setLoading(false);
    }
  };

  const isSlotSelected = (date, time) => {
    return selectedSlot?.date.toDateString() === date.toDateString() && selectedSlot?.time === time;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6">Select Time Slot</h2>
      
      {/* Date Picker */}
      <div className="mb-6">
        <label className="block mb-2 font-medium">Choose Date</label>
        <DatePicker
          selected={selectedDate}
          onChange={date => setSelectedDate(date)}
          minDate={new Date()}
          className="p-2 border rounded w-full"
          dateFormat="dd MMM yyyy"
        />
      </div>

      {/* Dummy data notice */}
      {usingDummy && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
          ⚠️ Showing demo slots – actual availability may vary.
        </div>
      )}

      {/* Slots Display */}
      {loading ? (
        <p className="text-center py-4">Loading slots...</p>
      ) : error && !usingDummy ? (
        <p className="text-center text-red-600 py-4">{error}</p>
      ) : (
        <div className="mb-6 space-y-6">
          {/* Morning Shift */}
          {slotsByShift.Morning.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-2 text-blue-600">Morning</h3>
              <div className="grid grid-cols-3 gap-3">
                {slotsByShift.Morning.map(slot => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot({ date: selectedDate, time: slot })}
                    className={`p-3 border rounded-lg text-center transition-colors
                      ${isSlotSelected(selectedDate, slot)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'hover:bg-gray-50'}`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Afternoon Shift */}
          {slotsByShift.Afternoon.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-2 text-orange-600">Afternoon</h3>
              <div className="grid grid-cols-3 gap-3">
                {slotsByShift.Afternoon.map(slot => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot({ date: selectedDate, time: slot })}
                    className={`p-3 border rounded-lg text-center transition-colors
                      ${isSlotSelected(selectedDate, slot)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'hover:bg-gray-50'}`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Evening Shift */}
          {slotsByShift.Evening.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-2 text-purple-600">Evening</h3>
              <div className="grid grid-cols-3 gap-3">
                {slotsByShift.Evening.map(slot => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot({ date: selectedDate, time: slot })}
                    className={`p-3 border rounded-lg text-center transition-colors
                      ${isSlotSelected(selectedDate, slot)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'hover:bg-gray-50'}`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* If no slots at all (shouldn't happen because dummy ensures some) */}
          {Object.values(slotsByShift).every(arr => arr.length === 0) && (
            <p className="text-center text-gray-500 py-4">No slots available</p>
          )}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <button onClick={onBack} className="px-6 py-2 border rounded-lg hover:bg-gray-50">
          Back
        </button>
        <button
          onClick={onNext}
          disabled={!selectedSlot}
          className={`px-6 py-2 rounded-lg text-white transition-colors
            ${selectedSlot
              ? 'bg-blue-600 hover:bg-blue-700'
              : 'bg-gray-400 cursor-not-allowed'}`}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default SelectSlot;