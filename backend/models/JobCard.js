import mongoose from 'mongoose';

const jobCardSchema = new mongoose.Schema(
  {
    jobCardNumber: {
      type: String,
      unique: true,
      required: true,
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceBooking',
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle ID is required'],
    },
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Technician',
    },
    status: {
      type: String,
      enum: ['PENDING', 'IN_PROGRESS', 'WAITING_PARTS', 'COMPLETED', 'CLOSED'],
      default: 'PENDING',
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    completionDate: Date,
    laborCost: {
      type: Number,
      default: 0,
    },
    notes: String,
    technicianNotes: [
      {
        note: String,
        addedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    partsUsed: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'JobPartUsage',
      },
    ],
  },
  { timestamps: true }
);

// Auto-generate job card number before validation so required checks pass
jobCardSchema.pre('validate', async function (next) {
  if (!this.isNew) return next();

  try {
    const count = await this.constructor.countDocuments();
    this.jobCardNumber = `JC-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;
    next();
  } catch (error) {
    next(error);
  }
});

export default mongoose.model('JobCard', jobCardSchema);
