import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    date: { type: Date, required: true },
    status: { type: String, required: true, enum: ['Present', 'Absent'] },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    markedByName: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

attendanceSchema.index({ student: 1, date: 1 }, { unique: true });

export const Attendance = mongoose.model('Attendance', attendanceSchema);
