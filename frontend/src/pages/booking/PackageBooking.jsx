import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { openAuthModal } from '../../redux/slices/authSlice';
import packageApi from '../../services/packageApi';
import StepIndicator from './StepIndicator';
import PackageDetails from '../../components/booking/PackageDetails';
import SelectMemberAddress from '../../components/booking/SelectMemberAddress';
import SelectSlot from '../../components/booking/SelectSlot';
import Payment from '../../components/booking/Payment';
import LoadingSpinner from './LoadingSpinner';

const steps = ['Package Details', 'Select Member & Address', 'Select Time Slot', 'Payment'];

function PackageBooking() {
  const { packageId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(state => state.auth);
  const [currentStep, setCurrentStep] = useState(0);
  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingOrder, setBookingOrder] = useState(null);

  useEffect(() => {
    fetchPackageDetails();
  }, [packageId]);

  const fetchPackageDetails = async () => {
    try {
      setLoading(true);
      const res = await packageApi.getPackageById(packageId);
      if (res.success) setPackageData(res.package);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (currentStep === 0) {
      if (!isAuthenticated) {
        dispatch(openAuthModal());
        return;
      }
      setCurrentStep(1);
    } else if (currentStep === 1) {
      if (!selectedMember || !selectedAddress) {
        alert('Please select a member and address');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!selectedSlot) {
        alert('Please select a time slot');
        return;
      }
      setCurrentStep(3);
    }
  };

  const handleBack = () => setCurrentStep(prev => prev - 1);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <StepIndicator steps={steps} currentStep={currentStep} />
      <div className="mt-8">
        {currentStep === 0 && <PackageDetails packageData={packageData} onNext={handleNext} />}
        {currentStep === 1 && (
          <SelectMemberAddress
            onNext={handleNext}
            onBack={handleBack}
            selectedMember={selectedMember}
            setSelectedMember={setSelectedMember}
            selectedAddress={selectedAddress}
            setSelectedAddress={setSelectedAddress}
          />
        )}
        {currentStep === 2 && (
          <SelectSlot
            onNext={handleNext}
            onBack={handleBack}
            selectedSlot={selectedSlot}
            setSelectedSlot={setSelectedSlot}
            packageId={packageId}
          />
        )}
        {currentStep === 3 && (
          <Payment
            onBack={handleBack}
            packageData={packageData}
            selectedMember={selectedMember}
            selectedAddress={selectedAddress}
            selectedSlot={selectedSlot}
            setBookingOrder={setBookingOrder}
            bookingOrder={bookingOrder}
          />
        )}
      </div>
    </div>
  );
}

export default PackageBooking;