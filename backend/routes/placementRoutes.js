const express = require('express');
const { body } = require('express-validator');
const { 
  getPlacements, 
  getPlacementStats, 
  getPlacement, 
  createPlacement, 
  updatePlacement, 
  deletePlacement 
} = require('../controllers/placementController');
const { protect, authorize, checkOwnership } = require('../middleware/auth');
const Placement = require('../models/Placement');

const router = express.Router();

// Validation rules for placement data
const placementValidation = [
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 100 })
    .withMessage('Company name cannot exceed 100 characters'),
  body('year')
    .isInt({ min: 2020, max: new Date().getFullYear() + 1 })
    .withMessage('Year must be between 2020 and next year'),
  body('branch')
    .trim()
    .notEmpty()
    .withMessage('Branch is required')
    .isLength({ max: 50 })
    .withMessage('Branch name cannot exceed 50 characters'),
  body('role')
    .trim()
    .notEmpty()
    .withMessage('Role is required')
    .isLength({ max: 100 })
    .withMessage('Role cannot exceed 100 characters'),
  body('package')
    .isFloat({ min: 0 })
    .withMessage('Package must be a positive number'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
];

// Public routes
router.get('/', getPlacements);
router.get('/stats', getPlacementStats);
router.get('/:id', getPlacement);

// Protected routes (Admin/Mentor only)
router.post('/', protect, authorize('admin', 'mentor'), placementValidation, createPlacement);

// Protected routes (Owner/Admin only)
router.put('/:id', protect, checkOwnership(Placement), placementValidation, updatePlacement);
router.delete('/:id', protect, checkOwnership(Placement), deletePlacement);

module.exports = router;
