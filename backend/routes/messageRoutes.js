import { Router } from 'express';
import {
  getConversations,
  getConversationMessages,
  sendMessage,
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/conversations', getConversations);
router.get('/conversation/:conversationKey', getConversationMessages);
router.post('/', sendMessage);

export default router;
