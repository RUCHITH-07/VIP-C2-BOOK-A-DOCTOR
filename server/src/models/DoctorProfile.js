import mongoose from 'mongoose';

const doctorProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialty: {
      type: String,
      default: 'General Physician',
    },
    experience: {
      type: Number,
      default: 0,
    },
    fees: {
      type: Number,
      default: 0,
    },
    bio: {
      type: String,
      default: 'No biography provided yet.',
    },
    availableSlots: {
      type: [String],
      default: [
        'Monday 09:00 AM - 10:00 AM',
        'Monday 10:00 AM - 11:00 AM',
        'Wednesday 02:00 PM - 03:00 PM',
        'Friday 04:00 PM - 05:00 PM'
      ],
    },
  },
  {
    timestamps: true,
  }
);

const DoctorProfile = mongoose.model('DoctorProfile', doctorProfileSchema);
export default DoctorProfile;
