import { AppError } from './AppError.js';

export function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function getPagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

export function paginationMeta(total, page, limit) {
  return {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    hasNextPage: page * limit < total,
    hasPreviousPage: page > 1,
  };
}

export function objectIdOrThrow(value, label = 'Record') {
  if (!/^[a-f\d]{24}$/i.test(String(value || ''))) {
    throw new AppError(400, `${label} ID is invalid.`, 'INVALID_ID');
  }
  return value;
}
