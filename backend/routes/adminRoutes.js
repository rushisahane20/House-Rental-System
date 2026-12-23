import { Router } from 'express';
import {
  getAdminDashboard,
  getAdminUsers,
  updateAdminUser,
  updateUserAccountStatus,
  deleteAdminUser,
  getAdminOwners,
  verifyAdminOwner,
  rejectAdminOwner,
  getAdminProperties,
  updateAdminProperty,
  approveAdminProperty,
  rejectAdminProperty,
  deleteAdminProperty,
  getAdminBookings,
  updateAdminBookingStatus,
  getAdminAnalytics,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/analytics', getAdminAnalytics);

// Users
router.get('/users', getAdminUsers);
router.put('/users/:id', updateAdminUser);
router.patch('/users/:id/status', updateUserAccountStatus);
router.delete('/users/:id', deleteAdminUser);

// Owners
router.get('/owners', getAdminOwners);
router.patch('/owners/:id/verify', verifyAdminOwner);
router.patch('/owners/:id/reject', rejectAdminOwner);
router.patch('/owners/:id/status', updateUserAccountStatus);

// Properties & Approvals
router.get('/properties', getAdminProperties);
router.put('/properties/:id', updateAdminProperty);
router.patch('/properties/:id/approve', approveAdminProperty);
router.patch('/properties/:id/reject', rejectAdminProperty);
router.delete('/properties/:id', deleteAdminProperty);

// Bookings
router.get('/bookings', getAdminBookings);
router.patch('/bookings/:id/status', updateAdminBookingStatus);

export default router;
