import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Building, Plus, Edit, Trash2, Users, Calendar, TrendingUp, Home, LogOut, Menu, X } from 'lucide-react';
import axios from 'axios';

const AdminDashboard = () => {
  const { user, logout, api } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [pgs, setPGs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAddPGModal, setShowAddPGModal] = useState(false);
  const [editingPG, setEditingPG] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Form state for adding/editing PG
  const [pgForm, setPgForm] = useState({
    name: '',
    address: '',
    price: '',
    facilities: [],
    description: '',
    location: '',
    contactNumber: '',
    availability: true,
    uploadedImages: [] // Store actual image files for Cloudinary upload
  });

  const facilityOptions = ['Wi-Fi', 'Food', 'AC', 'Parking', 'Laundry', 'Security', 'Gym', 'Study Room', 'TV', 'Cleaning Service'];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch PGs
      const pgsResponse = await api.get('/pgs');
      setPGs(pgsResponse.data.pgs || []);
      
      // Fetch bookings
      const bookingsResponse = await api.get('/bookings/admin/all');
      setBookings(bookingsResponse.data.bookings || []);
      
      // Fetch stats
      const statsResponse = await api.get('/bookings/admin/stats');
      setStats(statsResponse.data);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPG = async () => {
    try {
      // Validate required fields
      if (!pgForm.name.trim()) {
        alert('PG name is required');
        return;
      }
      if (!pgForm.address.trim()) {
        alert('Address is required');
        return;
      }
      if (!pgForm.price || pgForm.price <= 0) {
        alert('Price must be greater than 0');
        return;
      }
      
      // Use FormData for file upload support
      const formData = new FormData();
      
      // Append all PG fields
      formData.append('name', pgForm.name);
      formData.append('address', pgForm.address);
      formData.append('price', pgForm.price);
      formData.append('description', pgForm.description || 'A comfortable PG accommodation');
      formData.append('location', pgForm.location || 'Not specified');
      formData.append('contactNumber', pgForm.contactNumber || '');
      formData.append('availability', pgForm.availability);
      
      // Append uploaded image if any (NEW - Cloudinary)
      if (pgForm.uploadedImages && pgForm.uploadedImages.length > 0) {
        console.log('Appending actual image file to FormData:', pgForm.uploadedImages.length);
        // Only append the first image as per requirement
        const imageFile = pgForm.uploadedImages[0];
        formData.append('image', imageFile);
        console.log(`Appending file:`, imageFile.name, imageFile.type, imageFile.size);
      }
      
      // === OLD URL-BASED LOGIC (COMMENTED OUT FOR SAFETY) ===
      /*
      // Append uploaded images if any
      if (pgForm.uploadedImageUrls && pgForm.uploadedImageUrls.length > 0) {
        console.log('Appending uploaded images to FormData:', pgForm.uploadedImageUrls.length);
        pgForm.uploadedImageUrls.forEach((imageUrl, index) => {
          formData.append('images', imageUrl);
        });
      }
      */
      
      console.log('Submitting FormData with fields:', {
        name: pgForm.name,
        address: pgForm.address,
        price: pgForm.price,
        hasImage: pgForm.uploadedImages.length > 0
      });
      
      // Use the authenticated API from AuthContext (includes JWT token)
      const response = await api.post('/pgs', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      console.log('PG created successfully:', response.data);
      
      setShowAddPGModal(false);
      resetPGForm();
      fetchDashboardData();
      
      alert('PG created successfully!');
      
    } catch (error) {
      console.error('Error adding PG:', error);
      const errorMessage = error.response?.data?.message || 'Failed to add PG. Please try again.';
      alert(errorMessage);
    }
  };

  const handleEditPG = async () => {
    try {
      const formData = new FormData();
      
      // Add all form fields
      formData.append('name', pgForm.name);
      formData.append('address', pgForm.address);
      formData.append('price', pgForm.price);
      formData.append('description', pgForm.description);
      formData.append('location', pgForm.location);
      formData.append('contactNumber', pgForm.contactNumber);
      formData.append('availability', pgForm.availability);
      formData.append('facilities', JSON.stringify(pgForm.facilities));
      
      // Add image if selected
      if (pgForm.uploadedImages && pgForm.uploadedImages.length > 0) {
        // Only append the first image
        const imageFile = pgForm.uploadedImages[0];
        if (imageFile instanceof File) {
          formData.append('image', imageFile);
        }
      }
      
      await api.put(`/pgs/${editingPG._id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setEditingPG(null);
      resetPGForm();
      fetchDashboardData();
      
    } catch (error) {
      console.error('Error updating PG:', error);
    }
  };

  const handleDeletePG = async (pgId) => {
    if (window.confirm('Are you sure you want to delete this PG?')) {
      try {
        await api.delete(`/pgs/${pgId}`);
        fetchDashboardData();
      } catch (error) {
        console.error('Error deleting PG:', error);
      }
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await api.put(`/bookings/admin/${bookingId}`, { status });
      fetchDashboardData();
    } catch (error) {
      console.error('Error updating booking:', error);
    }
  };

  const resetPGForm = () => {
    setPgForm({
      name: '',
      address: '',
      price: '',
      facilities: [],
      description: '',
      location: '',
      contactNumber: '',
      availability: true,
      uploadedImages: [] // NEW - Store actual files
    });
  };

  const openEditModal = (pg) => {
    setEditingPG(pg);
    setPgForm({
      name: pg.name,
      address: pg.address,
      price: pg.price.toString(),
      facilities: pg.facilities,
      description: pg.description,
      location: pg.location,
      contactNumber: pg.contactNumber,
      availability: pg.availability,
      uploadedImages: pg.image ? [pg.image] : [] // Handle single image
    });
  };

  const handleImageUpload = async (e) => {
  const files = Array.from(e.target.files);
  if (files.length === 0) return;
  
  try {
    console.log('Adding image to form state:', files.length, 'file(s)');
    
    // Store only the first file for single image upload
    setPgForm(prev => ({
      ...prev,
      uploadedImages: [files[0]] // Only keep the first image
    }));
    
    console.log('Image added to form state.');
    
  } catch (error) {
    console.error('Error handling image selection:', error);
    alert('Failed to add image. Please try again.');
  }
};

  const removeImage = (index) => {
  setPgForm(prev => ({
    ...prev,
    uploadedImages: prev.uploadedImages.filter((_, i) => i !== index)
  }));
};

  const toggleFacility = (facility) => {
    setPgForm(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center space-x-2">
            <Building className="h-8 w-8 text-primary-600" />
            <span className="text-xl font-bold text-gray-900">StayEasy</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <nav className="p-4">
          <div className="space-y-2">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === 'overview' ? 'bg-primary-50 text-primary-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Home className="h-5 w-5" />
              <span>Overview</span>
            </button>
            
            <button
              onClick={() => setActiveTab('pgs')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === 'pgs' ? 'bg-primary-50 text-primary-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Building className="h-5 w-5" />
              <span>Manage PGs</span>
            </button>
            
            <button
              onClick={() => setActiveTab('bookings')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === 'bookings' ? 'bg-primary-50 text-primary-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Calendar className="h-5 w-5" />
              <span>Bookings</span>
            </button>
          </div>
          
          <div className="mt-8 pt-8 border-t">
            <button
              onClick={logout}
              className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Welcome,</span>
              <span className="font-medium text-gray-900">{user?.name}</span>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Building className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total PGs</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.totalPGs || 0}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-3 bg-green-100 rounded-full">
                      <Calendar className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.totalBookings || 0}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-3 bg-yellow-100 rounded-full">
                      <Users className="h-6 w-6 text-yellow-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Users</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.totalUsers || 0}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-3 bg-purple-100 rounded-full">
                      <TrendingUp className="h-6 w-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Pending</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.Pending || 0}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PGs Tab */}
          {activeTab === 'pgs' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Manage PGs</h2>
                <button
                  onClick={() => setShowAddPGModal(true)}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add PG</span>
                </button>
              </div>
              
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {pgs.map((pg) => (
                        <tr key={pg._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{pg.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{pg.location}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{pg.price}/month</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              pg.availability ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {pg.availability ? 'Available' : 'Unavailable'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => openEditModal(pg)}
                              className="text-indigo-600 hover:text-indigo-900 mr-3"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeletePG(pg._id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Booking Requests</h2>
              
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PG</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-in</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {bookings.map((booking) => (
                        <tr key={booking._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{booking.userId?.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{booking.pgId?.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(booking.checkInDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{booking.totalPrice}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              booking.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                              booking.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {booking.status === 'Pending' && (
                              <>
                                <button
                                  onClick={() => handleUpdateBookingStatus(booking._id, 'Confirmed')}
                                  className="text-green-600 hover:text-green-900 mr-3"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleUpdateBookingStatus(booking._id, 'Rejected')}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add/Edit PG Modal */}
      {(showAddPGModal || editingPG) && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingPG ? 'Edit PG' : 'Add New PG'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">PG Name</label>
                  <input
                    type="text"
                    value={pgForm.name}
                    onChange={(e) => setPgForm({...pgForm, name: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    autoComplete="off"
                    data-gramm="false"
                    data-gramm_editor="false"
                    data-enable-grammarly="false"
                    spellCheck="false"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  <input
                    type="text"
                    value={pgForm.address}
                    onChange={(e) => setPgForm({...pgForm, address: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    autoComplete="off"
                    data-gramm="false"
                    data-gramm_editor="false"
                    data-enable-grammarly="false"
                    spellCheck="false"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Price (₹/month)</label>
                  <input
                    type="number"
                    value={pgForm.price}
                    onChange={(e) => setPgForm({...pgForm, price: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Location</label>
                  <input
                    type="text"
                    value={pgForm.location}
                    onChange={(e) => setPgForm({...pgForm, location: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    autoComplete="off"
                    data-gramm="false"
                    data-gramm_editor="false"
                    data-enable-grammarly="false"
                    spellCheck="false"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Contact Number</label>
                  <input
                    type="text"
                    value={pgForm.contactNumber}
                    onChange={(e) => setPgForm({...pgForm, contactNumber: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    autoComplete="off"
                    data-gramm="false"
                    data-gramm_editor="false"
                    data-enable-grammarly="false"
                    spellCheck="false"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Facilities</label>
                  <div className="grid grid-cols-2 gap-2">
                    {facilityOptions.map((facility) => (
                      <label key={facility} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={pgForm.facilities.includes(facility)}
                          onChange={() => toggleFacility(facility)}
                          className="mr-2"
                        />
                        <span className="text-sm">{facility}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    value={pgForm.description}
                    onChange={(e) => setPgForm({...pgForm, description: e.target.value})}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="Describe the PG accommodation..."
                    autoComplete="off"
                    data-gramm="false"
                    data-gramm_editor="false"
                    data-enable-grammarly="false"
                    spellCheck="false"
                  />
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={pgForm.availability}
                    onChange={(e) => setPgForm({...pgForm, availability: e.target.checked})}
                    className="mr-2"
                  />
                  <label className="text-sm font-medium text-gray-700">Available</label>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
                  <div className="space-y-4">
                    {/* Image Preview */}
                    {pgForm.uploadedImages.length > 0 && (
                      <div className="grid grid-cols-1 gap-4">
                        {pgForm.uploadedImages.map((imageData, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={typeof imageData === 'string' ? imageData : URL.createObjectURL(imageData)}
                              alt={`Selected ${index + 1}`}
                              className="w-full h-32 object-cover rounded-lg border border-gray-200"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="h-3 w-3" />
                            </button>
                            <div className="mt-1 text-xs text-gray-500 truncate">
                              {typeof imageData === 'string' ? 'Current image' : imageData.name}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* File Upload Input */}
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="image-upload"
                      />
                      <label
                        htmlFor="image-upload"
                        className="cursor-pointer flex flex-col items-center"
                      >
                        <Building className="h-12 w-12 text-gray-400 mb-3" />
                        <span className="text-sm text-gray-600">Click to upload image</span>
                        <span className="text-xs text-gray-500 mt-1">PNG, JPG, JPEG up to 10MB</span>
                      </label>
                    </div>
                    
                    <p className="text-xs text-gray-500">
                      {pgForm.uploadedImages.length > 0 ? '1 image selected' : 'No image selected'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowAddPGModal(false);
                    setEditingPG(null);
                    resetPGForm();
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={editingPG ? handleEditPG : handleAddPG}
                  className="btn-primary"
                >
                  {editingPG ? 'Update' : 'Add'} PG
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
