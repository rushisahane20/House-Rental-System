import mongoose from 'mongoose';

export const BOOKING_STATUSES = [
  'Pending',
  'Confirmed',
  'Rejected',
  'Cancelled',
  'Completed',
];

export const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Refunded'];

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Tenant reference is required'],
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Property reference is required'],
    },
    tenantName: {
      type: String,
      trim: true,
      default: '',
    },
    tenantEmail: {
      type: String,
      trim: true,
      default: '',
    },
    tenantPhone: {
      type: String,
      trim: true,
      default: '',
    },
    monthlyRent: {
      type: Number,
      required: [true, 'Monthly rent is required'],
      min: [0, 'Monthly rent cannot be negative'],
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: [0, 'Security deposit cannot be negative'],
    },
    rentalDuration: {
      type: Number,
      default: 12,
      min: [1, 'Rental duration must be at least 1 month'],
      max: [60, 'Rental duration cannot exceed 60 months'],
    },
    totalRent: {
      type: Number,
      default: 0,
      min: 0,
    },
    estimatedTotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    payableNow: {
      type: Number,
      default: 0,
      min: 0,
    },
    numberOfTenants: {
      type: Number,
      default: 1,
      min: [1, 'At least 1 tenant is required'],
      max: [15, 'Number of tenants cannot exceed 15'],
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
    moveInDate: {
      type: Date,
      required: [true, 'Move-in date is required'],
    },
    status: {
      type: String,
      enum: {
        values: BOOKING_STATUSES,
        message: 'Invalid booking status',
      },
      default: 'Pending',
    },
    paymentStatus: {
      type: String,
      enum: {
        values: PAYMENT_STATUSES,
        message: 'Invalid payment status',
      },
      default: 'Pending',
    },
    razorpayOrderId: {
      type: String,
      default: '',
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      default: '',
      trim: true,
    },
    razorpaySignature: {
      type: String,
      default: '',
      trim: true,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    paymentFailureReason: {
      type: String,
      default: '',
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ property: 1, status: 1 });
bookingSchema.index({ tenant: 1, createdAt: -1 });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
