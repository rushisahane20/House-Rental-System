import { Router } from 'express';
import {
  getAllProperties,
  createProperty,
  getMyProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  updatePropertyStatus,
} from '../controllers/propertyController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', getAllProperties);
router.post(
  '/',
  protect,
  authorize('owner'),
  upload.array('images', 10),
  createProperty
);
router.get('/my-properties', protect, authorize('owner'), getMyProperties);
router.get('/:id', getPropertyById);
router.put(
  '/:id',
  protect,
  authorize('owner'),
  upload.array('images', 10),
  updateProperty
);
router.delete('/:id', protect, authorize('owner'), deleteProperty);
router.patch('/:id/status', protect, authorize('owner'), updatePropertyStatus);

export default router;
