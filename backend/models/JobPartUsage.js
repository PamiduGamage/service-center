import mongoose from 'mongoose';

const jobPartUsageSchema = new mongoose.Schema(
  {
    jobCardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobCard',
      required: [true, 'Job card ID is required'],
    },
    partId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SparePart',
      required: [true, 'Part ID is required'],
    },
    quantityUsed: {
      type: Number,
      required: [true, 'Quantity used is required'],
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price is required'],
    },
  },
  { timestamps: true }
);

// Calculate total price before saving
jobPartUsageSchema.pre('save', function (next) {
  this.totalPrice = this.quantityUsed * this.unitPrice;
  next();
});

export default mongoose.model('JobPartUsage', jobPartUsageSchema);
