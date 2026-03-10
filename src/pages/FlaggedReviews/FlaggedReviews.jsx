import { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card/Card';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Loader from '../../components/common/Loader/Loader';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import reviewService from '../../services/reviewService';
import { formatDate } from '../../utils/helpers';
import styles from './FlaggedReviews.module.css';

function StarRating({ rating }) {
  return (
    <span className={styles.reviewStars}>
      {[1, 2, 3, 4, 5].map((s) => (
        <svg
          key={s}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill={s <= rating ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </span>
  );
}

export default function FlaggedReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchFlagged = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await reviewService.getFlagged();
      const d = res?.data || res;
      setReviews(d?.reviews?.data || d?.reviews || d?.data || []);
    } catch (err) {
      setReviews([]);
      setError(err?.message || 'Failed to load flagged reviews');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFlagged();
  }, [fetchFlagged]);

  const handleResolve = async (uuid) => {
    try {
      setActionLoading(uuid);
      await reviewService.resolve(uuid);
      fetchFlagged();
    } catch (err) {
      setError(err?.message || 'Failed to resolve review');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDismiss = async (uuid) => {
    try {
      setActionLoading(uuid);
      await reviewService.dismiss(uuid);
      fetchFlagged();
    } catch (err) {
      setError(err?.message || 'Failed to dismiss review');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (uuid) => {
    if (!window.confirm('Are you sure you want to delete this review? This will also recalculate the vet rating.')) return;
    try {
      setActionLoading(uuid);
      await reviewService.destroy(uuid);
      fetchFlagged();
    } catch (err) {
      setError(err?.message || 'Failed to delete review');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <Loader fullPage />;

  return (
    <div className={styles.page}>
      {error && <div className={styles.error}>{error}</div>}
      <Card title={`Flagged Reviews (${reviews.length})`}>
        {reviews.length === 0 ? (
          <EmptyState
            icon="reports"
            title="No flagged reviews"
            description="Reviews flagged for moderation will appear here."
          />
        ) : (
          reviews.map((review) => (
            <div key={review.uuid || review.id} className={styles.reviewItem}>
              <div className={styles.reviewTop}>
                <span className={styles.reviewUser}>
                  {review.user?.name || 'User'} → {review.vet?.name || review.vet_profile?.user?.name || 'Vet'}
                </span>
                <span className={styles.reviewDate}>{formatDate(review.created_at)}</span>
              </div>
              <StarRating rating={review.rating} />
              {review.comment && <p className={styles.reviewComment}>{review.comment}</p>}
              {review.flag_reason && (
                <p className={styles.flagReason}>Flag reason: {review.flag_reason}</p>
              )}
              <div className={styles.actions}>
                <Badge variant="danger">Flagged</Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleResolve(review.uuid)}
                  disabled={actionLoading === review.uuid}
                >
                  Resolve
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDismiss(review.uuid)}
                  disabled={actionLoading === review.uuid}
                >
                  Dismiss
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(review.uuid)}
                  disabled={actionLoading === review.uuid}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
