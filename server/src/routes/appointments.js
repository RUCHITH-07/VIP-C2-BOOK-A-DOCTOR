import express from 'express';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Private/Patient
router.post('/', protect, authorize('patient'), async (req, res) => {
  const { doctor, date, timeSlot } = req.body;

  if (!doctor || !date || !timeSlot) {
    return res.status(400).json({ message: 'Please provide doctor ID, date, and time slot' });
  }

  try {
    // Check if the doctor exists and has role doctor
    const doctorUser = await User.findById(doctor);
    if (!doctorUser || doctorUser.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check if the slot is already booked for this doctor on this date and is not cancelled
    const existingAppointment = await Appointment.findOne({
      doctor,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'This slot has already been booked' });
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor,
      date,
      timeSlot,
      status: 'pending',
    });

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get logged-in patient's appointments
// @route   GET /api/appointments/patient
// @access  Private/Patient
router.get('/patient', protect, authorize('patient'), async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate({
        path: 'doctor',
        select: 'name email',
      })
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get logged-in doctor's appointments
// @route   GET /api/appointments/doctor
// @access  Private/Doctor
router.get('/doctor', protect, authorize('doctor'), async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctor: req.user._id })
      .populate({
        path: 'patient',
        select: 'name email',
      })
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update appointment status (Approve / Cancel)
// @route   PUT /api/appointments/:id/status
// @access  Private
router.put('/:id/status', protect, async (req, res) => {
  const { status } = req.body;

  if (!['approved', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status update. Must be approved or cancelled' });
  }

  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const isPatient = appointment.patient.toString() === req.user._id.toString();
    const isDoctor = appointment.doctor.toString() === req.user._id.toString();

    if (!isPatient && !isDoctor) {
      return res.status(403).json({ message: 'Not authorized to modify this appointment' });
    }

    // Patients can only cancel appointments. Doctors can approve or cancel.
    if (isPatient && status !== 'cancelled') {
      return res.status(400).json({ message: 'Patients can only cancel appointments' });
    }

    appointment.status = status;
    await appointment.save();

    res.json({
      message: `Appointment ${status} successfully`,
      appointment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
