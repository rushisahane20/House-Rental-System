import { Router } from 'express';
import {
  createPaymentOrder,
  verifyPayment,
  recordPaymentFailure,
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorize('tenant'));

router.post('/create-order', createPaymentOrder);
router.post('/verify', verifyPayment);
router.post('/failure', recordPaymentFailure);

export default router;
