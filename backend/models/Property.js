import mongoose from 'mongoose';

const PROPERTY_TYPES = [
  'Apartment',
  'Independent House',
  'Villa',
  'Studio Apartment',
];

const propertySchema = new mongoose.Schema(
  {
    externalId: {
      type: Number,
      unique: true,
      sparse: true,
    },
    propertyCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: PROPERTY_TYPES,
    },
    propertyType: {
      type: String,
      enum: PROPERTY_TYPES,
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Rent cannot be negative'],
    },
    rent: {
      type: Number,
      min: [0, 'Rent cannot be negative'],
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: [0, 'Security deposit cannot be negative'],
    },
    availableFrom: {
      type: Date,
      default: Date.now,
    },
    country: {
      type: String,
      default: 'India',
      trim: true,
    },
    state: {
      type: String,
      default: '',
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    locality: {
      type: String,
      default: '',
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    pinCode: {
      type: String,
      default: '',
      trim: true,
    },
    bedrooms: {
      type: Number,
      required: true,
      min: 1,
    },
    bathrooms: {
      type: Number,
      required: true,
      min: 1,
    },
    balconies: {
      type: Number,
      default: 1,
      min: 0,
    },
    area: {
      type: Number,
      required: true,
      min: 100,
    },
    floorNumber: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalFloors: {
      type: Number,
      default: 1,
      min: 1,
    },
    furnishing: {
      type: String,
      enum: ['Fully Furnished', 'Semi Furnished', 'Unfurnished'],
      default: 'Semi Furnished',
    },
    amenities: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      default: '',
    },
    images: {
      type: [String],
      default: [],
    },
    availabilityStatus: {
      type: String,
      enum: ['Available', 'Rented'],
      default: 'Available',
    },
    approvalStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true,
    },
    availability: {
      type: String,
      default: 'Available Now',
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.pre('validate', function syncAliases(next) {
  if (this.propertyType && !this.type) {
    this.type = this.propertyType;
  } else if (this.type && !this.propertyType) {
    this.propertyType = this.type;
  }

  if (this.rent !== undefined && this.price === undefined) {
    this.price = this.rent;
  } else if (this.price !== undefined && this.rent === undefined) {
    this.rent = this.price;
  }

  if (this.images?.length > 0 && !this.image) {
    this.image = this.images[0];
  } else if (this.image && (!this.images || this.images.length === 0)) {
    this.images = [this.image];
  }

  if (!this.location) {
    const parts = [this.locality, this.city].filter(Boolean);
    this.location = parts.join(', ');
  }

  if (this.availabilityStatus === 'Rented') {
    this.availability = 'Rented';
  } else if (!this.availability || this.availability === 'Rented') {
    this.availability = 'Available Now';
  }

  next();
});

propertySchema.index({ city: 1, type: 1, price: 1 });
propertySchema.index({ approvalStatus: 1, availabilityStatus: 1, createdAt: -1 });

const Property = mongoose.model('Property', propertySchema);

export default Property;
