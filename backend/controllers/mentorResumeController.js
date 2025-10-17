const MentorResume = require('../models/MentorResume');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Get all mentor resumes
// @route   GET /api/mentor-resumes
// @access  Public
const getMentorResumes = async (req, res) => {
  try {
    console.log('Getting mentor resumes with query:', req.query);
    const { page = 1, limit = 10, search } = req.query;
    
    // Build filter object
    const filter = { isPublic: true };
    
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Test database connection
    const testCount = await MentorResume.countDocuments();
    console.log('Total resumes in database:', testCount);

    let query = MentorResume.find(filter)
      .populate('mentorId', 'name email branch year isPlaced placedCompany')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    if (search) {
      query = query.where({
        $or: [
          { description: { $regex: search, $options: 'i' } },
          { experience: { $regex: search, $options: 'i' } },
          { skills: { $regex: search, $options: 'i' } }
        ]
      });
    }

    const resumes = await query;
    const total = await MentorResume.countDocuments(filter);

    console.log('Found resumes:', resumes.length);
    console.log('Total count:', total);

    const response = {
      resumes: resumes || [],
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total: total || 0
    };

    console.log('Sending response:', response);
    res.json(response);
  } catch (error) {
    console.error('Get mentor resumes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single mentor resume
// @route   GET /api/mentor-resumes/:id
// @access  Public
const getMentorResume = async (req, res) => {
  try {
    const resume = await MentorResume.findById(req.params.id)
      .populate('mentorId', 'name email branch year isPlaced placedCompany');

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Only show public resumes to non-owners
    if (!resume.isPublic && req.user?._id.toString() !== resume.mentorId._id.toString()) {
      return res.status(403).json({ message: 'Resume is private' });
    }

    res.json(resume);
  } catch (error) {
    console.error('Get mentor resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user's own resume
// @route   GET /api/mentor-resumes/my-resume
// @access  Private (Mentor only)
const getMyResume = async (req, res) => {
  try {
    console.log('Getting my resume for user:', req.user._id, 'Role:', req.user.role);
    
    // Check if user is a mentor
    if (req.user.role !== 'mentor') {
      console.log('User is not a mentor, role:', req.user.role);
      return res.status(403).json({ message: 'Access denied. Mentor role required.' });
    }
    
    const resume = await MentorResume.findOne({ mentorId: req.user._id })
      .populate('mentorId', 'name email branch year isPlaced placedCompany');

    if (!resume) {
      console.log('No resume found for user:', req.user._id);
      return res.status(404).json({ message: 'No resume found' });
    }

    console.log('Found resume:', resume._id);
    res.json(resume);
  } catch (error) {
    console.error('Get my resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Upload mentor resume
// @route   POST /api/mentor-resumes
// @access  Private (Mentor only)
const uploadMentorResume = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Check if user already has a resume
    const existingResume = await MentorResume.findOne({ mentorId: req.user._id });
    if (existingResume) {
      return res.status(400).json({ message: 'Resume already exists. Please update or delete the existing one.' });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' });
    }

    const resumeData = {
      mentorId: req.user._id,
      resumeUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      description: req.body.description || '',
      skills: req.body.skills ? req.body.skills.split(',').map(skill => skill.trim()) : [],
      experience: req.body.experience || '',
      isPublic: req.body.isPublic !== 'false' // Default to true
    };

    const resume = new MentorResume(resumeData);
    const savedResume = await resume.save();
    const populatedResume = await MentorResume.findById(savedResume._id)
      .populate('mentorId', 'name email branch year isPlaced placedCompany');

    res.status(201).json(populatedResume);
  } catch (error) {
    console.error('Upload mentor resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update mentor resume
// @route   PUT /api/mentor-resumes/:id
// @access  Private (Owner only)
const updateMentorResume = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const updateData = {
      description: req.body.description || '',
      skills: req.body.skills ? req.body.skills.split(',').map(skill => skill.trim()) : [],
      experience: req.body.experience || '',
      isPublic: req.body.isPublic !== 'false'
    };

    // If new file is uploaded, update file information
    if (req.file) {
      updateData.resumeUrl = `/uploads/${req.file.filename}`;
      updateData.fileName = req.file.originalname;
      updateData.fileSize = req.file.size;
    }

    const updatedResume = await MentorResume.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('mentorId', 'name email branch year isPlaced placedCompany');

    if (!updatedResume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json(updatedResume);
  } catch (error) {
    console.error('Update mentor resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete mentor resume
// @route   DELETE /api/mentor-resumes/:id
// @access  Private (Owner only)
const deleteMentorResume = async (req, res) => {
  try {
    const resume = await MentorResume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Check if the user is the owner of the resume
    if (resume.mentorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this resume' });
    }

    await MentorResume.findByIdAndDelete(req.params.id);

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Delete mentor resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getMentorResumes,
  getMentorResume,
  getMyResume,
  uploadMentorResume,
  updateMentorResume,
  deleteMentorResume
};
