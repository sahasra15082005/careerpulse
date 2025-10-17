import React, { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const PlacedStudents = () => {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    branch: '',
    year: '',
    page: 1,
    limit: 12
  });
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchPlacements();
  }, [filters]);

  const fetchPlacements = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getPlacementsWithRoles(filters);
      setPlacements(response.data.placements);
      setPagination({
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
        total: response.data.total
      });
    } catch (error) {
      console.error('Error fetching placements:', error);
      toast.error('Failed to fetch placements data');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
      page: 1
    });
  };

  const handlePageChange = (page) => {
    setFilters({
      ...filters,
      page
    });
  };

  const getBranchColor = (branch) => {
    const colors = {
      'CSE': 'bg-blue-100 text-blue-800',
      'IT': 'bg-green-100 text-green-800',
      'ISE': 'bg-purple-100 text-purple-800',
      'ECE': 'bg-yellow-100 text-yellow-800',
      'CIVIL': 'bg-orange-100 text-orange-800',
      'MECHANICAL': 'bg-red-100 text-red-800',
      'AIML': 'bg-pink-100 text-pink-800',
      'AIDS': 'bg-indigo-100 text-indigo-800',
      'IOT': 'bg-teal-100 text-teal-800',
      'CYBERSECURITY': 'bg-gray-100 text-gray-800',
      'BLOCKCHAIN': 'bg-cyan-100 text-cyan-800'
    };
    return colors[branch] || 'bg-gray-100 text-gray-800';
  };

  const getYearBadge = (year) => {
    const yearNames = {
      1: '1st Year',
      2: '2nd Year',
      3: '3rd Year',
      4: '4th Year'
    };
    return yearNames[year] || `${year}th Year`;
  };

  if (loading && placements.length === 0) {
    return <LoadingSpinner text="Loading placements..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Placements</h1>
          <p className="text-gray-600">View placement records with roles and packages</p>
        </div>
        <div className="text-sm text-gray-500">
          Total: {pagination.total || 0} placements
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="form-label">Department</label>
            <select
              name="branch"
              value={filters.branch}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Departments</option>
              <option value="CSE">Computer Science and Engineering (CSE)</option>
              <option value="IT">Information Technology (IT)</option>
              <option value="ISE">Information Science and Engineering (ISE)</option>
              <option value="ECE">Electronics and Communication Engineering (ECE)</option>
              <option value="CIVIL">Civil Engineering (CIVIL)</option>
              <option value="MECHANICAL">Mechanical Engineering (MECHANICAL)</option>
              <option value="AIML">Artificial Intelligence and Machine Learning (AIML)</option>
              <option value="AIDS">Artificial Intelligence and Data Science (AIDS)</option>
              <option value="IOT">Internet of Things (IOT)</option>
              <option value="CYBERSECURITY">Cybersecurity (CYBERSECURITY)</option>
              <option value="BLOCKCHAIN">Blockchain Technology (BLOCKCHAIN)</option>
            </select>
          </div>
          <div>
            <label className="form-label">Year</label>
            <select
              name="year"
              value={filters.year}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Years</option>
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
            </select>
          </div>
        </div>
      </div>

      {/* Placements Grid */}
      {placements.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto h-12 w-12 text-gray-400">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No placements found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {filters.branch || filters.year 
              ? 'Try adjusting your filters to see more results.'
              : 'No placements have been recorded yet.'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {placements.map((placement) => (
            <div key={placement._id} className="card hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-lg font-bold text-primary-600">
                    {placement.companyName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {placement.companyName}
                  </h3>
                  <p className="text-sm text-gray-500 truncate">
                    {placement.role}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Department</span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getBranchColor(placement.branch)}`}>
                    {placement.branch}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Year</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {getYearBadge(placement.year)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Package</span>
                  <span className="text-sm font-semibold text-green-600">
                    ₹{placement.package} LPA
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Added On</span>
                  <span className="text-sm text-gray-900">
                    {new Date(placement.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-center">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    {placement.role}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-3 bg-white border-t border-gray-200 rounded-lg">
          <div className="text-sm text-gray-700">
            Showing page {pagination.currentPage} of {pagination.totalPages}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlacedStudents;
