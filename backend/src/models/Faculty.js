import mongoose from 'mongoose';

const facultySchema = new mongoose.Schema(
  {
    facultyId: { type: String, required: true, trim: true, uppercase: true, unique: true, match: /^[A-Z0-9_-]{3,20}$/ },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    department: { type: String, required: true, trim: true, maxlength: 100 },
    designation: { type: String, required: true, trim: true, maxlength: 100 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Faculty = mongoose.model('Faculty', facultySchema);
