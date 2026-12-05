export function sendSuccess(res, data, { statusCode = 200, message = 'Request completed.', meta } = {}) {
  const body = { success: true, data, message };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
}
