import { Router } from 'express';
import {
  addFavourite,
  removeFavourite,
} from '../controllers/favouriteController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/:propertyId', addFavourite);
router.delete('/:propertyId', removeFavourite);

export default router;
