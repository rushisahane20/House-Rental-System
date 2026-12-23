import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, authorize('tenant'), createBooking);
router.get('/my-bookings', protect, authorize('tenant'), getMyBookings);
router.get('/:id', protect, getBookingById);
router.put('/:id/cancel', protect, authorize('tenant'), cancelBooking);

export default router;
