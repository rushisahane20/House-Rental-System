import MaintenanceRequest, {
  MAINTENANCE_CATEGORIES,
  MAINTENANCE_PRIORITIES,
  MAINTENANCE_STATUSES,
} from '../models/MaintenanceRequest.js';
import Property from '../models/Property.js';
import Notification from '../models/Notification.js';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const generateTicketCode = () => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString().slice(-3);
  return `MT-${new Date().getFullYear()}-${stamp}${rand}`;
};

export const createMaintenanceRequest = async (req, res, next) => {
  try {
    const {
      propertyId,
      category = 'Other',
      priority = 'Medium',
      title = '',
      description = '',
    } = req.body;

    if (!propertyId || !OBJECT_ID_REGEX.test(String(propertyId))) {
      const error = new Error('Please select a valid property.');
      error.statusCode = 400;
      return next(error);
    }

    if (!String(title).trim() || String(description).trim().length < 5) {
      const error = new Error(
        'Issue title and a description of at least 5 characters are required.'
      );
      error.statusCode = 400;
      return next(error);
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      const error = new Error('Property not found.');
      error.statusCode = 404;
      return next(error);
    }

    const ticket = await MaintenanceRequest.create({
      ticketCode: generateTicketCode(),
      tenant: req.user._id,
      owner: property.owner || null,
      property: property._id,
      category: MAINTENANCE_CATEGORIES.includes(category) ? category : 'Other',
      priority: MAINTENANCE_PRIORITIES.includes(priority) ? priority : 'Medium',
      title: String(title).trim(),
      description: String(description).trim(),
      status: 'Open',
    });

    if (property.owner) {
      await Notification.create({
        user: property.owner,
        type: 'general',
        title: `New Maintenance Ticket (${ticket.ticketCode})`,
        message: `${req.user.name} reported "${ticket.title}" (${ticket.priority} priority) at ${property.title}.`,
      });
    }

    const populated = await MaintenanceRequest.findById(ticket._id).populate(
      'property',
      'title location'
    );

    return res.status(201).json({
      success: true,
      message: 'Maintenance request submitted.',
      ticket: populated,
    });
  } catch (error) {
    return next(error);
  }
};

export const getTenantMaintenanceRequests = async (req, res, next) => {
  try {
    const tickets = await MaintenanceRequest.find({ tenant: req.user._id })
      .populate('property', 'title location')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      tickets,
    });
  } catch (error) {
    return next(error);
  }
};

export const getOwnerMaintenanceRequests = async (req, res, next) => {
  try {
    const ownerProps = await Property.find({ owner: req.user._id }).select('_id');
    const propIds = ownerProps.map((p) => p._id);

    const tickets = await MaintenanceRequest.find({
      $or: [{ owner: req.user._id }, { property: { $in: propIds } }],
    })
      .populate('property', 'title location')
      .populate('tenant', 'name email phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      tickets,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateMaintenanceStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, ownerNotes } = req.body;

    if (!OBJECT_ID_REGEX.test(id)) {
      const error = new Error('Invalid ticket ID.');
      error.statusCode = 400;
      return next(error);
    }

    if (!MAINTENANCE_STATUSES.includes(status)) {
      const error = new Error('Status must be Open, In Progress, or Resolved.');
      error.statusCode = 400;
      return next(error);
    }

    const ticket = await MaintenanceRequest.findById(id).populate('property');
    if (!ticket) {
      const error = new Error('Maintenance request not found.');
      error.statusCode = 404;
      return next(error);
    }

    const isOwner =
      ticket.property?.owner?.toString() === req.user._id.toString() ||
      ticket.owner?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      const error = new Error('Not authorized to update this maintenance ticket.');
      error.statusCode = 403;
      return next(error);
    }

    ticket.status = status;
    if (ownerNotes !== undefined) {
      ticket.ownerNotes = String(ownerNotes).trim();
    }
    ticket.resolvedAt = status === 'Resolved' ? new Date() : null;
    await ticket.save();

    await Notification.create({
      user: ticket.tenant,
      type: 'general',
      title: `Maintenance Update (${ticket.ticketCode})`,
      message: `Your ticket "${ticket.title}" is now marked as ${status}.`,
    });

    return res.status(200).json({
      success: true,
      message: `Ticket marked as ${status}.`,
      ticket,
    });
  } catch (error) {
    return next(error);
  }
};
