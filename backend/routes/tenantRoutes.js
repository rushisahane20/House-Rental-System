import { Router } from 'express';
import {
  getDashboard,
  getTenantBookings,
  getTenantFavourites,
  updateTenantProfile,
  changeTenantPassword,
} from '../controllers/tenantController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect, authorize('tenant'));

router.get('/dashboard', getDashboard);
router.get('/bookings', getTenantBookings);
router.get('/favourites', getTenantFavourites);
router.put('/profile', upload.single('profileImage'), updateTenantProfile);
router.post('/change-password', changeTenantPassword);

export default router;
