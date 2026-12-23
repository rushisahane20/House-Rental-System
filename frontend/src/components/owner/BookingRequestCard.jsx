import {
  Calendar,
  Clock,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  Eye,
  User,
} from 'lucide-react';
import { resolvePropertyImage } from '../../services/tenantService';
import './BookingRequestCard.css';

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

function BookingRequestCard({
  booking,
  onAccept,
  onReject,
  onViewDetails,
}) {
  const property = booking.property || {};
  const tenant = booking.tenant || {};
  const statusSlug = (booking.status || 'Pending').toLowerCase();
  const isPending = booking.status === 'Pending';

  return (
    <article className="req-card">
      <div className="req-card__media">
        <img
          src={resolvePropertyImage(property)}
          alt={property.title || 'Property'}
        />
      </div>

      <div className="req-card__body">
        <div className="req-card__top">
          <div>
            <span className="req-card__code">{booking.bookingCode}</span>
            <h3>{property.title || 'Property Listing'}</h3>
          </div>
          <span className={`status-pill status-pill--${statusSlug}`}>
            {booking.status}
          </span>
        </div>

        <div className="req-card__tenant">
          <span>
            <User size={14} aria-hidden="true" />
            <strong>{tenant.name || 'Tenant'}</strong>
          </span>
          {tenant.email && (
            <span>
              <Mail size={14} aria-hidden="true" />
              {tenant.email}
            </span>
          )}
          {tenant.phone && (
            <span>
              <Phone size={14} aria-hidden="true" />
              {tenant.phone}
            </span>
          )}
        </div>

        <div className="req-card__meta">
          <span>
            <strong>₹{(booking.monthlyRent || 0).toLocaleString('en-IN')}</strong>/mo
          </span>
          <span>
            <Calendar size={14} aria-hidden="true" />
            Move-in: {formatDate(booking.moveInDate)}
          </span>
          <span>
            <Clock size={14} aria-hidden="true" />
            Duration: {booking.rentalDuration || 12} months
          </span>
          <span>
            Requested: {formatDate(booking.bookingDate || booking.createdAt)}
          </span>
        </div>
      </div>

      <div className="req-card__actions">
        <button
          type="button"
          className="btn btn--outline req-card__btn"
          onClick={() => onViewDetails(booking)}
        >
          <Eye size={15} aria-hidden="true" />
          Details
        </button>

        {isPending && (
          <>
            <button
              type="button"
              className="btn btn--accent req-card__btn"
              onClick={() => onAccept(booking)}
            >
              <CheckCircle2 size={15} aria-hidden="true" />
              Accept
            </button>

            <button
              type="button"
              className="btn req-card__reject-btn"
              onClick={() => onReject(booking)}
            >
              <XCircle size={15} aria-hidden="true" />
              Reject
            </button>
          </>
        )}
      </div>
    </article>
  );
}

export default BookingRequestCard;
