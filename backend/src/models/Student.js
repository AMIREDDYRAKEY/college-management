import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, trim: true, uppercase: true, unique: true, match: /^[A-Z0-9_-]{3,20}$/ },
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    mobile: { type: String, required: true, trim: true, match: /^\d{10}$/ },
    department: { type: String, required: true, trim: true, maxlength: 100 },
    course: { type: String, required: true, trim: true, maxlength: 120 },
    year: { type: String, required: true, enum: ['1st Year', '2nd Year', '3rd Year', '4th Year'] },
    gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
    dob: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Student = mongoose.model('Student', studentSchema);
