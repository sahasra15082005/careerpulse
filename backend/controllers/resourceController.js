const Resource = require('../models/Resource');
const { validationResult } = require('express-validator');

// @desc    Get all resources with optional filters
// @route   GET /api/resources
// @access  Public
const getResources = async (req, res) => {
  try {
    const { company, category, search, page = 1, limit = 10 } = req.query;
    
    // Build filter object
    const filter = {};
    if (company) filter.companyName = { $regex: company, $options: 'i' };
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const resources = await Resource.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Resource.countDocuments(filter);

    res.json({
      resources,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get resources error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get resource statistics
// @route   GET /api/resources/stats
// @access  Public
const getResourceStats = async (req, res) => {
  try {
    // Company-wise resource count
    const companyStats = await Resource.aggregate([
      {
        $group: {
          _id: '$companyName',
          count: { $sum: 1 },
          categories: { $addToSet: '$category' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Category-wise distribution
    const categoryStats = await Resource.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Difficulty distribution
    const difficultyStats = await Resource.aggregate([
      {
        $group: {
          _id: '$difficulty',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      companyStats,
      categoryStats,
      difficultyStats
    });
  } catch (error) {
    console.error('Get resource stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single resource
// @route   GET /api/resources/:id
// @access  Public
const getResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('createdBy', 'name email role');

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    res.json(resource);
  } catch (error) {
    console.error('Get resource error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new resource
// @route   POST /api/resources
// @access  Private (Admin/Mentor only)
const createResource = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const resource = new Resource({
      ...req.body,
      createdBy: req.user._id
    });

    const savedResource = await resource.save();
    const populatedResource = await Resource.findById(savedResource._id)
      .populate('createdBy', 'name email role');

    res.status(201).json(populatedResource);
  } catch (error) {
    console.error('Create resource error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private (Owner/Admin only)
const updateResource = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const updatedResource = await Resource.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email role');

    if (!updatedResource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    res.json(updatedResource);
  } catch (error) {
    console.error('Update resource error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private (Owner/Admin only)
const deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Check if the user is the owner of the resource or an admin
    if (resource.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this resource' });
    }

    await Resource.findByIdAndDelete(req.params.id);

    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getResources,
  getResourceStats,
  getResource,
  createResource,
  updateResource,
  deleteResource
};
