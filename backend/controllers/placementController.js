const Placement = require('../models/Placement');
const { validationResult } = require('express-validator');

// @desc    Get all placements with optional filters
// @route   GET /api/placements
// @access  Public
const getPlacements = async (req, res) => {
  try {
    const { company, branch, year, page = 1, limit = 10 } = req.query;
    
    // Build filter object
    const filter = {};
    if (company) filter.companyName = { $regex: company, $options: 'i' };
    if (branch) filter.branch = { $regex: branch, $options: 'i' };
    if (year) filter.year = parseInt(year);

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const placements = await Placement.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Placement.countDocuments(filter);

    res.json({
      placements,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get placements error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get placement statistics for charts
// @route   GET /api/placements/stats
// @access  Public
const getPlacementStats = async (req, res) => {
  try {
    const { company, branch, year } = req.query;
    
    // Build filter object
    const filter = {};
    if (company) filter.companyName = { $regex: company, $options: 'i' };
    if (branch) filter.branch = { $regex: branch, $options: 'i' };
    if (year) filter.year = parseInt(year);

    // Company-wise statistics
    const companyStats = await Placement.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$companyName',
          avgPackage: { $avg: '$package' },
          maxPackage: { $max: '$package' },
          minPackage: { $min: '$package' },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Year-wise trends
    const yearStats = await Placement.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$year',
          avgPackage: { $avg: '$package' },
          maxPackage: { $max: '$package' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Branch-wise statistics
    const branchStats = await Placement.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$branch',
          avgPackage: { $avg: '$package' },
          maxPackage: { $max: '$package' },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Role distribution
    const roleStats = await Placement.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$role',
          avgPackage: { $avg: '$package' },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      companyStats,
      yearStats,
      branchStats,
      roleStats
    });
  } catch (error) {
    console.error('Get placement stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single placement
// @route   GET /api/placements/:id
// @access  Public
const getPlacement = async (req, res) => {
  try {
    const placement = await Placement.findById(req.params.id)
      .populate('createdBy', 'name email role');

    if (!placement) {
      return res.status(404).json({ message: 'Placement data not found' });
    }

    res.json(placement);
  } catch (error) {
    console.error('Get placement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new placement data
// @route   POST /api/placements
// @access  Private (Admin/Mentor only)
const createPlacement = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const placement = new Placement({
      ...req.body,
      createdBy: req.user._id
    });

    const savedPlacement = await placement.save();
    const populatedPlacement = await Placement.findById(savedPlacement._id)
      .populate('createdBy', 'name email role');

    res.status(201).json(populatedPlacement);
  } catch (error) {
    console.error('Create placement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update placement data
// @route   PUT /api/placements/:id
// @access  Private (Owner/Admin only)
const updatePlacement = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const updatedPlacement = await Placement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email role');

    if (!updatedPlacement) {
      return res.status(404).json({ message: 'Placement data not found' });
    }

    res.json(updatedPlacement);
  } catch (error) {
    console.error('Update placement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete placement data
// @route   DELETE /api/placements/:id
// @access  Private (Owner/Admin only)
const deletePlacement = async (req, res) => {
  try {
    const placement = await Placement.findById(req.params.id);

    if (!placement) {
      return res.status(404).json({ message: 'Placement data not found' });
    }

    await Placement.findByIdAndDelete(req.params.id);

    res.json({ message: 'Placement data deleted successfully' });
  } catch (error) {
    console.error('Delete placement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getPlacements,
  getPlacementStats,
  getPlacement,
  createPlacement,
  updatePlacement,
  deletePlacement
};
