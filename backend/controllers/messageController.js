import Message from '../models/Message.js';
import Property from '../models/Property.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const buildConversationKey = (propertyId, userA, userB) => {
  const sorted = [String(userA), String(userB)].sort();
  return `${propertyId}_${sorted[0]}_${sorted[1]}`;
};

const resolveProperty = async (propertyId) => {
  const strId = String(propertyId || '').trim();
  if (OBJECT_ID_REGEX.test(strId)) {
    const byId = await Property.findById(strId);
    if (byId) return byId;
  }
  const num = Number(strId);
  if (!Number.isNaN(num)) {
    return Property.findOne({ externalId: num });
  }
  return null;
};

export const getConversations = async (req, res, next) => {
  try {
    const myId = req.user._id.toString();

    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate('property', 'title location image externalId')
      .populate('sender', 'name email role profileImage')
      .populate('receiver', 'name email role profileImage')
      .sort({ createdAt: -1 });

    const map = new Map();

    for (const msg of messages) {
      const key = msg.conversationKey;
      const isMine = msg.sender?._id?.toString() === myId;
      const otherUser = isMine ? msg.receiver : msg.sender;

      if (!map.has(key)) {
        map.set(key, {
          conversationKey: key,
          property: msg.property,
          otherUser,
          lastMessage: msg.text,
          lastMessageAt: msg.createdAt,
          unreadCount: 0,
        });
      }

      if (!isMine && !msg.isRead) {
        map.get(key).unreadCount += 1;
      }
    }

    return res.status(200).json({
      success: true,
      conversations: Array.from(map.values()),
    });
  } catch (error) {
    return next(error);
  }
};

export const getConversationMessages = async (req, res, next) => {
  try {
    const { conversationKey } = req.params;
    const myId = req.user._id.toString();

    if (!conversationKey || !conversationKey.includes(myId)) {
      const error = new Error('Not authorized to access this conversation.');
      error.statusCode = 403;
      return next(error);
    }

    await Message.updateMany(
      { conversationKey, receiver: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    const messages = await Message.find({ conversationKey })
      .populate('sender', 'name role profileImage')
      .populate('receiver', 'name role profileImage')
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    return next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { propertyId, receiverId, text = '' } = req.body;
    const trimmedText = String(text).trim();

    if (!trimmedText) {
      const error = new Error('Message text is required.');
      error.statusCode = 400;
      return next(error);
    }

    const property = await resolveProperty(propertyId);
    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    const targetReceiverId = receiverId || property.owner?.toString();
    if (!targetReceiverId || !OBJECT_ID_REGEX.test(String(targetReceiverId))) {
      const error = new Error(
        'This catalog property does not have an assigned owner account yet.'
      );
      error.statusCode = 400;
      return next(error);
    }

    if (String(targetReceiverId) === req.user._id.toString()) {
      const error = new Error('You cannot send a message to yourself.');
      error.statusCode = 400;
      return next(error);
    }

    const receiver = await User.findById(targetReceiverId).select('_id name');
    if (!receiver) {
      const error = new Error('Recipient user not found.');
      error.statusCode = 404;
      return next(error);
    }

    const conversationKey = buildConversationKey(
      property._id,
      req.user._id,
      receiver._id
    );

    const created = await Message.create({
      conversationKey,
      property: property._id,
      sender: req.user._id,
      receiver: receiver._id,
      text: trimmedText,
    });

    await Notification.create({
      user: receiver._id,
      type: 'general',
      title: `New message from ${req.user.name}`,
      message: `${trimmedText.slice(0, 90)}${trimmedText.length > 90 ? '...' : ''}`,
    });

    const populated = await Message.findById(created._id)
      .populate('sender', 'name role profileImage')
      .populate('receiver', 'name role profileImage')
      .populate('property', 'title location image externalId');

    return res.status(201).json({
      success: true,
      conversationKey,
      message: populated,
    });
  } catch (error) {
    return next(error);
  }
};
