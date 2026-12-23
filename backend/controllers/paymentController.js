import crypto from 'crypto';
import Razorpay from 'razorpay';
import env from '../config/env.js';
import Booking from '../models/Booking.js';
import Notification from '../models/Notification.js';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const getRazorpayInstance = () => {
  if (!env.razorpayKeyId || !env.razorpayKeySecret) {
    const error = new Error(
      'Razorpay credentials are not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.'
    );
    error.statusCode = 500;
    throw error;
  }

  return new Razorpay({
    key_id: env.razorpayKeyId,
    key_secret: env.razorpayKeySecret,
  });
};

export const createPaymentOrder = async (req, res, next) => {
  try {
    const { bookingId } = req.body;
    if (!bookingId || !OBJECT_ID_REGEX.test(String(bookingId))) {
      const error = new Error('Valid booking ID is required.');
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findById(bookingId).populate('property');
    if (!booking) {
      const error = new Error('Booking not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (booking.tenant.toString() !== req.user._id.toString()) {
      const error = new Error('Not authorized to pay for this booking.');
      error.statusCode = 403;
      return next(error);
    }

    if (booking.status !== 'Confirmed') {
      const error = new Error(
        'Payment can only be initiated after the property owner confirms the booking.'
      );
      error.statusCode = 400;
      return next(error);
    }

    if (booking.paymentStatus === 'Paid') {
      const error = new Error('This booking has already been paid.');
      error.statusCode = 400;
      return next(error);
    }

    const payableAmount =
      booking.payableNow && booking.payableNow > 0
        ? booking.payableNow
        : booking.monthlyRent + (booking.securityDeposit || 0);
    const amountInPaise = Math.round(payableAmount * 100);

    const razorpay = getRazorpayInstance();
    let order;
    try {
      order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: booking.bookingCode,
        notes: {
          bookingId: booking._id.toString(),
          bookingCode: booking.bookingCode,
          tenantId: req.user._id.toString(),
          propertyTitle: booking.property?.title || '',
        },
      });
    } catch (rpError) {
      const error = new Error(
        rpError?.error?.description ||
          'Unable to create Razorpay order. Verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.'
      );
      error.statusCode = 502;
      return next(error);
    }

    booking.razorpayOrderId = order.id;
    booking.paymentFailureReason = '';
    await booking.save();

    return res.status(200).json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
      },
      keyId: env.razorpayKeyId,
      payableAmount,
      bookingCode: booking.bookingCode,
    });
  } catch (error) {
    return next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const {
      bookingId,
      razorpay_order_id: razorpayOrderId = '',
      razorpay_payment_id: razorpayPaymentId = '',
      razorpay_signature: razorpaySignature = '',
    } = req.body;

    if (
      !bookingId ||
      !OBJECT_ID_REGEX.test(String(bookingId)) ||
      !razorpayOrderId ||
      !razorpayPaymentId ||
      !razorpaySignature
    ) {
      const error = new Error(
        'Booking ID, order ID, payment ID, and signature are required for verification.'
      );
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findById(bookingId).populate('property');
    if (!booking) {
      const error = new Error('Booking not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (booking.tenant.toString() !== req.user._id.toString()) {
      const error = new Error('Not authorized to verify payment for this booking.');
      error.statusCode = 403;
      return next(error);
    }

    if (booking.razorpayOrderId && booking.razorpayOrderId !== razorpayOrderId) {
      const error = new Error('Order ID mismatch for this booking.');
      error.statusCode = 400;
      return next(error);
    }

    if (!env.razorpayKeySecret) {
      const error = new Error('Razorpay secret is not configured on the server.');
      error.statusCode = 500;
      return next(error);
    }

    const expectedSignature = crypto
      .createHmac('sha256', env.razorpayKeySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const providedBuf = Buffer.from(String(razorpaySignature), 'utf8');

    const isValid =
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf);

    if (!isValid) {
      booking.paymentStatus = 'Failed';
      booking.paymentFailureReason = 'Signature verification failed';
      await booking.save();

      const error = new Error(
        'Payment signature verification failed. Transaction was not accepted.'
      );
      error.statusCode = 400;
      return next(error);
    }

    booking.paymentStatus = 'Paid';
    booking.razorpayOrderId = razorpayOrderId;
    booking.razorpayPaymentId = razorpayPaymentId;
    booking.razorpaySignature = razorpaySignature;
    booking.paidAt = new Date();
    booking.paymentFailureReason = '';
    await booking.save();

    await Notification.create({
      user: req.user._id,
      type: 'booking_confirmed',
      title: 'Payment Successful!',
      message: `Payment received (${razorpayPaymentId}) for booking ${booking.bookingCode} (${
        booking.property?.title || 'your home'
      }).`,
      booking: booking._id,
    });

    if (booking.owner) {
      await Notification.create({
        user: booking.owner,
        type: 'booking_confirmed',
        title: 'Tenant Payment Received',
        message: `Tenant completed payment (${razorpayPaymentId}) for booking ${booking.bookingCode}.`,
        booking: booking._id,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified and booking confirmed!',
      booking,
    });
  } catch (error) {
    return next(error);
  }
};

export const recordPaymentFailure = async (req, res, next) => {
  try {
    const { bookingId, reason = 'Payment failed or cancelled by user' } = req.body;
    if (!bookingId || !OBJECT_ID_REGEX.test(String(bookingId))) {
      const error = new Error('Valid booking ID is required.');
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      const error = new Error('Booking not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (booking.tenant.toString() !== req.user._id.toString()) {
      const error = new Error('Not authorized to update this booking.');
      error.statusCode = 403;
      return next(error);
    }

    if (booking.paymentStatus !== 'Paid') {
      booking.paymentStatus = 'Failed';
      booking.paymentFailureReason = String(reason).slice(0, 250);
      await booking.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Payment failure recorded.',
      booking,
    });
  } catch (error) {
    return next(error);
  }
};
