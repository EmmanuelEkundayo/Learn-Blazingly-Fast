import { readList, writeList } from '../_lib/store.js';
import { isValidAdminToken, adminTokenFrom } from '../_lib/admin.js';


function requireAdmin(req, res) {
  if (!isValidAdminToken(adminTokenFrom(req))) {
    res.status(401).json({ error: 'Invalid admin token' });
    return false;
  }
  return true;
}

function readReviews() {
  return readList('reviews');
}

function writeReviews(reviews) {
  return writeList('reviews', reviews);
}

function sanitizeString(value, maxLength = 200) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function sanitizeInt(value, max) {
  const n = parseInt(value, 10);
  if (Number.isNaN(n) || n < 0) return 0;
  return Math.min(n, max);
}

function reviewId(review) {
  return typeof review.id === 'string' ? review.id : review.submitted_at;
}


async function handle(req, res) {
  const { method } = req;
  const { id } = req.query;

  // ── Public: create a new review (pending approval) ─────────────────────
  if (method === 'POST') {
    const { name, review_text, occupation, concepts_seen_count, rating } = req.body || {};
    const cleaned = {
      name: sanitizeString(name, 100),
      occupation: sanitizeString(occupation, 100),
      review_text: sanitizeString(review_text, 2000),
      concepts_seen_count: sanitizeInt(concepts_seen_count, 9999),
      rating: Math.min(Math.max(sanitizeInt(rating, 5), 0), 5)
    };

    if (!cleaned.name || !cleaned.review_text) {
      return res.status(400).json({ error: 'name and review_text are required' });
    }

    const reviews = await readReviews();
    const submitted_at = new Date().toISOString();
    const nid = `r_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    reviews.push({ ...cleaned, id: nid, submitted_at, approved: false });
    await writeReviews(reviews);

    return res.status(201).json({
      message: 'Review saved. Awaiting approval.',
      status: 'success'
    });
  }

  // ── Public: list only approved reviews ─────────────────────────────────
  if (method === 'GET' && !id) {
    const reviews = await readReviews();
    const approved = reviews.filter(r => r.approved === true);
    const publicReviews = approved.map(r => ({
      id: reviewId(r),
      first_name: r.name ? r.name.split(' ')[0] : 'Anonymous',
      occupation: r.occupation,
      review_text: r.review_text,
      submitted_at: r.submitted_at,
      concepts_seen_count: r.concepts_seen_count || 0
    }));
    return res.status(200).json(publicReviews);
  }

  // ── Admin: list all reviews (pending + approved) ───────────────────────
  if (method === 'GET' && id === 'admin') {
    if (!requireAdmin(req, res)) return;
    const reviews = await readReviews();
    const all = reviews.map(r => ({
      id: reviewId(r),
      name: r.name,
      occupation: r.occupation || 'Learner',
      review_text: r.review_text,
      concepts_seen_count: r.concepts_seen_count || 0,
      rating: r.rating || 0,
      approved: r.approved === true,
      submitted_at: r.submitted_at
    }));
    return res.status(200).json(all);
  }

  // ── Admin: approve / unapprove a review ────────────────────────────────
  if (method === 'PATCH') {
    if (!requireAdmin(req, res)) return;
    const { approved } = req.body || {};
    const reviews = await readReviews();
    const target = reviews.find(r => reviewId(r) === id);
    if (!target) return res.status(404).json({ error: 'Review not found' });
    target.approved = approved === true;
    await writeReviews(reviews);
    return res.status(200).json({ message: approved ? 'Review approved' : 'Review unapproved', id, approved: target.approved });
  }

  // ── Admin: delete a review ─────────────────────────────────────────────
  if (method === 'DELETE') {
    if (!requireAdmin(req, res)) return;
    const reviews = await readReviews();
    const before = reviews.length;
    const remaining = reviews.filter(r => reviewId(r) !== id);
    if (remaining.length === before) return res.status(404).json({ error: 'Review not found' });
    await writeReviews(remaining);
    return res.status(200).json({ message: 'Review deleted', id });
  }

  res.setHeader('Allow', ['POST', 'GET', 'PATCH', 'DELETE']);
  return res.status(405).json({ error: `Method ${method} Not Allowed` });
}

export default async function handler(req, res) {
  try {
    return await handle(req, res);
  } catch (err) {
    console.error('Reviews API error:', err.message);
    return res.status(err.status === 503 ? 503 : 500).json({ error: err.status === 503 ? err.message : 'Internal error' });
  }
}
