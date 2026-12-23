import {
  Heart,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  ArrowUpRight,
  Sofa,
  Star,
  Scale,
} from 'lucide-react';
import fallbackPropertyImg from '../assets/images/property-1.jpg';
import './PropertyCard.css';

function formatPrice(price, currency) {
  if (currency === 'INR') {
    return `₹${price.toLocaleString('en-IN')}`;
  }
  return `$${price.toLocaleString('en-US')}`;
}

function PropertyCard({
  property,
  isFavorite,
  onToggleFavorite,
  onViewDetails,
  isCompared = false,
  onToggleCompare,
}) {
  const formattedPrice = formatPrice(property.price, property.currency);

  return (
    <article className="property-card">
      <div className="property-card__media">
        <img
          src={property.image || fallbackPropertyImg}
          alt={property.title}
          className="property-card__image"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = fallbackPropertyImg;
          }}
        />

        <div className="property-card__badges">
          <span className="property-card__badge">{property.type}</span>
          {property.availability && (
            <span className="property-card__badge property-card__badge--availability">
              {property.availability}
            </span>
          )}
        </div>

        <button
          type="button"
          className={`property-card__fav ${isFavorite ? 'property-card__fav--active' : ''}`}
          onClick={() => onToggleFavorite(property.id)}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Remove ${property.title} from favourites`
              : `Save ${property.title} to favourites`
          }
        >
          <Heart
            size={18}
            fill={isFavorite ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>

        <div className="property-card__price-tag">
          <strong>{formattedPrice}</strong>
          <span>/ mo</span>
        </div>
      </div>

      <div className="property-card__body">
        <h3 className="property-card__title">{property.title}</h3>

        <p className="property-card__location">
          <MapPin size={15} aria-hidden="true" />
          <span>{property.location}</span>
        </p>

        {property.furnishing && (
          <div className="property-card__meta">
            <span className="property-card__furnishing">
              <Sofa size={14} aria-hidden="true" />
              {property.furnishing}
            </span>
            {property.reviewCount > 0 && (
              <span className="property-card__rating">
                <Star size={13} fill="#f59e0b" color="#f59e0b" aria-hidden="true" />
                {Number(property.averageRating || 0).toFixed(1)} ({property.reviewCount})
              </span>
            )}
          </div>
        )}

        <div className="property-card__specs">
          <span className="property-card__spec">
            <BedDouble size={16} aria-hidden="true" />
            {property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}
          </span>
          <span className="property-card__spec">
            <Bath size={16} aria-hidden="true" />
            {property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}
          </span>
          <span className="property-card__spec">
            <Maximize2 size={15} aria-hidden="true" />
            {property.area.toLocaleString()} sq ft
          </span>
        </div>

        <div className="property-card__footer">
          <button
            type="button"
            className="btn btn--primary property-card__cta"
            onClick={() => onViewDetails(property)}
          >
            <span>View Details</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>

          {onToggleCompare && (
            <button
              type="button"
              className={`btn btn--outline property-card__compare ${
                isCompared ? 'property-card__compare--active' : ''
              }`}
              onClick={() => onToggleCompare(property)}
              aria-pressed={isCompared}
              title={isCompared ? 'Remove from comparison' : 'Compare property'}
            >
              <Scale size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default PropertyCard;
