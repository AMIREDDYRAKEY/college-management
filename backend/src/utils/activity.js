import { Activity } from '../models/Activity.js';

export async function recordActivity({ action, detail, module, actor }) {
  try {
    await Activity.create({
      action,
      detail,
      module,
      actor: actor?._id || actor?.id || null,
      actorName: actor?.name || 'System',
    });
  } catch (error) {
    // Activity logging must not turn a successful business operation into a failed one.
    console.error('Activity logging failed:', error.message);
  }
}
