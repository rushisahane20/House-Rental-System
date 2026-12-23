import { Link } from 'react-router-dom';
import {
  MapPin,
  BedDouble,
  Calendar,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { resolvePropertyImage } from '../../services/tenantService';
import './OwnerPropertyCard.css';

function OwnerPropertyCard({
  property,
  onToggleStatus,
  onRequestDelete,
}) {
  const isAvailable = property.availabilityStatus !== 'Rented';
  const rent = property.rent ?? property.price ?? 0;
  const createdDate = new Date(property.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article className="owner-prop-card">
      <div className="owner-prop-card__media">
        <img
          src={resolvePropertyImage(property)}
          alt={property.title}
          loading="lazy"
        />
        <span className="owner-prop-card__type">
          {property.propertyType || property.type}
        </span>
        <span
          className={`owner-prop-card__status ${
            isAvailable
              ? 'owner-prop-card__status--available'
              : 'owner-prop-card__status--rented'
          }`}
        >
          {property.availabilityStatus || 'Available'}
        </span>
      </div>

      <div className="owner-prop-card__body">
        <div className="owner-prop-card__title-row">
          <h3>{property.title}</h3>
          <strong>₹{rent.toLocaleString('en-IN')}/mo</strong>
        </div>

        <p className="owner-prop-card__loc">
          <MapPin size={14} aria-hidden="true" />
          <span>{property.location}</span>
        </p>

        <div className="owner-prop-card__meta">
          <span>
            <BedDouble size={15} aria-hidden="true" />
            {property.bedrooms} BHK
          </span>
          <span>
            <Calendar size={14} aria-hidden="true" />
            Listed {createdDate}
          </span>
        </div>

        <div className="owner-prop-card__actions">
          <Link
            to={`/property/${property.externalId || property._id}`}
            className="btn btn--outline owner-prop-card__btn"
          >
            <Eye size={14} aria-hidden="true" />
            View
          </Link>

          <Link
            to={`/dashboard/owner/edit-property/${property._id}`}
            className="btn btn--outline owner-prop-card__btn"
          >
            <Pencil size={14} aria-hidden="true" />
            Edit
          </Link>

          <button
            type="button"
            className="btn btn--outline owner-prop-card__btn"
            onClick={() =>
              onToggleStatus(
                property._id,
                isAvailable ? 'Rented' : 'Available'
              )
            }
          >
            {isAvailable ? (
              <>
                <KeyRound size={14} aria-hidden="true" />
                Mark Rented
              </>
            ) : (
              <>
                <CheckCircle2 size={14} aria-hidden="true" />
                Mark Available
              </>
            )}
          </button>

          <button
            type="button"
            className="btn owner-prop-card__delete"
            onClick={() => onRequestDelete(property)}
            aria-label={`Delete ${property.title}`}
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default OwnerPropertyCard;
