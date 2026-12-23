import User from '../models/User.js';
import Property from '../models/Property.js';
import Booking, { BOOKING_STATUSES } from '../models/Booking.js';
import Notification from '../models/Notification.js';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const VALID_ACCOUNT_STATUSES = new Set(['Active', 'Inactive']);
const VALID_APPROVAL_STATUSES = new Set(['Pending', 'Approved', 'Rejected']);
const VALID_AVAILABILITY_STATUSES = new Set(['Available', 'Rented']);
const VALID_ROLES = new Set(['tenant', 'owner', 'admin']);

const escapeRegex = (str) =>
  String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildMonthlyTrends = async () => {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const raw = await Booking.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        bookings: { $sum: 1 },
        revenue: {
          $sum: {
            $cond: [{ $eq: ['$status', 'Confirmed'] }, '$monthlyRent', 0],
          },
        },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  const lookup = new Map(
    raw.map((item) => [`${item._id.year}-${item._id.month}`, item])
  );

  const series = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    const entry = lookup.get(key);
    series.push({
      month: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
      bookings: entry?.bookings || 0,
      revenue: entry?.revenue || 0,
    });
  }
  return series;
};

// 1. DASHBOARD OVERVIEW
export const getAdminDashboard = async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalOwners,
      totalProperties,
      pendingApprovals,
      totalBookings,
      confirmedBookings,
      recentBookings,
      pendingProperties,
      monthlyTrends,
      typeAgg,
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: 'owner' }),
      Property.countDocuments({}),
      Property.countDocuments({ approvalStatus: 'Pending' }),
      Booking.countDocuments({}),
      Booking.countDocuments({ status: 'Confirmed' }),
      Booking.find({})
        .populate('tenant', 'name email')
        .populate('property', 'title location')
        .sort({ createdAt: -1 })
        .limit(5),
      Property.find({ approvalStatus: 'Pending' })
        .populate('owner', 'name email')
        .sort({ createdAt: -1 })
        .limit(5),
      buildMonthlyTrends(),
      Property.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalOwners,
        totalProperties,
        pendingApprovals,
        totalBookings,
        confirmedBookings,
      },
      recentBookings,
      pendingProperties,
      charts: {
        monthlyTrends,
        propertiesByType: typeAgg.map((item) => ({
          name: item._id || 'Other',
          value: item.count,
        })),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// 2. USER MANAGEMENT
export const getAdminUsers = async (req, res, next) => {
  try {
    const {
      search = '',
      status = '',
      dateFrom = '',
      dateTo = '',
      page = 1,
      limit = 8,
    } = req.query;

    const query = {};
    if (String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    if (status && VALID_ACCOUNT_STATUSES.has(status)) {
      query.accountStatus = status;
    }

    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 8));
    const skip = (pageNum - 1) * pageSize;

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
      User.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const updateAdminUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid user ID.');
      error.statusCode = 400;
      return next(error);
    }

    const { name, email, phone, role, accountStatus } = req.body;
    const updates = {};

    if (name !== undefined && String(name).trim().length >= 2) {
      updates.name = String(name).trim();
    }
    if (email !== undefined && String(email).trim()) {
      updates.email = String(email).trim().toLowerCase();
    }
    if (phone !== undefined && String(phone).trim()) {
      updates.phone = String(phone).trim();
    }
    if (role !== undefined && VALID_ROLES.has(role)) {
      updates.role = role;
    }
    if (accountStatus !== undefined && VALID_ACCOUNT_STATUSES.has(accountStatus)) {
      if (id === req.user._id.toString() && accountStatus === 'Inactive') {
        const error = new Error('You cannot deactivate your own admin account.');
        error.statusCode = 400;
        return next(error);
      }
      updates.accountStatus = accountStatus;
    }

    const updated = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user: updated,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateUserAccountStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { accountStatus } = req.body;

    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid user ID.');
      error.statusCode = 400;
      return next(error);
    }

    if (!VALID_ACCOUNT_STATUSES.has(accountStatus)) {
      const error = new Error('Account status must be Active or Inactive.');
      error.statusCode = 400;
      return next(error);
    }

    if (id === req.user._id.toString() && accountStatus === 'Inactive') {
      const error = new Error('You cannot deactivate your own admin account.');
      error.statusCode = 400;
      return next(error);
    }

    const user = await User.findByIdAndUpdate(
      id,
      { accountStatus },
      { new: true }
    );
    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      message: `Account ${accountStatus === 'Active' ? 'activated' : 'deactivated'} successfully.`,
      user,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteAdminUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid user ID.');
      error.statusCode = 400;
      return next(error);
    }

    if (id === req.user._id.toString()) {
      const error = new Error('You cannot delete your own admin account.');
      error.statusCode = 400;
      return next(error);
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

// 3. OWNER MANAGEMENT
export const getAdminOwners = async (req, res, next) => {
  try {
    const { search = '', verificationStatus = '', accountStatus = '' } = req.query;
    const query = { role: 'owner' };

    if (String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }
    if (verificationStatus && VALID_APPROVAL_STATUSES.has(verificationStatus)) {
      query.verificationStatus = verificationStatus;
    }
    if (accountStatus && VALID_ACCOUNT_STATUSES.has(accountStatus)) {
      query.accountStatus = accountStatus;
    }

    const owners = await User.find(query).sort({ createdAt: -1 }).lean();
    const ownerIds = owners.map((o) => o._id);

    const propCounts = await Property.aggregate([
      { $match: { owner: { $in: ownerIds } } },
      { $group: { _id: '$owner', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(propCounts.map((c) => [c._id.toString(), c.count]));

    const enriched = owners.map((owner) => ({
      ...owner,
      totalProperties: countMap.get(owner._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      count: enriched.length,
      owners: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

export const verifyAdminOwner = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid owner ID.');
      error.statusCode = 400;
      return next(error);
    }

    const owner = await User.findOneAndUpdate(
      { _id: id, role: 'owner' },
      { isVerified: true, verificationStatus: 'Verified' },
      { new: true }
    );
    if (!owner) {
      const error = new Error('Property owner not found.');
      error.statusCode = 404;
      return next(error);
    }

    await Notification.create({
      user: owner._id,
      type: 'general',
      title: 'Owner Account Verified',
      message: 'Your Rentify property owner account has been verified by our admin team.',
    });

    return res.status(200).json({
      success: true,
      message: 'Owner verified successfully.',
      owner,
    });
  } catch (error) {
    return next(error);
  }
};

export const rejectAdminOwner = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid owner ID.');
      error.statusCode = 400;
      return next(error);
    }

    const owner = await User.findOneAndUpdate(
      { _id: id, role: 'owner' },
      { isVerified: false, verificationStatus: 'Rejected' },
      { new: true }
    );
    if (!owner) {
      const error = new Error('Property owner not found.');
      error.statusCode = 404;
      return next(error);
    }

    await Notification.create({
      user: owner._id,
      type: 'general',
      title: 'Verification Update',
      message: 'Your owner verification request was not approved. Please contact support.',
    });

    return res.status(200).json({
      success: true,
      message: 'Owner verification rejected.',
      owner,
    });
  } catch (error) {
    return next(error);
  }
};

// 4. PROPERTY MANAGEMENT & APPROVALS
export const getAdminProperties = async (req, res, next) => {
  try {
    const { search = '', approvalStatus = '', propertyType = '' } = req.query;
    const query = {};

    if (String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      query.$or = [{ title: regex }, { city: regex }, { location: regex }];
    }
    if (approvalStatus && VALID_APPROVAL_STATUSES.has(approvalStatus)) {
      query.approvalStatus = approvalStatus;
    }
    if (propertyType) {
      query.type = propertyType;
    }

    const properties = await Property.find(query)
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateAdminProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid property ID.');
      error.statusCode = 400;
      return next(error);
    }

    const property = await Property.findById(id);
    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    const { title, rent, location, city, availabilityStatus, approvalStatus } =
      req.body;

    if (title !== undefined && String(title).trim()) {
      property.title = String(title).trim();
    }
    if (rent !== undefined && Number(rent) > 0) {
      property.rent = Number(rent);
      property.price = Number(rent);
    }
    if (location !== undefined && String(location).trim()) {
      property.location = String(location).trim();
    }
    if (city !== undefined && String(city).trim()) {
      property.city = String(city).trim();
    }
    if (availabilityStatus && VALID_AVAILABILITY_STATUSES.has(availabilityStatus)) {
      property.availabilityStatus = availabilityStatus;
      property.availability =
        availabilityStatus === 'Rented' ? 'Rented' : 'Available Now';
    }
    if (approvalStatus && VALID_APPROVAL_STATUSES.has(approvalStatus)) {
      property.approvalStatus = approvalStatus;
    }

    await property.save();

    return res.status(200).json({
      success: true,
      message: 'Property updated successfully.',
      property,
    });
  } catch (error) {
    return next(error);
  }
};

export const approveAdminProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid property ID.');
      error.statusCode = 400;
      return next(error);
    }

    const property = await Property.findByIdAndUpdate(
      id,
      { approvalStatus: 'Approved', rejectionReason: '' },
      { new: true }
    ).populate('owner', 'name email');

    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (property.owner?._id) {
      await Notification.create({
        user: property.owner._id,
        type: 'general',
        title: 'Property Approved!',
        message: `Your listing "${property.title}" has been approved and is now live on Rentify.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Property approved successfully.',
      property,
    });
  } catch (error) {
    return next(error);
  }
};

export const rejectAdminProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason = '' } = req.body;

    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid property ID.');
      error.statusCode = 400;
      return next(error);
    }

    const property = await Property.findByIdAndUpdate(
      id,
      { approvalStatus: 'Rejected', rejectionReason: String(reason).trim() },
      { new: true }
    ).populate('owner', 'name email');

    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (property.owner?._id) {
      await Notification.create({
        user: property.owner._id,
        type: 'general',
        title: 'Property Listing Declined',
        message: `Your listing "${property.title}" was not approved.${
          reason ? ` Reason: ${reason}` : ''
        }`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Property rejected.',
      property,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteAdminProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid property ID.');
      error.statusCode = 400;
      return next(error);
    }

    const property = await Property.findByIdAndDelete(id);
    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      message: 'Property deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

// 5. BOOKING MANAGEMENT
export const getAdminBookings = async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const query = {};
    if (status && BOOKING_STATUSES.includes(status)) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('tenant', 'name email phone')
      .populate('owner', 'name email')
      .populate('property', 'title location price')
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

export const updateAdminBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid booking ID.');
      error.statusCode = 400;
      return next(error);
    }

    if (!BOOKING_STATUSES.includes(status)) {
      const error = new Error('Invalid booking status.');
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    )
      .populate('tenant', 'name email')
      .populate('property', 'title');

    if (!booking) {
      const error = new Error('Booking not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (booking.tenant?._id) {
      await Notification.create({
        user: booking.tenant._id,
        type: 'general',
        title: `Booking Status: ${status}`,
        message: `Admin updated booking ${booking.bookingCode} for ${
          booking.property?.title || 'your property'
        } to ${status}.`,
        booking: booking._id,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Booking marked as ${status}.`,
      booking,
    });
  } catch (error) {
    return next(error);
  }
};

// 6. REPORTS & ANALYTICS
export const getAdminAnalytics = async (_req, res, next) => {
  try {
    const [monthlyTrends, propByType, bookingByStatus, usersByRole] =
      await Promise.all([
        buildMonthlyTrends(),
        Property.aggregate([
          { $group: { _id: '$type', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        Booking.aggregate([
          { $group: { _id: '$status', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        User.aggregate([
          { $group: { _id: '$role', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
      ]);

    return res.status(200).json({
      success: true,
      monthlyTrends,
      propertiesByType: propByType.map((p) => ({
        name: p._id || 'Other',
        value: p.count,
      })),
      bookingsByStatus: bookingByStatus.map((b) => ({
        name: b._id || 'Unknown',
        value: b.count,
      })),
      usersByRole: usersByRole.map((u) => ({
        name: u._id || 'tenant',
        value: u.count,
      })),
    });
  } catch (error) {
    return next(error);
  }
};
