import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile, isProfileComplete } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    branch: user?.branch || '',
    year: user?.year || '',
    isPlaced: user?.role !== 'student' ? (user?.isPlaced || false) : false,
    placedCompany: user?.role !== 'student' ? (user?.placedCompany || '') : ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);

  // Check if this is the first time creating profile (only for new users)
  useEffect(() => {
    setIsFirstTime(user?.isNewUser && !isProfileComplete());
  }, [user?.isNewUser, isProfileComplete]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.branch.trim()) {
      newErrors.branch = 'Branch is required';
    }

    if (!formData.year || formData.year < 1 || formData.year > 4) {
      newErrors.year = 'Year must be between 1 and 4';
    }

    if (user?.role !== 'student' && formData.isPlaced && !formData.placedCompany.trim()) {
      newErrors.placedCompany = 'Company name is required if you are placed';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      await updateProfile(formData);
      if (isFirstTime) {
        toast.success('Welcome! Your profile has been set up successfully. You can now access all features.');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'mentor':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-green-100 text-green-800';
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isFirstTime ? 'Complete Your Profile' : 'Profile'}
        </h1>
        <p className="text-gray-600">
          {isFirstTime 
            ? 'Please complete your profile information to continue using the platform' 
            : 'Manage your account information'
          }
        </p>
        {isFirstTime && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Profile Setup Required
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p>Your profile is incomplete. Please fill in the required information below to access all features of the platform.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Profile Card */}
      <div className="card">
        <div className="flex items-center space-x-6 mb-6">
          <div className="w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-gray-700">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{user?.name}</h2>
            <p className="text-gray-600">{user?.email}</p>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-2 ${getRoleBadgeColor(user?.role)}`}>
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`input-field ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Enter your full name"
              />
              {errors.name && (
                <p className="form-error">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="form-label">Branch *</label>
              <input
                type="text"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                className={`input-field ${errors.branch ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="e.g., CSE, IT"
              />
              {errors.branch && (
                <p className="form-error">{errors.branch}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Year *</label>
              <select
                name="year"
                value={formData.year}
                onChange={handleChange}
                className={`input-field ${errors.year ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                <option value="">Select Year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
              {errors.year && (
                <p className="form-error">{errors.year}</p>
              )}
            </div>

            <div>
              <label className="form-label">Role</label>
              <input
                type="text"
                value={user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
                disabled
                className="input-field bg-gray-100"
              />
            </div>
          </div>

          {user?.role !== 'student' && (
            <>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isPlaced"
                  checked={formData.isPlaced}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-900">
                  I am placed
                </label>
              </div>

              {formData.isPlaced && (
                <div>
                  <label className="form-label">Company Name *</label>
                  <input
                    type="text"
                    name="placedCompany"
                    value={formData.placedCompany}
                    onChange={handleChange}
                    className={`input-field ${errors.placedCompany ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Enter company name"
                  />
                  {errors.placedCompany && (
                    <p className="form-error">{errors.placedCompany}</p>
                  )}
                </div>
              )}
            </>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
            >
              {loading 
                ? (isFirstTime ? 'Creating Profile...' : 'Updating...') 
                : (isFirstTime ? 'Complete Profile' : 'Update Profile')
              }
            </button>
          </div>
        </form>
      </div>

      {/* Account Information */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Account Information</h3>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-sm font-medium text-gray-500">Email</span>
            <span className="text-sm text-gray-900">{user?.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-sm font-medium text-gray-500">Role</span>
            <span className="text-sm text-gray-900">{user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-sm font-medium text-gray-500">Member Since</span>
            <span className="text-sm text-gray-900">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              }) : 'N/A'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
