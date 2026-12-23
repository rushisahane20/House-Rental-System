import { useState } from 'react';
import {
  MapPin,
  Home,
  DollarSign,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import heroHouseImage from '../assets/images/hero-house.jpg';
import './HeroSection.css';

const PROPERTY_TYPE_OPTIONS = [
  'All Types',
  'Apartment',
  'Independent House',
  'Villa',
  'Studio Apartment',
];

function HeroSection({ onSearch }) {
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('All Types');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch({
      location: location.trim(),
      propertyType,
      minPrice: minPrice ? Number(minPrice) : null,
      maxPrice: maxPrice ? Number(maxPrice) : null,
    });
  };

  return (
    <section className="hero">
      <div className="hero__media" aria-hidden="true">
        <img
          src={heroHouseImage}
          alt=""
          className="hero__bg-image"
        />
        <div className="hero__overlay" />
      </div>

      <div className="container hero__container">
        <div className="hero__content">
          <div className="hero__pill">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>100% Verified Rental Homes Across Top Cities</span>
          </div>

          <h1 className="hero__title">
            Find Your Perfect Place to Call Home
          </h1>

          <p className="hero__subtitle">
            Discover curated apartments, independent houses, luxury villas, and
            modern studios. Transparent monthly pricing, instant tour booking,
            and trusted landlords in one seamless platform.
          </p>

          <div className="hero__stats">
            <div className="hero__stat">
              <strong>2,400+</strong>
              <span>Verified Listings</span>
            </div>
            <div className="hero__stat-divider" aria-hidden="true" />
            <div className="hero__stat">
              <strong>18,000+</strong>
              <span>Happy Tenants</span>
            </div>
            <div className="hero__stat-divider" aria-hidden="true" />
            <div className="hero__stat">
              <strong className="hero__rating">
                4.9 <Star size={16} fill="#f59e0b" color="#f59e0b" aria-hidden="true" />
              </strong>
              <span>Average Rating</span>
            </div>
          </div>
        </div>

        <form
          className="hero-search"
          onSubmit={handleSubmit}
          aria-label="Search rental properties"
        >
          <div className="hero-search__field">
            <label htmlFor="search-location" className="hero-search__label">
              <MapPin size={15} aria-hidden="true" />
              Location
            </label>
            <input
              id="search-location"
              type="text"
              className="hero-search__input"
              placeholder="City, neighborhood, or ZIP"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="hero-search__field">
            <label htmlFor="search-type" className="hero-search__label">
              <Home size={15} aria-hidden="true" />
              Property Type
            </label>
            <select
              id="search-type"
              className="hero-search__input hero-search__select"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
            >
              {PROPERTY_TYPE_OPTIONS.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="hero-search__field">
            <label htmlFor="search-min-price" className="hero-search__label">
              <DollarSign size={15} aria-hidden="true" />
              Min Price
            </label>
            <input
              id="search-min-price"
              type="number"
              min="0"
              step="100"
              className="hero-search__input"
              placeholder="$1,000"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>

          <div className="hero-search__field">
            <label htmlFor="search-max-price" className="hero-search__label">
              <DollarSign size={15} aria-hidden="true" />
              Max Price
            </label>
            <input
              id="search-max-price"
              type="number"
              min="0"
              step="100"
              className="hero-search__input"
              placeholder="$6,000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn--accent hero-search__submit">
            <Search size={18} aria-hidden="true" />
            <span>Search</span>
          </button>
        </form>
      </div>
    </section>
  );
}

export default HeroSection;
