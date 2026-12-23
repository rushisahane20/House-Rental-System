import { Router } from 'express';
import {
  getOwnerDashboard,
  getOwnerBookingRequests,
  acceptBookingRequest,
  rejectBookingRequest,
  getOwnerRentals,
  getOwnerProfile,
  updateOwnerProfile,
  changeOwnerPassword,
} from '../controllers/ownerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect, authorize('owner'));

router.get('/dashboard', getOwnerDashboard);
router.get('/booking-requests', getOwnerBookingRequests);
router.put('/bookings/:id/accept', acceptBookingRequest);
router.put('/bookings/:id/reject', rejectBookingRequest);
router.get('/rentals', getOwnerRentals);
router.get('/profile', getOwnerProfile);
router.put('/profile', upload.single('profileImage'), updateOwnerProfile);
router.post('/change-password', changeOwnerPassword);

export default router;
