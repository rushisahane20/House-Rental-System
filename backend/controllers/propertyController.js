import Property from '../models/Property.js';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const VALID_TYPES = new Set([
  'Apartment',
  'Independent House',
  'Villa',
  'Studio Apartment',
]);
const VALID_STATUSES = new Set(['Available', 'Rented']);

const generatePropertyCode = () => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString().slice(-3);
  return `RNT-${stamp}${rand}`;
};

const parseList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v).trim()).filter(Boolean);
      }
    } catch {
      return value
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
    }
  }
  return [];
};

const resolveProperty = async (idParam) => {
  const strId = String(idParam || '').trim();
  if (OBJECT_ID_REGEX.test(strId)) {
    return Property.findById(strId).populate('owner', 'name email phone profileImage');
  }

  const numericId = Number(strId);
  if (!Number.isNaN(numericId)) {
    return Property.findOne({ externalId: numericId }).populate(
      'owner',
      'name email phone profileImage'
    );
  }
  return null;
};

export const getAllProperties = async (req, res, next) => {
  try {
    const {
      search = '',
      propertyType = '',
      minPrice,
      maxPrice,
      bedrooms,
      furnishing = '',
      amenities = '',
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const query = { approvalStatus: { $ne: 'Rejected' } };

    if (String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [
        { title: regex },
        { city: regex },
        { location: regex },
        { locality: regex },
      ];
    }

    if (propertyType && VALID_TYPES.has(propertyType)) {
      query.type = propertyType;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined && !Number.isNaN(Number(minPrice))) {
        query.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !Number.isNaN(Number(maxPrice))) {
        query.price.$lte = Number(maxPrice);
      }
    }

    if (bedrooms) {
      if (String(bedrooms) === '4+') {
        query.bedrooms = { $gte: 4 };
      } else if (!Number.isNaN(Number(bedrooms))) {
        query.bedrooms = Number(bedrooms);
      }
    }

    if (furnishing) {
      query.furnishing = furnishing;
    }

    const amenityList = parseList(amenities);
    if (amenityList.length > 0) {
      query.amenities = { $all: amenityList };
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price-asc') sortObj = { price: 1 };
    if (sort === 'price-desc') sortObj = { price: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * pageSize;

    const [properties, total] = await Promise.all([
      Property.find(query)
        .populate('owner', 'name email phone')
        .sort(sortObj)
        .skip(skip)
        .limit(pageSize),
      Property.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      properties,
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

export const createProperty = async (req, res, next) => {
  try {
    const {
      title = '',
      description = '',
      propertyType = '',
      rent,
      securityDeposit = 0,
      availableFrom,
      country = 'India',
      state = '',
      city = '',
      locality = '',
      address = '',
      pinCode = '',
      bedrooms,
      bathrooms,
      balconies = 1,
      area,
      floorNumber = 0,
      totalFloors = 1,
      furnishing = 'Semi Furnished',
      amenities,
    } = req.body;

    if (!String(title).trim()) {
      const error = new Error('Property title is required.');
      error.statusCode = 400;
      return next(error);
    }

    if (!VALID_TYPES.has(propertyType)) {
      const error = new Error('Please select a valid property type.');
      error.statusCode = 400;
      return next(error);
    }

    const numericRent = Number(rent);
    if (!numericRent || numericRent <= 0) {
      const error = new Error('Monthly rent must be greater than 0.');
      error.statusCode = 400;
      return next(error);
    }

    if (!String(city).trim() || !String(address).trim()) {
      const error = new Error('City and complete address are required.');
      error.statusCode = 400;
      return next(error);
    }

    const numericBedrooms = Number(bedrooms);
    const numericBathrooms = Number(bathrooms);
    const numericArea = Number(area);
    if (!numericBedrooms || !numericBathrooms || !numericArea) {
      const error = new Error('Bedrooms, bathrooms, and property area are required.');
      error.statusCode = 400;
      return next(error);
    }

    const uploadedImages = (req.files || []).map(
      (file) => `/uploads/${file.filename}`
    );

    if (uploadedImages.length > 10) {
      const error = new Error('Maximum 10 property images are allowed.');
      error.statusCode = 400;
      return next(error);
    }

    const locationLabel = [String(locality).trim(), String(city).trim()]
      .filter(Boolean)
      .join(', ');

    const property = await Property.create({
      propertyCode: generatePropertyCode(),
      owner: req.user._id,
      title: String(title).trim(),
      description: String(description).trim(),
      type: propertyType,
      propertyType,
      price: numericRent,
      rent: numericRent,
      securityDeposit: Math.max(0, Number(securityDeposit) || 0),
      availableFrom: availableFrom ? new Date(availableFrom) : new Date(),
      country: String(country).trim() || 'India',
      state: String(state).trim(),
      city: String(city).trim(),
      locality: String(locality).trim(),
      location: locationLabel,
      address: String(address).trim(),
      pinCode: String(pinCode).trim(),
      bedrooms: numericBedrooms,
      bathrooms: numericBathrooms,
      balconies: Math.max(0, Number(balconies) || 0),
      area: numericArea,
      floorNumber: Math.max(0, Number(floorNumber) || 0),
      totalFloors: Math.max(1, Number(totalFloors) || 1),
      furnishing,
      amenities: parseList(amenities),
      images: uploadedImages,
      image: uploadedImages[0] || 'property-1',
      availabilityStatus: 'Available',
      availability: 'Available Now',
    });

    return res.status(201).json({
      success: true,
      message: 'Property listed successfully.',
      property,
    });
  } catch (error) {
    return next(error);
  }
};

export const getMyProperties = async (req, res, next) => {
  try {
    const { search = '', propertyType = '', availabilityStatus = '', sort = 'newest' } =
      req.query;

    const query = { owner: req.user._id };

    if (propertyType && VALID_TYPES.has(propertyType)) {
      query.type = propertyType;
    }

    if (availabilityStatus && VALID_STATUSES.has(availabilityStatus)) {
      query.availabilityStatus = availabilityStatus;
    }

    if (String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [
        { title: regex },
        { city: regex },
        { location: regex },
        { locality: regex },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'rent-asc') sortObj = { price: 1 };
    if (sort === 'rent-desc') sortObj = { price: -1 };
    if (sort === 'oldest') sortObj = { createdAt: 1 };

    const properties = await Property.find(query).sort(sortObj);

    return res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });
  } catch (error) {
    return next(error);
  }
};

export const getPropertyById = async (req, res, next) => {
  try {
    const property = await resolveProperty(req.params.id);
    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      property,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateProperty = async (req, res, next) => {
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

    if (!property.owner || property.owner.toString() !== req.user._id.toString()) {
      const error = new Error('Not authorized to edit this property.');
      error.statusCode = 403;
      return next(error);
    }

    const {
      title,
      description,
      propertyType,
      rent,
      securityDeposit,
      availableFrom,
      country,
      state,
      city,
      locality,
      address,
      pinCode,
      bedrooms,
      bathrooms,
      balconies,
      area,
      floorNumber,
      totalFloors,
      furnishing,
      amenities,
      availabilityStatus,
      existingImages,
    } = req.body;

    if (title !== undefined) property.title = String(title).trim();
    if (description !== undefined) property.description = String(description).trim();
    if (propertyType !== undefined && VALID_TYPES.has(propertyType)) {
      property.propertyType = propertyType;
      property.type = propertyType;
    }
    if (rent !== undefined && Number(rent) > 0) {
      property.rent = Number(rent);
      property.price = Number(rent);
    }
    if (securityDeposit !== undefined) {
      property.securityDeposit = Math.max(0, Number(securityDeposit) || 0);
    }
    if (availableFrom !== undefined && availableFrom) {
      property.availableFrom = new Date(availableFrom);
    }
    if (country !== undefined) property.country = String(country).trim();
    if (state !== undefined) property.state = String(state).trim();
    if (city !== undefined) property.city = String(city).trim();
    if (locality !== undefined) property.locality = String(locality).trim();
    if (address !== undefined) property.address = String(address).trim();
    if (pinCode !== undefined) property.pinCode = String(pinCode).trim();

    if (city !== undefined || locality !== undefined) {
      property.location = [property.locality, property.city]
        .filter(Boolean)
        .join(', ');
    }

    if (bedrooms !== undefined) property.bedrooms = Number(bedrooms);
    if (bathrooms !== undefined) property.bathrooms = Number(bathrooms);
    if (balconies !== undefined) property.balconies = Number(balconies);
    if (area !== undefined) property.area = Number(area);
    if (floorNumber !== undefined) property.floorNumber = Number(floorNumber);
    if (totalFloors !== undefined) property.totalFloors = Number(totalFloors);
    if (furnishing !== undefined) property.furnishing = furnishing;
    if (amenities !== undefined) property.amenities = parseList(amenities);

    if (availabilityStatus !== undefined && VALID_STATUSES.has(availabilityStatus)) {
      property.availabilityStatus = availabilityStatus;
      property.availability =
        availabilityStatus === 'Rented' ? 'Rented' : 'Available Now';
    }

    const newUploaded = (req.files || []).map((file) => `/uploads/${file.filename}`);
    if (existingImages !== undefined || newUploaded.length > 0) {
      const keptImages =
        existingImages !== undefined ? parseList(existingImages) : property.images;
      const combined = [...keptImages, ...newUploaded];
      if (combined.length > 10) {
        const error = new Error('Maximum 10 property images are allowed.');
        error.statusCode = 400;
        return next(error);
      }
      property.images = combined;
      property.image = combined[0] || property.image || 'property-1';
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

export const deleteProperty = async (req, res, next) => {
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

    if (!property.owner || property.owner.toString() !== req.user._id.toString()) {
      const error = new Error('Not authorized to delete this property.');
      error.statusCode = 403;
      return next(error);
    }

    await property.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Property deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

export const updatePropertyStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { availabilityStatus } = req.body;

    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid property ID.');
      error.statusCode = 400;
      return next(error);
    }

    if (!VALID_STATUSES.has(availabilityStatus)) {
      const error = new Error('Availability status must be Available or Rented.');
      error.statusCode = 400;
      return next(error);
    }

    const property = await Property.findById(id);
    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (!property.owner || property.owner.toString() !== req.user._id.toString()) {
      const error = new Error('Not authorized to update this property status.');
      error.statusCode = 403;
      return next(error);
    }

    property.availabilityStatus = availabilityStatus;
    property.availability =
      availabilityStatus === 'Rented' ? 'Rented' : 'Available Now';
    await property.save();

    return res.status(200).json({
      success: true,
      message: `Property marked as ${availabilityStatus}.`,
      property,
    });
  } catch (error) {
    return next(error);
  }
};
