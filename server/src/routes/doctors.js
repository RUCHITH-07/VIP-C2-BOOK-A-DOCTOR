import express from 'express';
import DoctorProfile from '../models/DoctorProfile.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all doctors profiles (with user details)
// @route   GET /api/doctors
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Populate user object with name, email
    const doctors = await DoctorProfile.find().populate({
      path: 'user',
      select: 'name email role',
    });
    
    // Return only active doctor users
    const activeDoctors = doctors.filter(doc => doc.user && doc.user.role === 'doctor');
    res.json(activeDoctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get doctor profile by User ID
// @route   GET /api/doctors/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const doctor = await DoctorProfile.findOne({ user: req.params.id }).populate({
      path: 'user',
      select: 'name email',
    });

    if (doctor) {
      res.json(doctor);
    } else {
      res.status(404).json({ message: 'Doctor profile not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update doctor profile (for logged in doctor)
// @route   PUT /api/doctors/profile
// @access  Private/Doctor
router.put('/profile', protect, authorize('doctor'), async (req, res) => {
  try {
    const profile = await DoctorProfile.findOne({ user: req.user._id });

    if (profile) {
      profile.specialty = req.body.specialty || profile.specialty;
      profile.experience = req.body.experience !== undefined ? req.body.experience : profile.experience;
      profile.fees = req.body.fees !== undefined ? req.body.fees : profile.fees;
      profile.bio = req.body.bio || profile.bio;
      profile.availableSlots = req.body.availableSlots || profile.availableSlots;

      const updatedProfile = await profile.save();
      
      // Return profile with user populated
      const populatedProfile = await DoctorProfile.findById(updatedProfile._id).populate({
        path: 'user',
        select: 'name email',
      });

      res.json(populatedProfile);
    } else {
      // If profile doesn't exist for some reason, create it
      const newProfile = await DoctorProfile.create({
        user: req.user._id,
        specialty: req.body.specialty,
        experience: req.body.experience,
        fees: req.body.fees,
        bio: req.body.bio,
        availableSlots: req.body.availableSlots,
      });

      const populatedProfile = await DoctorProfile.findById(newProfile._id).populate({
        path: 'user',
        select: 'name email',
      });

      res.status(201).json(populatedProfile);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
