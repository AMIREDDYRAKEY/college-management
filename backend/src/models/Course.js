import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    courseId: { type: String, required: true, trim: true, uppercase: true, unique: true, match: /^[A-Z0-9_-]{3,20}$/ },
    courseName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    department: { type: String, required: true, trim: true, maxlength: 100 },
    duration: { type: String, required: true, trim: true, maxlength: 50 },
    credits: { type: Number, required: true, min: 1, max: 200, validate: { validator: Number.isInteger, message: 'Credits must be a whole number.' } },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Course = mongoose.model('Course', courseSchema);
