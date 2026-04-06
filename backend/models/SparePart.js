import mongoose from 'mongoose';

const sparePartSchema = new mongoose.Schema(
  {
    partCode: {
      type: String,
      required: [true, 'Part code is required'],
      unique: true,
      uppercase: true,
    },
    partName: {
      type: String,
      required: [true, 'Part name is required'],
    },
    description: String,
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      default: 0,
    },
    reorderLevel: {
      type: Number,
      required: [true, 'Reorder level is required'],
    },
    supplier: {
      name: String,
      contactPerson: String,
      phone: String,
      email: String,
    },
    category: String,
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Index for search
sparePartSchema.index({ partCode: 'text', partName: 'text' });

// Virtual for low stock detection
sparePartSchema.virtual('isLowStock').get(function () {
  return this.quantity <= this.reorderLevel;
});

export default mongoose.model('SparePart', sparePartSchema);
