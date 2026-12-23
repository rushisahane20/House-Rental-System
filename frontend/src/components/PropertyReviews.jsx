import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  CheckCircle2,
  Trash2,
  Loader2,
  MessageSquarePlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchPropertyReviews,
  submitPropertyReview,
  deletePropertyReview,
} from '../services/reviewService';
import { resolveMediaUrl } from '../services/tenantService';
import './PropertyReviews.css';

function PropertyReviews({ propertyId }) {
  const { user, isAuthenticated, showNotification } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [breakdown, setBreakdown] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchPropertyReviews(propertyId);
      setReviews(data.reviews || []);
      setAverageRating(data.averageRating || 0);
      setReviewCount(data.reviewCount || 0);
      setBreakdown(data.breakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [propertyId]);

  useEffect(() => {
    if (propertyId) loadReviews();
  }, [propertyId, loadReviews]);

  const myExistingReview = reviews.find(
    (r) => String(r.tenant?._id) === String(user?.id)
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (comment.trim().length < 5) {
      showNotification('error', 'Review comment must be at least 5 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitPropertyReview(propertyId, {
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      showNotification('success', res.message || 'Review saved!');
      setTitle('');
      setComment('');
      await loadReviews();
    } catch (err) {
      showNotification('error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await deletePropertyReview(reviewId);
      showNotification('success', 'Review deleted.');
      await loadReviews();
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  return (
    <section className="details-card reviews-section" aria-labelledby="reviews-heading">
      <div className="reviews-header">
        <div>
          <h2 id="reviews-heading" className="details-card__title" style={{ marginBottom: '0.25rem' }}>
            Ratings &amp; Reviews
          </h2>
          <p className="reviews-sub">
            {reviewCount > 0
              ? `Based on ${reviewCount} tenant ${reviewCount === 1 ? 'review' : 'reviews'}`
              : 'Be the first tenant to review this property'}
          </p>
        </div>

        <div className="reviews-score-box">
          <strong>{averageRating > 0 ? averageRating.toFixed(1) : 'New'}</strong>
          <div className="reviews-stars" aria-label={`Average rating ${averageRating} out of 5`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={16}
                fill={star <= Math.round(averageRating) ? '#f59e0b' : 'none'}
                color={star <= Math.round(averageRating) ? '#f59e0b' : '#cbd5e1'}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Star Breakdown Bars */}
      {reviewCount > 0 && (
        <div className="reviews-bars">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = breakdown[star] || 0;
            const pct = reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0;
            return (
              <div key={star} className="reviews-bar-row">
                <span>{star} ★</span>
                <div className="reviews-bar-track">
                  <div className="reviews-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="reviews-bar-count">{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Write / Update Review Form (Tenants only) */}
      {isAuthenticated && user?.role === 'tenant' ? (
        <form className="review-form" onSubmit={handleSubmit}>
          <h3>
            <MessageSquarePlus size={17} aria-hidden="true" />
            {myExistingReview ? 'Update Your Review' : 'Write a Review'}
          </h3>

          <div className="review-star-picker" role="radiogroup" aria-label="Select star rating">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= (hoverRating || rating);
              return (
                <button
                  key={star}
                  type="button"
                  className="review-star-btn"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                >
                  <Star
                    size={24}
                    fill={active ? '#f59e0b' : 'none'}
                    color={active ? '#f59e0b' : '#94a3b8'}
                  />
                </button>
              );
            })}
            <span className="review-star-label">{rating} / 5</span>
          </div>

          <input
            type="text"
            className="review-input"
            placeholder="Review headline (optional, e.g. Great natural light & quiet neighborhood)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
          />

          <textarea
            className="review-textarea"
            rows={3}
            placeholder="Share your experience with the home, neighborhood, and landlord..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
          />

          <button
            type="submit"
            className="btn btn--accent"
            disabled={submitting}
          >
            {submitting && <Loader2 size={16} className="auth-spinner" aria-hidden="true" />}
            {myExistingReview ? 'Update Review' : 'Submit Review'}
          </button>
        </form>
      ) : !isAuthenticated ? (
        <p className="review-login-hint">
          <Link to="/login">Log in as a tenant</Link> to share a rating and review for this property.
        </p>
      ) : null}

      {/* Review List */}
      {loading ? (
        <p className="reviews-sub">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="reviews-empty">No reviews yet for this property.</p>
      ) : (
        <div className="reviews-list">
          {reviews.map((review) => {
            const avatar = resolveMediaUrl(review.tenant?.profileImage);
            const canDelete =
              user &&
              (String(review.tenant?._id) === String(user.id) ||
                user.role === 'admin');
            return (
              <article key={review._id} className="review-item">
                <div className="review-item__top">
                  <div className="review-item__author">
                    <span className="review-avatar">
                      {avatar ? (
                        <img src={avatar} alt={review.tenant?.name} />
                      ) : (
                        (review.tenant?.name || 'T').slice(0, 2).toUpperCase()
                      )}
                    </span>
                    <div>
                      <strong>{review.tenant?.name || 'Rentify Tenant'}</strong>
                      <div className="review-item__meta">
                        <time>
                          {new Date(review.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </time>
                        {review.isVerifiedStay && (
                          <span className="review-verified-pill">
                            <CheckCircle2 size={12} aria-hidden="true" />
                            Verified Stay
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="review-item__right">
                    <span className="review-item__rating">
                      <Star size={14} fill="#f59e0b" color="#f59e0b" aria-hidden="true" />
                      {review.rating.toFixed(1)}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        className="review-delete-btn"
                        onClick={() => handleDelete(review._id)}
                        aria-label="Delete review"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {review.title && <h4 className="review-item__title">{review.title}</h4>}
                <p className="review-item__comment">{review.comment}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default PropertyReviews;
