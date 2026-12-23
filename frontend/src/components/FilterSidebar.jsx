import { SlidersHorizontal, RotateCcw, X } from 'lucide-react';
import './FilterSidebar.css';

const PROPERTY_TYPES = [
  'Apartment',
  'Independent House',
  'Villa',
  'Studio Apartment',
];

const BEDROOM_OPTIONS = [
  { label: '1 BHK', value: '1' },
  { label: '2 BHK', value: '2' },
  { label: '3 BHK', value: '3' },
  { label: '4+ BHK', value: '4+' },
];

const FURNISHING_OPTIONS = [
  'Fully Furnished',
  'Semi Furnished',
  'Unfurnished',
];

const AMENITY_OPTIONS = [
  'Parking',
  'Wi-Fi',
  'Swimming Pool',
  'Gym',
  'Security',
  'Balcony',
];

function FilterSidebar({
  filters,
  onToggleArrayFilter,
  onMaxPriceChange,
  onClearFilters,
  activeFilterCount,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && (
        <div
          className="filter-sidebar__backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`filter-sidebar ${isOpen ? 'filter-sidebar--open' : ''}`}
        aria-label="Property Filters"
      >
        <div className="filter-sidebar__header">
          <div className="filter-sidebar__title-group">
            <SlidersHorizontal size={18} aria-hidden="true" />
            <h2>Filters</h2>
            {activeFilterCount > 0 && (
              <span className="filter-sidebar__count">{activeFilterCount}</span>
            )}
          </div>

          <div className="filter-sidebar__header-actions">
            {activeFilterCount > 0 && (
              <button
                type="button"
                className="filter-sidebar__reset"
                onClick={onClearFilters}
              >
                <RotateCcw size={14} aria-hidden="true" />
                Reset
              </button>
            )}
            <button
              type="button"
              className="filter-sidebar__close"
              onClick={onClose}
              aria-label="Close filters"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="filter-sidebar__body">
          {/* Price Range Slider */}
          <div className="filter-group">
            <div className="filter-group__header">
              <h3 className="filter-group__title">Price Range</h3>
              <span className="filter-group__value">
                ₹{filters.minPrice.toLocaleString('en-IN')} – ₹
                {filters.maxPrice.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="filter-range">
              <input
                type="range"
                min={5000}
                max={50000}
                step={1000}
                value={filters.maxPrice}
                onChange={(e) => onMaxPriceChange(Number(e.target.value))}
                className="filter-range__slider"
                aria-label="Maximum monthly rent in INR"
              />
              <div className="filter-range__scale">
                <span>₹5,000</span>
                <span>₹25,000</span>
                <span>₹50,000</span>
              </div>
            </div>
          </div>

          {/* Property Type */}
          <div className="filter-group">
            <h3 className="filter-group__title">Property Type</h3>
            <div className="filter-checkbox-list">
              {PROPERTY_TYPES.map((type) => {
                const checked = filters.propertyTypes.includes(type);
                return (
                  <label key={type} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleArrayFilter('propertyTypes', type)}
                    />
                    <span>{type}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Bedrooms */}
          <div className="filter-group">
            <h3 className="filter-group__title">Bedrooms</h3>
            <div className="filter-pill-grid">
              {BEDROOM_OPTIONS.map((option) => {
                const active = filters.bedrooms.includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    className={`filter-pill ${active ? 'filter-pill--active' : ''}`}
                    onClick={() => onToggleArrayFilter('bedrooms', option.value)}
                    aria-pressed={active}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Furnishing */}
          <div className="filter-group">
            <h3 className="filter-group__title">Furnishing</h3>
            <div className="filter-checkbox-list">
              {FURNISHING_OPTIONS.map((status) => {
                const checked = filters.furnishings.includes(status);
                return (
                  <label key={status} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleArrayFilter('furnishings', status)}
                    />
                    <span>{status}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Amenities */}
          <div className="filter-group filter-group--last">
            <h3 className="filter-group__title">Amenities</h3>
            <div className="filter-checkbox-list">
              {AMENITY_OPTIONS.map((amenity) => {
                const checked = filters.amenities.includes(amenity);
                return (
                  <label key={amenity} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleArrayFilter('amenities', amenity)}
                    />
                    <span>{amenity}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="filter-sidebar__mobile-footer">
          <button
            type="button"
            className="btn btn--accent filter-sidebar__apply-btn"
            onClick={onClose}
          >
            Show Results
          </button>
        </div>
      </aside>
    </>
  );
}

export default FilterSidebar;
