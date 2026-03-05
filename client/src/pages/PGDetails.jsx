import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, Wifi, Utensils, Wind, Car, Shield, Calendar, Users, Star, Phone, Mail, ArrowLeft, Check } from 'lucide-react';

const PGDetails = () => {
  const { id } = useParams();
  const { user, api } = useAuth();
  const navigate = useNavigate();
  const [pg, setPG] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    checkInDate: '',
    duration: '1',
    specialRequests: ''
  });

  useEffect(() => {
    fetchPGDetails();
  }, [id]);

  const fetchPGDetails = async () => {
    try {
      const response = await api.get(`/pgs/${id}`);
      setPG(response.data);
    } catch (error) {
      console.error('Error fetching PG details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowBookingModal(true);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    
    // Debug logging
    console.log('Submitting booking:', {
      pgId: id,
      checkInDate: bookingForm.checkInDate,
      duration: parseInt(bookingForm.duration),
      specialRequests: bookingForm.specialRequests
    });
    
    try {
      const response = await api.post('/bookings', {
        pgId: id,
        checkInDate: bookingForm.checkInDate,
        duration: parseInt(bookingForm.duration),
        specialRequests: bookingForm.specialRequests
      });
      
      console.log('Booking response:', response);
      
      setShowBookingModal(false);
      setBookingForm({
        checkInDate: '',
        duration: '1',
        specialRequests: ''
      });
      
      // Show success message and redirect to dashboard
      alert('Booking request submitted successfully! Admin will review your request.');
      navigate('/dashboard');
      
    } catch (error) {
      console.error('Error creating booking:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.message || 'Failed to submit booking. Please try again.';
      alert(errorMessage);
    }
  };

  const getFacilityIcon = (facility) => {
    const icons = {
      'Wi-Fi': Wifi,
      'Food': Utensils,
      'AC': Wind,
      'Parking': Car,
      'Security': Shield
    };
    return icons[facility] || Shield;
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!pg) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">PG not found</h2>
          <button
            onClick={() => navigate('/pgs')}
            className="btn-primary"
          >
            Back to PGs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/pgs')}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to PGs
            </button>
            <h1 className="text-2xl font-bold text-gray-900">{pg.name}</h1>
          </div>
        </div>
      </div>

      {/* PG Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Images */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="aspect-w-16">
                <img
                  src={pg.image || 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=800&auto=format&fit=crop'}
                  alt={pg.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              
              {/* Image Info Badge */}
              <div className="p-4 bg-gray-50 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Main Image</span>
                  {pg.availability && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                      Available
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Information */}
          <div className="lg:col-span-1 space-y-6">
            {/* Main Info Card */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">{pg.name}</h2>
                <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  pg.availability ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {pg.availability ? 'Available' : 'Unavailable'}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Location Info */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                    <MapPin className="h-5 w-5 mr-2 text-primary-600" />
                    Location
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center text-gray-600">
                      <span className="font-medium">Address:</span>
                      <span className="ml-2">{pg.address}</span>
                    </div>
                    {pg.location && (
                      <div className="flex items-center text-gray-600">
                        <span className="font-medium">Area:</span>
                        <span className="ml-2">{pg.location}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Contact Info */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                    <Phone className="h-5 w-5 mr-2 text-primary-600" />
                    Contact
                  </h3>
                  <div className="space-y-2">
                    {pg.contactNumber && (
                      <div className="flex items-center text-gray-600">
                        <span className="font-medium">Phone:</span>
                        <span className="ml-2">{pg.contactNumber}</span>
                      </div>
                    )}
                    <div className="flex items-center text-gray-600">
                      <span className="font-medium">Email:</span>
                      <span className="ml-2">contact@stayeasy.com</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Price & Availability */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Pricing</h3>
                  <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    pg.availability ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {pg.availability ? 'Available' : 'Unavailable'}
                  </div>
                </div>
                
                <div className="text-3xl font-bold text-primary-600">₹{pg.price}</div>
                <p className="text-sm text-gray-500">per month</p>
              </div>

              {/* Facilities */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Facilities</h3>
                <div className="grid grid-cols-2 gap-3">
                  {(pg.facilities || []).map((facility, index) => {
                    const Icon = getFacilityIcon(facility);
                    return (
                      <div key={index} className="flex items-center space-x-2">
                        <Icon className="h-5 w-5 text-primary-600" />
                        <span className="text-gray-700">{facility}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Description</h3>
                <p className="text-gray-600 leading-relaxed">{pg.description}</p>
              </div>

              {/* Book Now Button */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <button
                  onClick={handleBookNow}
                  disabled={!pg.availability}
                  className={`w-full py-3 px-6 rounded-lg font-medium text-white transition-colors ${
                    pg.availability 
                      ? 'bg-primary-600 hover:bg-primary-700' 
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                >
                  {pg.availability ? 'Book Now' : 'Currently Unavailable'}
                </button>
                
                {!pg.availability && (
                  <p className="text-sm text-gray-500 mt-2 text-center">
                    This PG is currently not available for booking.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Book {pg.name}</h3>
              
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Check-in Date</label>
                  <input
                    type="date"
                    min={getMinDate()}
                    value={bookingForm.checkInDate}
                    onChange={(e) => setBookingForm({...bookingForm, checkInDate: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Duration (months)</label>
                  <select
                    value={bookingForm.duration}
                    onChange={(e) => setBookingForm({...bookingForm, duration: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="1">1 month</option>
                    <option value="3">3 months</option>
                    <option value="6">6 months</option>
                    <option value="12">12 months</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Special Requests (Optional)</label>
                  <textarea
                    value={bookingForm.specialRequests}
                    onChange={(e) => setBookingForm({...bookingForm, specialRequests: e.target.value})}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="Any special requirements or preferences..."
                  />
                </div>
                
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                  >
                    Submit Booking Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PGDetails;
