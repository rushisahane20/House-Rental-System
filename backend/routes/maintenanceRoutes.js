import { Router } from 'express';
import {
  createMaintenanceRequest,
  getTenantMaintenanceRequests,
  getOwnerMaintenanceRequests,
  updateMaintenanceStatus,
} from '../controllers/maintenanceController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, authorize('tenant'), createMaintenanceRequest);
router.get('/tenant', protect, authorize('tenant'), getTenantMaintenanceRequests);
router.get('/owner', protect, authorize('owner'), getOwnerMaintenanceRequests);
router.patch(
  '/:id/status',
  protect,
  authorize('owner', 'admin'),
  updateMaintenanceStatus
);

export default router;
