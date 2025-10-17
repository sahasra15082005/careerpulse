import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ConfirmModal from '../common/ConfirmModal';

const PlacementForm = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  placement = null, 
  title = 'Add Placement Data' 
}) => {
  const { user } = useAuth();
  
  // Predefined lists for branches and roles
  const branches = [
    'CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'AE', 'IE', 'BT', 'CHE', 'MT', 'PH', 'CH'
  ];
  
  const roles = [
    'Software Engineer', 'Software Developer', 'Full Stack Developer', 'Frontend Developer', 
    'Backend Developer', 'Data Scientist', 'Data Analyst', 'Machine Learning Engineer', 
    'DevOps Engineer', 'Cloud Engineer', 'Cybersecurity Analyst', 'Network Engineer', 
    'Database Administrator', 'System Administrator', 'Product Manager', 'Project Manager',
    'Business Analyst', 'Quality Assurance Engineer', 'Test Engineer', 'UI/UX Designer',
    'Mobile App Developer', 'Game Developer', 'Embedded Systems Engineer', 'Research Scientist'
  ];
  
  const [formData, setFormData] = useState({
    companyName: '',
    year: new Date().getFullYear(),
    branch: '',
    role: '',
    package: '',
    description: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (placement) {
      setFormData({
        companyName: placement.companyName || '',
        year: placement.year || new Date().getFullYear(),
        branch: placement.branch || '',
        role: placement.role || '',
        package: placement.package || '',
        description: placement.description || ''
      });
    } else {
      setFormData({
        companyName: '',
        year: new Date().getFullYear(),
        branch: user?.branch || '',
        role: '',
        package: '',
        description: ''
      });
    }
  }, [placement, user, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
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

    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    if (!formData.year || formData.year < 2020 || formData.year > new Date().getFullYear() + 1) {
      newErrors.year = 'Please enter a valid year';
    }

    if (!formData.branch.trim()) {
      newErrors.branch = 'Branch is required';
    }

    if (!formData.role.trim()) {
      newErrors.role = 'Role is required';
    }

    if (!formData.package || formData.package <= 0) {
      newErrors.package = 'Package must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      await onSubmit({
        ...formData,
        year: parseInt(formData.year),
        package: parseFloat(formData.package)
      });
      onClose();
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        ></div>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 className="text-lg font-semibold mb-4">{title}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="form-label">Company Name *</label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    className={`input-field ${errors.companyName ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Enter company name"
                  />
                  {errors.companyName && (
                    <p className="form-error">{errors.companyName}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Year *</label>
                    <input
                      type="number"
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      min="2020"
                      max={new Date().getFullYear() + 1}
                      className={`input-field ${errors.year ? 'border-red-500 focus:ring-red-500' : ''}`}
                    />
                    {errors.year && (
                      <p className="form-error">{errors.year}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">Branch *</label>
                    <select
                      name="branch"
                      value={formData.branch}
                      onChange={handleChange}
                      className={`input-field ${errors.branch ? 'border-red-500 focus:ring-red-500' : ''}`}
                    >
                      <option value="">Select Branch</option>
                      {branches.map((branch) => (
                        <option key={branch} value={branch}>
                          {branch}
                        </option>
                      ))}
                    </select>
                    {errors.branch && (
                      <p className="form-error">{errors.branch}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="form-label">Role *</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className={`input-field ${errors.role ? 'border-red-500 focus:ring-red-500' : ''}`}
                  >
                    <option value="">Select Role</option>
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                  {errors.role && (
                    <p className="form-error">{errors.role}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">Package (LPA) *</label>
                  <input
                    type="number"
                    name="package"
                    value={formData.package}
                    onChange={handleChange}
                    step="0.1"
                    min="0"
                    className={`input-field ${errors.package ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="0.0"
                  />
                  {errors.package && (
                    <p className="form-error">{errors.package}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    className="input-field"
                    placeholder="Additional details about the placement..."
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary sm:ml-3 sm:w-auto"
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary mt-3 sm:mt-0 sm:w-auto"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PlacementForm;
