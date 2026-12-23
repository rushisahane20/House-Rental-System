import Review from '../models/Review.js';
import Property from '../models/Property.js';
import Booking from '../models/Booking.js';
import Notification from '../models/Notification.js';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const resolveProperty = async (propertyId) => {
  const strId = String(propertyId || '').trim();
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

const recalculatePropertyRating = async (propertyObjectId) => {
  const stats = await Review.aggregate([
    { $match: { property: propertyObjectId } },
    {
      $group: {
        _id: '$property',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const averageRating =
    stats.length > 0 ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const reviewCount = stats.length > 0 ? stats[0].count : 0;

  await Property.findByIdAndUpdate(propertyObjectId, {
    averageRating,
    reviewCount,
  });

  return { averageRating, reviewCount };
};

export const getPropertyReviews = async (req, res, next) => {
  try {
    const property = await resolveProperty(req.params.propertyId);
    if (!property) {
      return res.status(200).json({
        success: true,
        averageRating: 0,
        reviewCount: 0,
        breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        reviews: [],
      });
    }

    const reviews = await Review.find({ property: property._id })
      .populate('tenant', 'name profileImage')
      .sort({ createdAt: -1 });

    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) {
      const star = Math.min(5, Math.max(1, Math.round(r.rating)));
      breakdown[star] += 1;
    }

    return res.status(200).json({
      success: true,
      averageRating: property.averageRating || 0,
      reviewCount: reviews.length,
      breakdown,
      reviews,
    });
  } catch (error) {
    return next(error);
  }
};

export const upsertPropertyReview = async (req, res, next) => {
  try {
    const { rating, title = '', comment = '' } = req.body;
    const numericRating = Number(rating);

    if (!numericRating || numericRating < 1 || numericRating > 5) {
      const error = new Error('Please select a rating between 1 and 5 stars.');
      error.statusCode = 400;
      return next(error);
    }

    const trimmedComment = String(comment).trim();
    if (trimmedComment.length < 5) {
      const error = new Error('Review comment must be at least 5 characters.');
      error.statusCode = 400;
      return next(error);
    }

    const property = await resolveProperty(req.params.propertyId);
    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    const verifiedBooking = await Booking.findOne({
      property: property._id,
      tenant: req.user._id,
      status: { $in: ['Confirmed', 'Completed'] },
    }).select('_id');

    const existing = await Review.findOne({
      property: property._id,
      tenant: req.user._id,
    });

    let review;
    let isNew = false;

    if (existing) {
      existing.rating = numericRating;
      existing.title = String(title).trim();
      existing.comment = trimmedComment;
      existing.isVerifiedStay = Boolean(verifiedBooking);
      review = await existing.save();
    } else {
      isNew = true;
      review = await Review.create({
        property: property._id,
        tenant: req.user._id,
        rating: numericRating,
        title: String(title).trim(),
        comment: trimmedComment,
        isVerifiedStay: Boolean(verifiedBooking),
      });
    }

    const summary = await recalculatePropertyRating(property._id);

    if (isNew && property.owner) {
      await Notification.create({
        user: property.owner,
        type: 'general',
        title: 'New Property Review',
        message: `${req.user.name} left a ${numericRating}-star review on "${property.title}".`,
      });
    }

    const populated = await Review.findById(review._id).populate(
      'tenant',
      'name profileImage'
    );

    return res.status(isNew ? 201 : 200).json({
      success: true,
      message: isNew
        ? 'Review submitted successfully.'
        : 'Review updated successfully.',
      review: populated,
      ...summary,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid review ID.');
      error.statusCode = 400;
      return next(error);
    }

    const review = await Review.findById(id);
    if (!review) {
      const error = new Error('Review not found.');
      error.statusCode = 404;
      return next(error);
    }

    const isAuthor = review.tenant.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isAuthor && !isAdmin) {
      const error = new Error('Not authorized to delete this review.');
      error.statusCode = 403;
      return next(error);
    }

    const propertyId = review.property;
    await review.deleteOne();
    const summary = await recalculatePropertyRating(propertyId);

    return res.status(200).json({
      success: true,
      message: 'Review deleted successfully.',
      ...summary,
    });
  } catch (error) {
    return next(error);
  }
};
