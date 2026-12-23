import { Link } from 'react-router-dom';
import { MapPin, Calendar, ArrowUpRight } from 'lucide-react';
import { resolvePropertyImage } from '../../services/tenantService';
import './BookingCard.css';

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

function BookingCard({ booking }) {
  const property = booking.property || {};
  const propertyRouteId = property.externalId || property._id || '';
  const statusSlug = (booking.status || 'Pending').toLowerCase();

  return (
    <article className="booking-card-item">
      <div className="booking-card-item__media">
        <img
          src={resolvePropertyImage(property)}
          alt={property.title || 'Booked property'}
        />
      </div>

      <div className="booking-card-item__body">
        <div className="booking-card-item__top">
          <div>
            <h3>{property.title || 'Property Listing'}</h3>
            <p className="booking-card-item__loc">
              <MapPin size={14} aria-hidden="true" />
              <span>{property.location || 'Location unavailable'}</span>
            </p>
          </div>
          <span className={`status-pill status-pill--${statusSlug}`}>
            {booking.status}
          </span>
        </div>

        <div className="booking-card-item__meta">
          <span>
            <strong>₹{(booking.monthlyRent || 0).toLocaleString('en-IN')}</strong>
            /mo
          </span>
          <span>
            <Calendar size={14} aria-hidden="true" />
            Booked: {formatDate(booking.bookingDate || booking.createdAt)}
          </span>
          <span>
            <Calendar size={14} aria-hidden="true" />
            Move-in: {formatDate(booking.moveInDate)}
          </span>
        </div>
      </div>

      <div className="booking-card-item__actions">
        {propertyRouteId ? (
          <Link
            to={`/property/${propertyRouteId}`}
            className="btn btn--outline booking-card-item__btn"
          >
            View Details
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}

export default BookingCard;
