import { timingSafeEqual } from 'crypto';

// Shared by api/v1/reviews.js and server/index.js. The repo is public, so there are no
// built-in fallback tokens: admin is disabled until REVIEWS_ADMIN_TOKEN is set to a real value.
export function isValidAdminToken(token) {
  const configured = process.env.REVIEWS_ADMIN_TOKEN;
  if (!configured || configured === 'change-me' || typeof token !== 'string') return false;
  const given = Buffer.from(token.trim());
  const expected = Buffer.from(configured);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export function adminTokenFrom(req) {
  return req.headers['x-admin-token'];
}
