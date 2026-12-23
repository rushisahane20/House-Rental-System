import { RotateCcw, SearchX } from 'lucide-react';
import PropertyCard from './PropertyCard';
import './FeaturedProperties.css';

function FeaturedProperties({
  properties,
  favorites,
  onToggleFavorite,
  onViewDetails,
  hasActiveFilters,
  onResetFilters,
}) {
  return (
    <section className="section featured" id="featured-properties">
      <div className="container">
        <div className="featured__top">
          <div className="section-header featured__header">
            <span className="section-eyebrow">Handpicked Rentals</span>
            <h2 className="section-title">Featured Properties</h2>
            <p className="section-subtitle">
              Explore top-rated homes inspected for comfort, architecture, and
              neighborhood convenience.
            </p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn--outline featured__reset"
              onClick={onResetFilters}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Reset Filters
            </button>
          )}
        </div>

        {properties.length > 0 ? (
          <div className="featured__grid">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isFavorite={favorites.includes(property.id)}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        ) : (
          <div className="featured__empty">
            <SearchX size={40} aria-hidden="true" />
            <h3>No properties match your filters</h3>
            <p>
              Try broadening your location, property type, or price range to see
              more available rentals.
            </p>
            <button
              type="button"
              className="btn btn--accent"
              onClick={onResetFilters}
            >
              Show All Featured Properties
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedProperties;
