import { Building2, Home, Castle, LayoutGrid, ArrowRight } from 'lucide-react';
import './PropertyCategories.css';

const CATEGORIES = [
  {
    name: 'Apartments',
    filterValue: 'Apartment',
    count: '840+ Listings',
    description: 'Modern city living with skyline views and shared amenities.',
    icon: Building2,
  },
  {
    name: 'Independent Houses',
    filterValue: 'Independent House',
    count: '620+ Listings',
    description: 'Spacious family homes with private yards and quiet streets.',
    icon: Home,
  },
  {
    name: 'Villas',
    filterValue: 'Villa',
    count: '290+ Listings',
    description: 'Architectural retreats featuring pools, terraces, and privacy.',
    icon: Castle,
  },
  {
    name: 'Studio Apartments',
    filterValue: 'Studio Apartment',
    count: '510+ Listings',
    description: 'Smart, stylish spaces crafted for solo professionals.',
    icon: LayoutGrid,
  },
];

function PropertyCategories({ activeCategory, onSelectCategory }) {
  return (
    <section className="section section--alt categories" id="categories">
      <div className="container">
        <div className="section-header section-header--center">
          <span className="section-eyebrow">Browse By Style</span>
          <h2 className="section-title">Property Categories</h2>
          <p className="section-subtitle">
            Select a property type to quickly filter homes that match how you
            want to live.
          </p>
        </div>

        <div className="categories__grid">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            const isActive = activeCategory === category.filterValue;
            return (
              <button
                key={category.name}
                type="button"
                className={`category-card ${isActive ? 'category-card--active' : ''}`}
                onClick={() => onSelectCategory(category.filterValue)}
              >
                <div className="category-card__top">
                  <span className="category-card__icon">
                    <Icon size={24} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="category-card__count">{category.count}</span>
                </div>

                <h3 className="category-card__title">{category.name}</h3>
                <p className="category-card__desc">{category.description}</p>

                <span className="category-card__link">
                  <span>Explore {category.name}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default PropertyCategories;
