import React, { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import PlacementChart from '../components/charts/PlacementChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    company: '',
    branch: '',
    year: ''
  });

  useEffect(() => {
    fetchStats();
  }, [filters]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      console.log('Fetching dashboard stats...');
      
      // Fetch placement data for all charts
      const placementsResponse = await authAPI.getPlacementsWithRoles(filters);
      
      console.log('Placements response:', placementsResponse.data);
      
      const placements = placementsResponse.data.placements || [];
      
      // Create all stats from placements data
      const companyStats = placements.reduce((acc, placement) => {
        const existingCompany = acc.find(item => item._id === placement.companyName);
        if (existingCompany) {
          existingCompany.count += 1;
        } else {
          acc.push({ _id: placement.companyName, count: 1 });
        }
        return acc;
      }, []);
      
      const yearStats = placements.reduce((acc, placement) => {
        const existingYear = acc.find(item => item._id === placement.year);
        if (existingYear) {
          existingYear.count += 1;
        } else {
          acc.push({ _id: placement.year, count: 1 });
        }
        return acc;
      }, []);
      
      const branchStats = placements.reduce((acc, placement) => {
        const existingBranch = acc.find(item => item._id === placement.branch);
        if (existingBranch) {
          existingBranch.count += 1;
        } else {
          acc.push({ _id: placement.branch, count: 1 });
        }
        return acc;
      }, []);
      
      const roleStats = placements.reduce((acc, placement) => {
        const existingRole = acc.find(item => item._id === placement.role);
        if (existingRole) {
          existingRole.count += 1;
        } else {
          acc.push({ _id: placement.role, count: 1 });
        }
        return acc;
      }, []);
      
      // Sort all stats by count
      companyStats.sort((a, b) => b.count - a.count);
      yearStats.sort((a, b) => a._id - b._id); // Sort years ascending
      branchStats.sort((a, b) => b.count - a.count);
      roleStats.sort((a, b) => b.count - a.count);
      
      console.log('Final stats:', { companyStats, yearStats, branchStats, roleStats });
      
      setStats({
        companyStats,
        yearStats,
        branchStats,
        roleStats
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      console.error('Error details:', error.response?.data);
      toast.error('Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const prepareChartData = (data, labelKey, valueKey, label = 'Value') => {
    return {
      labels: data.map(item => item[labelKey] || item._id),
      datasets: [
        {
          label: label,
          data: data.map(item => item[valueKey]),
          backgroundColor: [
            'rgba(59, 130, 246, 0.8)',
            'rgba(16, 185, 129, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(239, 68, 68, 0.8)',
            'rgba(139, 92, 246, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(6, 182, 212, 0.8)',
            'rgba(34, 197, 94, 0.8)',
          ],
          borderColor: [
            'rgba(59, 130, 246, 1)',
            'rgba(16, 185, 129, 1)',
            'rgba(245, 158, 11, 1)',
            'rgba(239, 68, 68, 1)',
            'rgba(139, 92, 246, 1)',
            'rgba(236, 72, 153, 1)',
            'rgba(6, 182, 212, 1)',
            'rgba(34, 197, 94, 1)',
          ],
          borderWidth: 1,
        },
      ],
    };
  };

  const prepareLineChartData = (data, labelKey, valueKey, label = 'Value') => {
    return {
      labels: data.map(item => item[labelKey] || item._id).sort(),
      datasets: [
        {
          label: label,
          data: data.map(item => item[valueKey]),
          borderColor: 'rgba(59, 130, 246, 1)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
      ],
    };
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No data available</p>
        <p className="text-sm text-gray-400 mt-2">
          Try adding some placement data or check your connection.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Placed students statistics and insights</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <input
              type="text"
              name="branch"
              value={filters.branch}
              onChange={handleFilterChange}
              placeholder="Filter by branch"
              className="input-field"
            />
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
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
              <option value="2020">2020</option>
            </select>
          </div>
        </div>
      </div>

      {/* Company Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Top Companies by Placed Students</h3>
          {stats.companyStats && stats.companyStats.length > 0 ? (
            <PlacementChart
              data={prepareChartData(stats.companyStats.slice(0, 8), '_id', 'count', 'Number of Placements')}
              type="bar"
            />
          ) : (
            <div className="flex items-center justify-center h-80 text-gray-500">
              <div className="text-center">
                <p>No company data available</p>
                <p className="text-sm">Add some placement records to see statistics</p>
              </div>
            </div>
          )}
        </div>

        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Year-wise Placed Students</h3>
          {stats.yearStats && stats.yearStats.length > 0 ? (
            <PlacementChart
              data={prepareChartData(stats.yearStats.slice(0, 8), '_id', 'count', 'Number of Placements')}
              type="bar"
            />
          ) : (
            <div className="flex items-center justify-center h-80 text-gray-500">
              <div className="text-center">
                <p>No year data available</p>
                <p className="text-sm">Add some placement records to see statistics</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Year-wise Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Year-wise Placement Trends</h3>
          {stats.yearStats && stats.yearStats.length > 0 ? (
            <PlacementChart
              data={prepareLineChartData(stats.yearStats, '_id', 'count', 'Number of Placements')}
              type="line"
            />
          ) : (
            <div className="flex items-center justify-center h-80 text-gray-500">
              <div className="text-center">
                <p>No year data available</p>
                <p className="text-sm">Add some placement records to see statistics</p>
              </div>
            </div>
          )}
        </div>

        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Branch-wise Placements</h3>
          {stats.branchStats && stats.branchStats.length > 0 ? (
            <PlacementChart
              data={prepareLineChartData(stats.branchStats, '_id', 'count', 'Number of Placements')}
              type="line"
            />
          ) : (
            <div className="flex items-center justify-center h-80 text-gray-500">
              <div className="text-center">
                <p>No branch data available</p>
                <p className="text-sm">Add some placement records to see statistics</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Branch and Role Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Branch-wise Distribution</h3>
          {stats.branchStats && stats.branchStats.length > 0 ? (
            <PlacementChart
              data={prepareChartData(stats.branchStats.slice(0, 6), '_id', 'count', 'Number of Placements')}
              type="doughnut"
            />
          ) : (
            <div className="flex items-center justify-center h-80 text-gray-500">
              <div className="text-center">
                <p>No branch data available</p>
                <p className="text-sm">Add some placement records to see statistics</p>
              </div>
            </div>
          )}
        </div>

        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Role Distribution</h3>
          {stats.roleStats && stats.roleStats.length > 0 ? (
            <PlacementChart
              data={prepareChartData(stats.roleStats.slice(0, 6), '_id', 'count', 'Number of Placements')}
              type="doughnut"
            />
          ) : (
            <div className="flex items-center justify-center h-80 text-gray-500">
              <div className="text-center">
                <p>No role data available</p>
                <p className="text-sm">Add some placement records to see statistics</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="stat-value text-primary-600">
            {stats.companyStats?.reduce((sum, item) => sum + item.count, 0) || 0}
          </div>
          <div className="stat-label">Total Placements</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-green-600">
            {stats.companyStats?.length || 0}
          </div>
          <div className="stat-label">Companies</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-blue-600">
            {stats.branchStats?.length || 0}
          </div>
          <div className="stat-label">Branches</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-purple-600">
            {stats.roleStats?.length || 0}
          </div>
          <div className="stat-label">Roles</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
