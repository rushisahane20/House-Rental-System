import mongoose from 'mongoose';

export const MAINTENANCE_CATEGORIES = [
  'Plumbing',
  'Electrical',
  'Wi-Fi / Internet',
  'Appliance',
  'Cleaning',
  'Other',
];

export const MAINTENANCE_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
export const MAINTENANCE_STATUSES = ['Open', 'In Progress', 'Resolved'];

const maintenanceRequestSchema = new mongoose.Schema(
  {
    ticketCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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
      required: true,
    },
    category: {
      type: String,
      enum: MAINTENANCE_CATEGORIES,
      default: 'Other',
    },
    priority: {
      type: String,
      enum: MAINTENANCE_PRIORITIES,
      default: 'Medium',
    },
    title: {
      type: String,
      required: [true, 'Issue title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Issue description is required'],
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: MAINTENANCE_STATUSES,
      default: 'Open',
    },
    ownerNotes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const MaintenanceRequest = mongoose.model(
  'MaintenanceRequest',
  maintenanceRequestSchema
);

export default MaintenanceRequest;
