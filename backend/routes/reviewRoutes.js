import { Router } from 'express';
import {
  getPropertyReviews,
  upsertPropertyReview,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/property/:propertyId', getPropertyReviews);
router.post(
  '/property/:propertyId',
  protect,
  authorize('tenant'),
  upsertPropertyReview
);
router.delete('/:id', protect, deleteReview);

export default router;
