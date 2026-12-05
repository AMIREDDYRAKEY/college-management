import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 0.01 },
    method: { type: String, required: true, trim: true, maxlength: 100 },
    note: { type: String, trim: true, maxlength: 500, default: '' },
    reference: { type: String, required: true, trim: true },
    paidAt: { type: Date, default: Date.now },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { _id: true }
);

const feeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    totalAmount: { type: Number, required: true, min: 1, max: 1000000 },
    paidAmount: { type: Number, required: true, default: 0, min: 0 },
    dueDate: { type: Date, required: true },
    status: { type: String, required: true, enum: ['Pending', 'Partial', 'Paid'], default: 'Pending' },
    payments: { type: [paymentSchema], default: [] },
  },
  { timestamps: true }
);

feeSchema.index({ student: 1, dueDate: -1 });

export const Fee = mongoose.model('Fee', feeSchema);
