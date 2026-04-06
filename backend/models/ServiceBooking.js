import mongoose from 'mongoose';

const serviceBookingSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle ID is required'],
    },
    bookingDate: {
      type: Date,
      required: [true, 'Booking date is required'],
    },
    serviceType: {
      type: String,
      required: [true, 'Service type is required'],
    },
    bookingNumber: {
      type: String,
      unique: true,
      required: true,
    },
    description: String,
    mileage: Number,
    estimatedCost: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'PROCESS', 'CANCELLED', 'COMPLETED'],
      default: 'PENDING',
    },
    advisorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    cancelReason: String,
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    cancelledAt: Date,
  },
  { timestamps: true }
);

// Auto-generate booking number like 'W123' when new
serviceBookingSchema.pre('validate', async function (next) {
  if (!this.isNew) return next();

  const Model = this.constructor;

  // Try to generate a unique bookingNumber
  const gen = () => `W${Math.floor(Math.random() * 900 + 100)}`; // W100 - W999

  let attempts = 0;
  let candidate = gen();
  while (attempts < 1000) {
    // check uniqueness
    // eslint-disable-next-line no-await-in-loop
    const exists = await Model.findOne({ bookingNumber: candidate });
    if (!exists) break;
    candidate = gen();
    attempts += 1;
  }

  this.bookingNumber = candidate;
  next();
});

export default mongoose.model('ServiceBooking', serviceBookingSchema);
