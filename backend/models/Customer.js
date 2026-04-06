import mongoose from 'mongoose';
import { NAME_REGEX, PHONE_REGEX } from '../utils/fieldRules.js';

const customerSchema = new mongoose.Schema(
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
      lowercase: true,
      match: [/.+@.+\..+/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [PHONE_REGEX, 'Phone number must be exactly 10 digits'],
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

// Index for search
customerSchema.index({ firstName: 'text', lastName: 'text', email: 'text', phone: 'text' });

export default mongoose.model('Customer', customerSchema);
