import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Notification from '../models/Notification.js';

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

export const getDashboard = async (req, res, next) => {
  try {
    const tenantId = req.user._id;

    const [
      totalBookings,
      pendingBookings,
      confirmedBookings,
      recentBookings,
      tenantDoc,
      unreadNotifications,
    ] = await Promise.all([
      Booking.countDocuments({ tenant: tenantId }),
      Booking.countDocuments({ tenant: tenantId, status: 'Pending' }),
      Booking.countDocuments({ tenant: tenantId, status: 'Confirmed' }),
      Booking.find({ tenant: tenantId })
        .populate('property')
        .sort({ createdAt: -1 })
        .limit(5),
      User.findById(tenantId).populate('favourites'),
      Notification.countDocuments({ user: tenantId, isRead: false }),
    ]);

    const savedProperties = tenantDoc?.favourites || [];

    return res.status(200).json({
      success: true,
      stats: {
        totalBookings,
        pendingBookings,
        confirmedBookings,
        savedProperties: savedProperties.length,
      },
      recentBookings,
      savedProperties,
      unreadNotifications,
    });
  } catch (error) {
    return next(error);
  }
};

export const getTenantBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ tenant: req.user._id })
      .populate('property')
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

export const getTenantFavourites = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('favourites');
    const favourites = user?.favourites || [];

    return res.status(200).json({
      success: true,
      count: favourites.length,
      favourites,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateTenantProfile = async (req, res, next) => {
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
      message: 'Tenant profile updated successfully.',
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    return next(error);
  }
};

export const changeTenantPassword = async (req, res, next) => {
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
