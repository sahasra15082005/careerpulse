import React, { useState, useEffect } from 'react';
import { placementAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PlacementForm from '../components/placements/PlacementForm';
import ConfirmModal from '../components/common/ConfirmModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const Placements = () => {
  const { user, hasAnyRole, isOwner } = useAuth();
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPlacement, setEditingPlacement] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, placement: null });
  const [filters, setFilters] = useState({
    company: '',
    branch: '',
    year: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchPlacements();
  }, [filters]);

  const fetchPlacements = async () => {
    try {
      setLoading(true);
      const response = await placementAPI.getPlacements(filters);
      setPlacements(response.data.placements);
      setPagination({
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
        total: response.data.total
      });
    } catch (error) {
      console.error('Error fetching placements:', error);
      toast.error('Failed to fetch placement data');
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

  const handleCreatePlacement = async (placementData) => {
    try {
      const response = await placementAPI.createPlacement(placementData);
      setPlacements([response.data, ...placements]);
      toast.success('Placement data added successfully');
      fetchPlacements(); // Refresh to get updated data
    } catch (error) {
      console.error('Error creating placement:', error);
      toast.error(error.response?.data?.message || 'Failed to add placement data');
      throw error;
    }
  };

  const handleEditPlacement = async (placementData) => {
    try {
      const response = await placementAPI.updatePlacement(editingPlacement._id, placementData);
      setPlacements(placements.map(p => 
        p._id === editingPlacement._id ? response.data : p
      ));
      toast.success('Placement data updated successfully');
      setEditingPlacement(null);
    } catch (error) {
      console.error('Error updating placement:', error);
      toast.error(error.response?.data?.message || 'Failed to update placement data');
      throw error;
    }
  };

  const handleDeletePlacement = async () => {
    try {
      await placementAPI.deletePlacement(deleteModal.placement._id);
      setPlacements(placements.filter(p => p._id !== deleteModal.placement._id));
      toast.success('Placement data deleted successfully');
      setDeleteModal({ isOpen: false, placement: null });
    } catch (error) {
      console.error('Error deleting placement:', error);
      toast.error(error.response?.data?.message || 'Failed to delete placement data');
    }
  };

  const canEdit = (placement) => {
    return hasAnyRole(['admin', 'mentor']) && (isOwner(placement.createdBy._id) || user.role === 'admin');
  };

  const canDelete = (placement) => {
    return hasAnyRole(['admin', 'mentor']) && (isOwner(placement.createdBy._id) || user.role === 'admin');
  };

  if (loading && placements.length === 0) {
    return <LoadingSpinner text="Loading placement data..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Placement Data</h1>
          <p className="text-gray-600">View and manage placement statistics</p>
        </div>
        {hasAnyRole(['admin', 'mentor']) && (
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary"
          >
            Add Placement Data
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="form-label">Company</label>
            <input
              type="text"
              name="company"
              value={filters.company}
              onChange={handleFilterChange}
              placeholder="Filter by company"
              className="input-field"
            />
          </div>
          <div>
            <label className="form-label">Branch</label>
            <select
              name="branch"
              value={filters.branch}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Branches</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
              <option value="MECH">MECH</option>
              <option value="CIVIL">CIVIL</option>
              <option value="IT">IT</option>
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
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
              <option value="2020">2020</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => setFilters({ company: '', branch: '', year: '', page: 1, limit: 10 })}
              className="btn-secondary w-full"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        Showing {placements.length} of {pagination.total} results
      </div>

      {/* Placements Table */}
      <div className="card">
        {placements.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No placement data found</p>
            {hasAnyRole(['admin', 'mentor']) && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary mt-4"
              >
                Add First Placement Data
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Year
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Branch
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Package (LPA)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Offers
                  </th>
                  {hasAnyRole(['admin', 'mentor']) && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {placements.map((placement) => (
                  <tr key={placement._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {placement.companyName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {placement.year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {placement.branch}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {placement.role}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {placement.package}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {placement.totalOffers}
                    </td>
                    {hasAnyRole(['admin', 'mentor']) && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {canEdit(placement) && (
                            <button
                              onClick={() => setEditingPlacement(placement)}
                              className="text-primary-600 hover:text-primary-900"
                            >
                              Edit
                            </button>
                          )}
                          {canDelete(placement) && (
                            <button
                              onClick={() => setDeleteModal({ isOpen: true, placement })}
                              className="text-red-600 hover:text-red-900"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 bg-white border-t border-gray-200">
            <div className="text-sm text-gray-700">
              Page {pagination.currentPage} of {pagination.totalPages}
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

      {/* Forms and Modals */}
      <PlacementForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleCreatePlacement}
        title="Add Placement Data"
      />

      <PlacementForm
        isOpen={!!editingPlacement}
        onClose={() => setEditingPlacement(null)}
        onSubmit={handleEditPlacement}
        placement={editingPlacement}
        title="Edit Placement Data"
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, placement: null })}
        onConfirm={handleDeletePlacement}
        title="Delete Placement Data"
        message={`Are you sure you want to delete placement data for ${deleteModal.placement?.companyName}?`}
        type="danger"
        confirmText="Delete"
      />
    </div>
  );
};

export default Placements;
