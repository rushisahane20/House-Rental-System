import User from '../models/User.js';
import Property from '../models/Property.js';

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

export const addFavourite = async (req, res, next) => {
  try {
    const property = await resolveProperty(req.params.propertyId);
    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { favourites: property._id } },
      { new: true }
    ).populate('favourites');

    return res.status(200).json({
      success: true,
      message: 'Property added to favourites.',
      favourites: updatedUser.favourites,
    });
  } catch (error) {
    return next(error);
  }
};

export const removeFavourite = async (req, res, next) => {
  try {
    const property = await resolveProperty(req.params.propertyId);
    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { favourites: property._id } },
      { new: true }
    ).populate('favourites');

    return res.status(200).json({
      success: true,
      message: 'Property removed from favourites.',
      favourites: updatedUser.favourites,
    });
  } catch (error) {
    return next(error);
  }
};
