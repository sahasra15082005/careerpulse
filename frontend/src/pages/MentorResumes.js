import React, { useState, useEffect } from 'react';
import { mentorResumeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ResumeForm from '../components/mentor-resumes/ResumeForm';
import ConfirmModal from '../components/common/ConfirmModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const MentorResumes = () => {
  const { user, hasRole, isOwner } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [myResume, setMyResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingResume, setEditingResume] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, resume: null });
  const [filters, setFilters] = useState({
    search: '',
    page: 1,
    limit: 9
  });
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchResumes();
    if (hasRole && hasRole('mentor')) {
      console.log('User is a mentor, fetching my resume...');
      fetchMyResume();
    } else {
      console.log('User is not a mentor, role:', user?.role);
    }
  }, [filters, hasRole, user]);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      const response = await mentorResumeAPI.getMentorResumes(filters);
      console.log('API Response:', response.data); // Debug log
      setResumes(response.data.resumes || []);
      setPagination({
        totalPages: response.data.totalPages || 0,
        currentPage: response.data.currentPage || 1,
        total: response.data.total || 0
      });
    } catch (error) {
      console.error('Error fetching resumes:', error);
      console.error('Error details:', error.response?.data); // Debug log
      toast.error('Failed to fetch mentor resumes');
      setResumes([]);
      setPagination({ totalPages: 0, currentPage: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  };

  const fetchMyResume = async () => {
    try {
      console.log('Fetching my resume...');
      const response = await mentorResumeAPI.getMyResume();
      console.log('My resume response:', response.data);
      setMyResume(response.data);
    } catch (error) {
      console.error('Error fetching my resume:', error);
      console.error('Error details:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      if (error.response?.status === 404) {
        console.log('No resume found (404) - this is normal for new users');
        setMyResume(null);
      } else if (error.response?.status === 401) {
        console.log('Unauthorized (401) - authentication issue');
        toast.error('Please log in again');
      } else if (error.response?.status === 403) {
        console.log('Forbidden (403) - permission issue');
        toast.error('You do not have permission to access this');
      } else {
        console.log('Other error:', error.message);
        toast.error('Failed to fetch your resume');
      }
      setMyResume(null);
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

  const handleUploadResume = async (resumeData) => {
    try {
      const response = await mentorResumeAPI.uploadResume(resumeData);
      setMyResume(response.data);
      toast.success('Resume uploaded successfully');
      fetchResumes(); // Refresh public resumes
    } catch (error) {
      console.error('Error uploading resume:', error);
      toast.error(error.response?.data?.message || 'Failed to upload resume');
      throw error;
    }
  };

  const handleUpdateResume = async (resumeData) => {
    try {
      const response = await mentorResumeAPI.updateResume(editingResume._id, resumeData);
      setMyResume(response.data);
      toast.success('Resume updated successfully');
      setEditingResume(null);
      fetchResumes(); // Refresh public resumes
    } catch (error) {
      console.error('Error updating resume:', error);
      toast.error(error.response?.data?.message || 'Failed to update resume');
      throw error;
    }
  };

  const handleDeleteResume = async () => {
    try {
      await mentorResumeAPI.deleteResume(deleteModal.resume._id);
      setMyResume(null);
      toast.success('Resume deleted successfully');
      setDeleteModal({ isOpen: false, resume: null });
      fetchResumes(); // Refresh public resumes
    } catch (error) {
      console.error('Error deleting resume:', error);
      toast.error(error.response?.data?.message || 'Failed to delete resume');
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    try {
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    } catch (error) {
      console.error('Error formatting file size:', error);
      return 'Unknown size';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  if (loading && (!resumes || resumes.length === 0)) {
    return <LoadingSpinner text="Loading mentor resumes..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mentor Resumes</h1>
          <p className="text-gray-600">Browse resumes from placed seniors for reference</p>
        </div>
        {hasRole && hasRole('mentor') && !myResume && (
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary"
          >
            Upload My Resume
          </button>
        )}
      </div>

      {/* My Resume Section (for mentors) */}
      {hasRole && hasRole('mentor') && myResume && myResume._id && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">My Resume</h2>
            <div className="flex space-x-2">
              <button
                onClick={() => setEditingResume(myResume)}
                className="btn-secondary"
              >
                Edit
              </button>
              <button
                onClick={() => setDeleteModal({ isOpen: true, resume: myResume })}
                className="btn-danger"
              >
                Delete
              </button>
            </div>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center space-x-4">
              <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{myResume?.fileName || 'Unknown'}</h3>
                <p className="text-sm text-gray-500">
                  {formatFileSize(myResume?.fileSize || 0)} • Uploaded on {formatDate(myResume?.createdAt)}
                </p>
                {myResume?.description && (
                  <p className="text-sm text-gray-700 mt-2">{myResume.description}</p>
                )}
                {myResume?.skills && Array.isArray(myResume.skills) && myResume.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {myResume.skills.map((skill, index) => (
                      <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="text-right">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  myResume?.isPublic ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {myResume?.isPublic ? 'Public' : 'Private'}
                </span>
                {myResume?.resumeUrl && (
                  <a
                    href={`http://localhost:5000${myResume.resumeUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-2 text-primary-600 hover:text-primary-800 text-sm"
                  >
                    View Resume
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Search Resumes</h3>
        <div className="flex gap-4">
          <div className="flex-1">
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by skills, experience, or description..."
              className="input-field"
            />
          </div>
          <button
            onClick={() => setFilters({ search: '', page: 1, limit: 9 })}
            className="btn-secondary"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        Showing {resumes?.length || 0} of {pagination?.total || 0} public resumes
      </div>

      {/* Resumes Grid */}
      {!resumes || resumes.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <p className="text-gray-500">No public resumes found</p>
            {hasRole && hasRole('mentor') && !myResume && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary mt-4"
              >
                Upload Your Resume
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes?.map((resume) => (
            <div key={resume._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-3 mb-4">
                <svg className="w-10 h-10 text-red-500 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{resume.mentorId?.name || 'Unknown'}</h3>
                  <p className="text-sm text-gray-500">
                    {resume.mentorId?.branch || 'Unknown'} • Year {resume.mentorId?.year || 'Unknown'}
                  </p>
                  {resume.mentorId?.isPlaced && resume.mentorId?.placedCompany && (
                    <p className="text-sm text-green-600 font-medium">
                      Placed at {resume.mentorId.placedCompany}
                    </p>
                  )}
                </div>
              </div>

              {resume.description && (
                <p className="text-sm text-gray-700 mb-3 line-clamp-3">
                  {resume.description}
                </p>
              )}

              {resume.experience && (
                <p className="text-sm text-gray-600 mb-3">
                  <span className="font-medium">Experience:</span> {resume.experience}
                </p>
              )}

              {resume.skills && Array.isArray(resume.skills) && resume.skills.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {resume.skills.slice(0, 5).map((skill, index) => (
                    <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                      {skill}
                    </span>
                  ))}
                  {resume.skills.length > 5 && (
                    <span className="text-xs text-gray-500">+{resume.skills.length - 5} more</span>
                  )}
                </div>
              )}

              <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                <span className="text-xs text-gray-500">
                  Uploaded {formatDate(resume.createdAt)}
                </span>
                {resume?.resumeUrl && (
                  <a
                    href={`http://localhost:5000${resume.resumeUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-sm"
                  >
                    View Resume
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination?.totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-6 py-3 border border-gray-200 rounded-lg">
          <div className="text-sm text-gray-700">
            Page {pagination?.currentPage || 1} of {pagination?.totalPages || 1}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => handlePageChange((pagination?.currentPage || 1) - 1)}
              disabled={(pagination?.currentPage || 1) === 1}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange((pagination?.currentPage || 1) + 1)}
              disabled={(pagination?.currentPage || 1) === (pagination?.totalPages || 1)}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Forms and Modals */}
      <ResumeForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleUploadResume}
        title="Upload Resume"
      />

      <ResumeForm
        isOpen={!!editingResume}
        onClose={() => setEditingResume(null)}
        onSubmit={handleUpdateResume}
        resume={editingResume}
        title="Update Resume"
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, resume: null })}
        onConfirm={handleDeleteResume}
        title="Delete Resume"
        message="Are you sure you want to delete your resume? This action cannot be undone."
        type="danger"
        confirmText="Delete"
      />
    </div>
  );
};

export default MentorResumes;
