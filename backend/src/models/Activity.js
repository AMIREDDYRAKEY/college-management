import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    action: { type: String, required: true, trim: true, maxlength: 120 },
    detail: { type: String, required: true, trim: true, maxlength: 500 },
    module: { type: String, required: true, trim: true, maxlength: 80 },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    actorName: { type: String, trim: true, maxlength: 80, default: 'System' },
  },
  { timestamps: true }
);

export const Activity = mongoose.model('Activity', activitySchema);
