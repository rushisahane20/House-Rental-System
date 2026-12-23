import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Property from '../models/Property.js';
import Notification from '../models/Notification.js';

const CANCELLABLE_STATUSES = new Set(['Pending', 'Confirmed']);
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const resolveProperty = async (propertyIdentifier) => {
  const strId = String(propertyIdentifier || '').trim();
  if (OBJECT_ID_REGEX.test(strId)) {
    const byId = await Property.findById(strId);
    if (byId) return byId;
  }

  const numericId = Number(strId);
  if (!Number.isNaN(numericId)) {
    return Property.findOne({ externalId: numericId });
  }

  return null;
};

const generateBookingCode = () => {
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString().slice(-4);
  return `BK-${new Date().getFullYear()}-${stamp}${randomPart}`;
};

export const createBooking = async (req, res, next) => {
  try {
    const {
      propertyId,
      moveInDate,
      rentalDuration = 6,
      numberOfTenants = 1,
      notes = '',
      tenantName,
      tenantEmail,
      tenantPhone,
    } = req.body;

    if (!propertyId || !moveInDate) {
      const error = new Error('Property ID and move-in date are required.');
      error.statusCode = 400;
      return next(error);
    }

    const parsedMoveIn = new Date(moveInDate);
    if (Number.isNaN(parsedMoveIn.getTime())) {
      const error = new Error('Please provide a valid move-in date.');
      error.statusCode = 400;
      return next(error);
    }

    const durationMonths = Number(rentalDuration);
    if (!Number.isInteger(durationMonths) || durationMonths < 1 || durationMonths > 60) {
      const error = new Error('Rental duration must be between 1 and 60 months.');
      error.statusCode = 400;
      return next(error);
    }

    const tenantsCount = Number(numberOfTenants);
    if (!Number.isInteger(tenantsCount) || tenantsCount < 1 || tenantsCount > 15) {
      const error = new Error('Number of tenants must be between 1 and 15.');
      error.statusCode = 400;
      return next(error);
    }

    const property = await resolveProperty(propertyId);
    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (property.availabilityStatus === 'Rented') {
      const error = new Error('This property is currently rented and unavailable for booking.');
      error.statusCode = 409;
      return next(error);
    }

    const existingConfirmed = await Booking.findOne({
      property: property._id,
      status: 'Confirmed',
    });
    if (existingConfirmed) {
      const error = new Error('This property already has an active confirmed booking.');
      error.statusCode = 409;
      return next(error);
    }

    // Always compute pricing strictly on the server
    const monthlyRent = Number(property.rent ?? property.price) || 0;
    const securityDeposit =
      property.securityDeposit && property.securityDeposit > 0
        ? Number(property.securityDeposit)
        : monthlyRent * 2;
    const totalRent = monthlyRent * durationMonths;
    const estimatedTotal = totalRent + securityDeposit;
    const payableNow = monthlyRent + securityDeposit;

    const booking = await Booking.create({
      bookingCode: generateBookingCode(),
      tenant: req.user._id,
      owner: property.owner || null,
      property: property._id,
      tenantName: String(tenantName || req.user.name).trim(),
      tenantEmail: String(tenantEmail || req.user.email).trim(),
      tenantPhone: String(tenantPhone || req.user.phone).trim(),
      monthlyRent,
      securityDeposit,
      rentalDuration: durationMonths,
      totalRent,
      estimatedTotal,
      payableNow,
      numberOfTenants: tenantsCount,
      bookingDate: new Date(),
      moveInDate: parsedMoveIn,
      status: 'Pending',
      paymentStatus: 'Pending',
      notes: String(notes).trim(),
    });

    await Notification.create({
      user: req.user._id,
      type: 'booking_submitted',
      title: 'Booking Request Submitted',
      message: `Your booking request for ${property.title} (${booking.bookingCode}) has been submitted and is pending owner review.`,
      booking: booking._id,
    });

    if (property.owner) {
      await Notification.create({
        user: property.owner,
        type: 'booking_submitted',
        title: 'New Booking Request',
        message: `${req.user.name} submitted booking request ${booking.bookingCode} for ${property.title}.`,
        booking: booking._id,
      });
    }

    const populated = await Booking.findById(booking._id)
      .populate('property')
      .populate('owner', 'name email phone');

    return res.status(201).json({
      success: true,
      message: 'Booking request submitted successfully.',
      booking: populated,
    });
  } catch (error) {
    return next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ tenant: req.user._id })
      .populate('property')
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    return next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid booking ID.');
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findById(id)
      .populate('property')
      .populate('tenant', 'name email phone profileImage')
      .populate('owner', 'name email phone');

    if (!booking) {
      const error = new Error('Booking not found.');
      error.statusCode = 404;
      return next(error);
    }

    const requesterId = req.user._id.toString();
    const isTenant = booking.tenant?._id?.toString() === requesterId;
    const isOwner =
      booking.owner?._id?.toString() === requesterId ||
      booking.property?.owner?.toString() === requesterId;
    const isAdmin = req.user.role === 'admin';

    if (!isTenant && !isOwner && !isAdmin) {
      const error = new Error('Not authorized to view this booking.');
      error.statusCode = 403;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    return next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Invalid booking ID.');
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findById(id).populate('property');
    if (!booking) {
      const error = new Error('Booking not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (booking.tenant.toString() !== req.user._id.toString()) {
      const error = new Error(
        'Not authorized to cancel a booking that does not belong to you.'
      );
      error.statusCode = 403;
      return next(error);
    }

    if (!CANCELLABLE_STATUSES.has(booking.status)) {
      const error = new Error(
        `Bookings with status "${booking.status}" cannot be cancelled.`
      );
      error.statusCode = 400;
      return next(error);
    }

    const wasConfirmed = booking.status === 'Confirmed';
    booking.status = 'Cancelled';
    booking.cancelledAt = new Date();
    if (booking.paymentStatus === 'Paid') {
      booking.paymentStatus = 'Refunded';
    }
    await booking.save();

    if (wasConfirmed && booking.property?._id) {
      await Property.findByIdAndUpdate(booking.property._id, {
        availabilityStatus: 'Available',
        availability: 'Available Now',
      });
    }

    await Notification.create({
      user: req.user._id,
      type: 'booking_cancelled',
      title: 'Booking Cancelled',
      message: `Your booking ${booking.bookingCode} for ${
        booking.property?.title || 'the property'
      } has been cancelled.`,
      booking: booking._id,
    });

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      booking,
    });
  } catch (error) {
    return next(error);
  }
};
