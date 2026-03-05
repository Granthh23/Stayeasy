import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Wifi, Utensils, Wind, Car, Shield, Star, Building } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();
  const [featuredPGs, setFeaturedPGs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedPGs = async () => {
      try {
        const response = await fetch('/api/pgs/featured/all');
        const data = await response.json();
        setFeaturedPGs(data);
      } catch (error) {
        console.error('Error fetching featured PGs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedPGs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/pgs?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const facilities = [
    { icon: Wifi, label: 'Wi-Fi' },
    { icon: Utensils, label: 'Food' },
    { icon: Wind, label: 'AC' },
    { icon: Car, label: 'Parking' },
    { icon: Shield, label: 'Security' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Find Your Perfect PG Home
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">
              Comfortable, affordable, and secure accommodation for students and professionals
            </p>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-4 bg-white rounded-lg shadow-lg p-2">
                <div className="flex-1 flex items-center px-4">
                  <Search className="h-5 w-5 text-gray-400 mr-3" />
                  <input
                    type="text"
                    placeholder="Search by location, PG name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-3 text-gray-900 placeholder-gray-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary bg-primary-600 hover:bg-primary-700 px-8 py-3"
                >
                  Search PGs
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose StayEasy?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We provide the best PG accommodation with modern amenities and excellent service
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Building className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Verified Properties</h3>
              <p className="text-gray-600">All our PGs are verified and inspected for quality and safety</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Shield className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Safe & Secure</h3>
              <p className="text-gray-600">24/7 security and CCTV surveillance for your peace of mind</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Star className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Best Rates</h3>
              <p className="text-gray-600">Competitive pricing with no hidden charges or extra fees</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured PGs Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Featured PGs
              </h2>
              <p className="text-lg text-gray-600">
                Discover our handpicked selection of premium PG accommodations
              </p>
            </div>
            <Link
              to="/pgs"
              className="btn-primary"
            >
              View All PGs
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredPGs.map((pg) => (
                <div key={pg._id} className="card overflow-hidden group">
                  <div className="relative">
                    <img
                      src={pg.image || 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=800&auto=format&fit=crop'}
                      alt={pg.name}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {pg.availability && (
                      <span className="absolute top-4 right-4 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                        Available
                      </span>
                    )}
                  </div>
                  
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">{pg.name}</h3>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary-600">₹{pg.price}</p>
                        <p className="text-sm text-gray-500">/month</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center text-gray-600 mb-3">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span className="text-sm">{pg.location || pg.address}</span>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {(pg.facilities || []).slice(0, 3).map((facility, index) => {
                        const Icon = facilities.find(f => f.label === facility)?.icon || Building;
                        return (
                          <span
                            key={index}
                            className="flex items-center text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full"
                          >
                            <Icon className="h-3 w-3 mr-1" />
                            {facility}
                          </span>
                        );
                      })}
                      {(pg.facilities || []).length > 3 && (
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                          +{(pg.facilities || []).length - 3} more
                        </span>
                      )}
                    </div>
                    
                    <Link
                      to={`/pgs/${pg._id}`}
                      className="w-full btn-primary text-center block"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="bg-primary-600 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Find Your Perfect PG?
            </h2>
            <p className="text-xl mb-8 text-primary-100">
              Join thousands of students and professionals who found their home with StayEasy
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary bg-white text-primary-600 hover:bg-gray-100">
                Sign Up Now
              </Link>
              <Link to="/pgs" className="btn-secondary bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary-600">
                Browse PGs
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
