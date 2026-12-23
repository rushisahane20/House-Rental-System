import Property from '../models/Property.js';
import Booking from '../models/Booking.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const PHONE_REGEX = /^\+?[\d\s()-]{10,15}$/;

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  profileImage: user.profileImage,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
});

export const getOwnerDashboard = async (req, res, next) => {
  try {
    const ownerId = req.user._id;
    const ownerProperties = await Property.find({ owner: ownerId }).sort({
      createdAt: -1,
    });
    const propertyIds = ownerProperties.map((p) => p._id);

    const [
      totalBookingRequests,
      confirmedBookingsList,
      recentBookings,
      unreadNotifications,
    ] = await Promise.all([
      Booking.countDocuments({ property: { $in: propertyIds } }),
      Booking.find({
        property: { $in: propertyIds },
        status: 'Confirmed',
      }),
      Booking.find({ property: { $in: propertyIds } })
        .populate('property')
        .populate('tenant', 'name email phone profileImage')
        .sort({ createdAt: -1 })
        .limit(5),
      Notification.countDocuments({ user: ownerId, isRead: false }),
    ]);

    const totalProperties = ownerProperties.length;
    const activeListings = ownerProperties.filter(
      (p) => p.availabilityStatus === 'Available'
    ).length;
    const confirmedBookings = confirmedBookingsList.length;

    const totalMonthlyRentalValue = ownerProperties.reduce(
      (sum, prop) => sum + (Number(prop.rent ?? prop.price) || 0),
      0
    );

    return res.status(200).json({
      success: true,
      stats: {
        totalProperties,
        activeListings,
        totalBookingRequests,
        confirmedBookings,
        totalMonthlyRentalValue,
      },
      recentBookings,
      recentProperties: ownerProperties.slice(0, 4),
      unreadNotifications,
    });
  } catch (error) {
    return next(error);
  }
};

export const getOwnerBookingRequests = async (req, res, next) => {
  try {
    const ownerProperties = await Property.find({ owner: req.user._id }).select(
      '_id'
    );
    const propertyIds = ownerProperties.map((p) => p._id);

    const bookings = await Booking.find({ property: { $in: propertyIds } })
      .populate('property')
      .populate('tenant', 'name email phone profileImage')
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

export const acceptBookingRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid booking ID.');
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findById(id)
      .populate('property')
      .populate('tenant', 'name email phone profileImage');

    if (!booking || !booking.property) {
      const error = new Error('Booking request not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (
      !booking.property.owner ||
      booking.property.owner.toString() !== req.user._id.toString()
    ) {
      const error = new Error(
        'Not authorized to manage bookings for this property.'
      );
      error.statusCode = 403;
      return next(error);
    }

    if (booking.status !== 'Pending') {
      const error = new Error(
        `Only pending booking requests can be accepted (current: ${booking.status}).`
      );
      error.statusCode = 400;
      return next(error);
    }

    // Prevent conflicting confirmed bookings for the same property
    const conflictingConfirmed = await Booking.findOne({
      _id: { $ne: booking._id },
      property: booking.property._id,
      status: 'Confirmed',
    });

    if (conflictingConfirmed) {
      const error = new Error(
        'This property already has an active confirmed booking.'
      );
      error.statusCode = 409;
      return next(error);
    }

    booking.status = 'Confirmed';
    booking.owner = req.user._id;
    await booking.save();

    // Update property availability status to Rented
    await Property.findByIdAndUpdate(booking.property._id, {
      availabilityStatus: 'Rented',
      availability: 'Rented',
    });

    await Notification.create({
      user: booking.tenant._id,
      type: 'booking_confirmed',
      title: 'Booking Confirmed — Proceed to Payment',
      message: `Great news! Your booking ${booking.bookingCode} for ${booking.property.title} has been accepted. Open My Bookings to complete payment.`,
      booking: booking._id,
    });

    return res.status(200).json({
      success: true,
      message: 'Booking accepted and tenant notified.',
      booking,
    });
  } catch (error) {
    return next(error);
  }
};

export const rejectBookingRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid booking ID.');
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findById(id)
      .populate('property')
      .populate('tenant', 'name email phone profileImage');

    if (!booking || !booking.property) {
      const error = new Error('Booking request not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (
      !booking.property.owner ||
      booking.property.owner.toString() !== req.user._id.toString()
    ) {
      const error = new Error(
        'Not authorized to manage bookings for this property.'
      );
      error.statusCode = 403;
      return next(error);
    }

    if (booking.status !== 'Pending') {
      const error = new Error(
        `Only pending booking requests can be rejected (current: ${booking.status}).`
      );
      error.statusCode = 400;
      return next(error);
    }

    booking.status = 'Rejected';
    booking.owner = req.user._id;
    await booking.save();

    await Notification.create({
      user: booking.tenant._id,
      type: 'booking_rejected',
      title: 'Booking Request Declined',
      message: `Your booking request ${booking.bookingCode} for ${booking.property.title} was declined by the owner.`,
      booking: booking._id,
    });

    return res.status(200).json({
      success: true,
      message: 'Booking rejected and tenant notified.',
      booking,
    });
  } catch (error) {
    return next(error);
  }
};

export const getOwnerRentals = async (req, res, next) => {
  try {
    const ownerProperties = await Property.find({ owner: req.user._id }).select(
      '_id'
    );
    const propertyIds = ownerProperties.map((p) => p._id);

    const allBookings = await Booking.find({ property: { $in: propertyIds } })
      .populate('property')
      .populate('tenant', 'name email phone profileImage')
      .sort({ createdAt: -1 });

    const activeRentals = allBookings.filter((b) => b.status === 'Confirmed');
    const rentalHistory = allBookings.filter((b) => b.status !== 'Pending');

    return res.status(200).json({
      success: true,
      activeRentals,
      rentalHistory,
    });
  } catch (error) {
    return next(error);
  }
};

export const getOwnerProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  });
};

export const updateOwnerProfile = async (req, res, next) => {
  try {
    const { name, phone, profileImage } = req.body;
    const updates = {};

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (trimmedName.length < 2) {
        const error = new Error('Full name must be at least 2 characters.');
        error.statusCode = 400;
        return next(error);
      }
      updates.name = trimmedName;
    }

    if (phone !== undefined) {
      const trimmedPhone = String(phone).trim();
      if (!PHONE_REGEX.test(trimmedPhone)) {
        const error = new Error(
          'Please provide a valid mobile number (10-15 digits).'
        );
        error.statusCode = 400;
        return next(error);
      }
      updates.phone = trimmedPhone;
    }

    if (req.file) {
      updates.profileImage = `/uploads/${req.file.filename}`;
    } else if (profileImage !== undefined) {
      updates.profileImage = String(profileImage).trim();
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: 'Owner profile updated successfully.',
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    return next(error);
  }
};

export const changeOwnerPassword = async (req, res, next) => {
  try {
    const { currentPassword = '', newPassword = '' } = req.body;

    if (!currentPassword || !newPassword) {
      const error = new Error('Current password and new password are required.');
      error.statusCode = 400;
      return next(error);
    }

    if (newPassword.length < 8) {
      const error = new Error('New password must be at least 8 characters long.');
      error.statusCode = 400;
      return next(error);
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      const error = new Error('Current password is incorrect.');
      error.statusCode = 401;
      return next(error);
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
