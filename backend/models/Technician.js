import mongoose from 'mongoose';
import { NAME_REGEX, PHONE_REGEX } from '../utils/fieldRules.js';

const technicianSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      match: [NAME_REGEX, 'First name can contain letters only'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      match: [NAME_REGEX, 'Last name can contain letters only'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [/.+@.+\..+/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [PHONE_REGEX, 'Phone number must be exactly 10 digits'],
    },
    specialty: {
      type: String,
      required: [true, 'Specialty is required'],
      enum: {
        values: ['ENGINE', 'TRANSMISSION', 'ELECTRICAL', 'BODYWORK', 'GENERAL'],
        message: 'Invalid specialty',
      },
      default: 'GENERAL',
    },
    experience: {
      type: Number,
      required: [true, 'Experience is required'],
      min: [0, 'Experience cannot be negative'],
      default: 0,
    },
    certifications: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: {
        values: ['AVAILABLE', 'BUSY', 'ON_LEAVE'],
        message: 'Invalid status',
      },
      default: 'AVAILABLE',
    },
    assignedJobs: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Index for faster queries
technicianSchema.index({ email: 1 });
technicianSchema.index({ specialty: 1, isActive: 1 });

const Technician = mongoose.model('Technician', technicianSchema);

export default Technician;
