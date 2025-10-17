const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, password, role, branch, year } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
      branch,
      year
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        branch: user.branch,
        year: user.year,
        isNewUser: user.isNewUser,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        branch: user.branch,
        year: user.year,
        isPlaced: user.isPlaced,
        placedCompany: user.placedCompany,
        isNewUser: user.isNewUser,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, branch, year, isPlaced, placedCompany } = req.body;
    
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = name || user.name;
    user.branch = branch || user.branch;
    user.year = year || user.year;
    user.isPlaced = isPlaced !== undefined ? isPlaced : user.isPlaced;
    user.placedCompany = placedCompany || user.placedCompany;
    
    // Mark user as no longer new if they have completed their profile
    if (user.name && user.branch && user.year) {
      user.isNewUser = false;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      branch: updatedUser.branch,
      year: updatedUser.year,
      isPlaced: updatedUser.isPlaced,
      placedCompany: updatedUser.placedCompany,
      isNewUser: updatedUser.isNewUser,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get placed students
// @route   GET /api/auth/placed-students
// @access  Private
const getPlacedStudents = async (req, res) => {
  try {
    const { branch, year, page = 1, limit = 10 } = req.query;
    
    // Build filter object
    const filter = { 
      isPlaced: true,
      role: { $in: ['student', 'mentor'] } // Include both students and mentors who are placed
    };
    
    if (branch) {
      filter.branch = branch;
    }
    
    if (year) {
      filter.year = parseInt(year);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const placedStudents = await User.find(filter)
      .select('name branch year placedCompany createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      placedStudents,
      total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    console.error('Get placed students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get placements with role information
// @route   GET /api/auth/placements-with-roles
// @access  Private
const getPlacementsWithRoles = async (req, res) => {
  try {
    const { branch, year, page = 1, limit = 10 } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (branch) {
      filter.branch = branch;
    }
    
    if (year) {
      filter.year = parseInt(year);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const Placement = require('../models/Placement');
    const placements = await Placement.find(filter)
      .populate('createdBy', 'name branch year')
      .select('companyName year branch role package description createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Placement.countDocuments(filter);

    res.json({
      placements,
      total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    console.error('Get placements with roles error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get placed students statistics
// @route   GET /api/auth/placed-students/stats
// @access  Private
const getPlacedStudentsStats = async (req, res) => {
  try {
    const { branch, year } = req.query;
    
    // Build filter object
    const filter = { 
      isPlaced: true,
      role: { $in: ['student', 'mentor'] }
    };
    
    if (branch) {
      filter.branch = branch;
    }
    
    if (year) {
      filter.year = parseInt(year);
    }

    // Company-wise statistics
    const companyStats = await User.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$placedCompany',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Year-wise trends
    const yearStats = await User.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$year',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Branch-wise statistics
    const branchStats = await User.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$branch',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Role distribution
    const roleStats = await User.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$role',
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
    console.error('Get placed students stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  getPlacedStudents,
  getPlacedStudentsStats,
  getPlacementsWithRoles
};
