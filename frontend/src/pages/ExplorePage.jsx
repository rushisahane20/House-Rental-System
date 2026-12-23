import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  Search,
  MapPin,
  Home,
  IndianRupee,
  RotateCcw,
  SlidersHorizontal,
  ArrowUpDown,
  SearchX,
  ChevronLeft,
  Loader2,
  LayoutGrid,
  Map as MapIcon,
} from 'lucide-react';
import FilterSidebar from '../components/FilterSidebar';
import PropertyCard from '../components/PropertyCard';
import CompareDrawer from '../components/CompareDrawer';
import PropertyMapView from '../components/PropertyMapView';
import EXPLORE_PROPERTIES from '../data/exploreProperties';
import { useAuth } from '../context/AuthContext';
import {
  fetchPublicProperties,
  fetchTenantFavourites,
  addFavouriteProperty,
  removeFavouriteProperty,
  resolvePropertyImage,
} from '../services/tenantService';
import './ExplorePage.css';

const ITEMS_PER_PAGE = 6;
const MIN_RENT = 5000;
const DEFAULT_MAX_RENT = 50000;

const PROPERTY_TYPE_OPTIONS = [
  'All Types',
  'Apartment',
  'Independent House',
  'Villa',
  'Studio Apartment',
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

const mapApiProperty = (p) => ({
  id: p._id,
  routeId: p.externalId || p._id,
  mongoId: p._id,
  externalId: p.externalId,
  title: p.title,
  type: p.propertyType || p.type,
  location: p.location,
  city: p.city || '',
  price: Number(p.rent ?? p.price) || 0,
  currency: 'INR',
  bedrooms: Number(p.bedrooms) || 1,
  bathrooms: Number(p.bathrooms) || 1,
  area: Number(p.area) || 500,
  furnishing: p.furnishing || 'Semi Furnished',
  availability:
    p.availabilityStatus === 'Rented'
      ? 'Rented'
      : p.availability || 'Available Now',
  amenities: p.amenities || [],
  recommendedScore: p.owner ? 100 : 90,
  createdAt: p.createdAt || new Date().toISOString(),
  image: resolvePropertyImage(p),
  description: p.description || '',
  averageRating: p.averageRating || 0,
  reviewCount: p.reviewCount || 0,
});

const createDefaultFilters = (initialType = '', maxRent = DEFAULT_MAX_RENT) => ({
  location: '',
  propertyTypes: initialType ? [initialType] : [],
  minPrice: MIN_RENT,
  maxPrice: maxRent,
  bedrooms: [],
  furnishings: [],
  amenities: [],
});

function ExplorePage() {
  const navigate = useNavigate();
  const { isAuthenticated, user, showNotification } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTypeParam = searchParams.get('type') || '';

  const [allProperties, setAllProperties] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [maxRentLimit, setMaxRentLimit] = useState(DEFAULT_MAX_RENT);

  const [filters, setFilters] = useState(() =>
    createDefaultFilters(
      PROPERTY_TYPE_OPTIONS.includes(initialTypeParam) ? initialTypeParam : ''
    )
  );

  // Local search bar inputs synced with filters
  const [searchLocation, setSearchLocation] = useState('');
  const [searchType, setSearchType] = useState(
    PROPERTY_TYPE_OPTIONS.includes(initialTypeParam) ? initialTypeParam : 'All Types'
  );
  const [searchMinPrice, setSearchMinPrice] = useState('');
  const [searchMaxPrice, setSearchMaxPrice] = useState('');

  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [favorites, setFavorites] = useState([]);
  const [compareList, setCompareList] = useState([]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Fetch live properties from MongoDB so newly added Owner properties appear immediately
  useEffect(() => {
    let active = true;
    setLoadingProperties(true);

    fetchPublicProperties({ limit: 50 })
      .then((data) => {
        if (!active) return;
        const mapped = (data.properties || []).map(mapApiProperty);
        const list = mapped.length > 0 ? mapped : EXPLORE_PROPERTIES;
        const highest = list.reduce((max, p) => Math.max(max, p.price), DEFAULT_MAX_RENT);
        const upperLimit = Math.ceil(highest / 5000) * 5000;

        setAllProperties(list);
        setMaxRentLimit(upperLimit);
        setFilters((prev) => ({
          ...prev,
          maxPrice: Math.max(prev.maxPrice, upperLimit),
        }));
      })
      .catch(() => {
        if (active) setAllProperties(EXPLORE_PROPERTIES);
      })
      .finally(() => {
        if (active) setLoadingProperties(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Load MongoDB favourites for logged-in tenants
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'tenant') return;
    fetchTenantFavourites()
      .then((data) => {
        const ids = (data.favourites || []).map((f) => f._id);
        setFavorites(ids);
      })
      .catch(() => {});
  }, [isAuthenticated, user]);

  // Sync if user navigates via Footer category links (/explore?type=Villa)
  useEffect(() => {
    const typeFromUrl = searchParams.get('type') || '';
    if (typeFromUrl && PROPERTY_TYPE_OPTIONS.includes(typeFromUrl)) {
      setFilters((prev) => ({
        ...prev,
        propertyTypes: [typeFromUrl],
      }));
      setSearchType(typeFromUrl);
      setCurrentPage(1);
    }
  }, [searchParams]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.location.trim()) count += 1;
    count += filters.propertyTypes.length;
    if (filters.minPrice > MIN_RENT || filters.maxPrice < maxRentLimit) count += 1;
    count += filters.bedrooms.length;
    count += filters.furnishings.length;
    count += filters.amenities.length;
    return count;
  }, [filters, maxRentLimit]);

  const filteredAndSortedProperties = useMemo(() => {
    const query = filters.location.trim().toLowerCase();

    const filtered = allProperties.filter((property) => {
      if (query) {
        const haystack = `${property.title} ${property.location} ${property.city}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (
        filters.propertyTypes.length > 0 &&
        !filters.propertyTypes.includes(property.type)
      ) {
        return false;
      }

      if (property.price < filters.minPrice || property.price > filters.maxPrice) {
        return false;
      }

      if (filters.bedrooms.length > 0) {
        const matchesBedrooms = filters.bedrooms.some((b) =>
          b === '4+' ? property.bedrooms >= 4 : property.bedrooms === Number(b)
        );
        if (!matchesBedrooms) return false;
      }

      if (
        filters.furnishings.length > 0 &&
        !filters.furnishings.includes(property.furnishing)
      ) {
        return false;
      }

      if (filters.amenities.length > 0) {
        const hasAllAmenities = filters.amenities.every((amenity) =>
          property.amenities.includes(amenity)
        );
        if (!hasAllAmenities) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      sorted.sort((a, b) => b.recommendedScore - a.recommendedScore);
    }

    return sorted;
  }, [allProperties, filters, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedProperties.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProperties = useMemo(() => {
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedProperties.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [filteredAndSortedProperties, safePage]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const parsedMin = searchMinPrice
      ? Math.max(MIN_RENT, Number(searchMinPrice))
      : MIN_RENT;
    const parsedMax = searchMaxPrice
      ? Math.min(maxRentLimit, Number(searchMaxPrice))
      : maxRentLimit;
    const normalizedMin = Math.min(parsedMin, parsedMax);
    const normalizedMax = Math.max(parsedMin, parsedMax);

    setFilters((prev) => ({
      ...prev,
      location: searchLocation.trim(),
      propertyTypes: searchType === 'All Types' ? [] : [searchType],
      minPrice: normalizedMin,
      maxPrice: normalizedMax,
    }));
    setCurrentPage(1);
  };

  const handleToggleArrayFilter = (key, value) => {
    setFilters((prev) => {
      const currentValues = prev[key];
      const nextValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];

      if (key === 'propertyTypes') {
        setSearchType(nextValues.length === 1 ? nextValues[0] : 'All Types');
      }

      return { ...prev, [key]: nextValues };
    });
    setCurrentPage(1);
  };

  const handleMaxPriceSliderChange = (nextMax) => {
    setFilters((prev) => ({
      ...prev,
      minPrice: Math.min(prev.minPrice, nextMax),
      maxPrice: nextMax,
    }));
    setSearchMaxPrice(nextMax < maxRentLimit ? String(nextMax) : '');
    setCurrentPage(1);
  };

  const handleClearAllFilters = () => {
    setFilters(createDefaultFilters('', maxRentLimit));
    setSearchLocation('');
    setSearchType('All Types');
    setSearchMinPrice('');
    setSearchMaxPrice('');
    setSortBy('newest');
    setCurrentPage(1);
    if (searchParams.has('type')) {
      setSearchParams({});
    }
  };

  const handleToggleFavorite = async (propertyId) => {
    const isFav = favorites.includes(propertyId);
    if (!isAuthenticated) {
      setFavorites((prev) =>
        isFav ? prev.filter((id) => id !== propertyId) : [...prev, propertyId]
      );
      return;
    }

    try {
      if (isFav) {
        await removeFavouriteProperty(propertyId);
        setFavorites((prev) => prev.filter((id) => id !== propertyId));
        showNotification('success', 'Removed from saved properties.');
      } else {
        await addFavouriteProperty(propertyId);
        setFavorites((prev) => [...prev, propertyId]);
        showNotification('success', 'Property saved to your favourites.');
      }
    } catch (err) {
      showNotification('error', err.message || 'Unable to update favourite.');
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 220, behavior: 'smooth' });
  };

  const handleToggleCompare = (property) => {
    setCompareList((prev) => {
      const exists = prev.some((item) => item.id === property.id);
      if (exists) {
        return prev.filter((item) => item.id !== property.id);
      }
      if (prev.length >= 3) {
        showNotification('error', 'You can compare up to 3 properties at a time.');
        return prev;
      }
      return [...prev, property];
    });
  };

  return (
    <div className="explore-page">
      {/* 1. Page Header & Breadcrumb */}
      <section className="explore-header">
        <div className="container">
          <nav className="explore-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={15} aria-hidden="true" />
            <span aria-current="page">Explore Properties</span>
          </nav>

          <div className="explore-header__row">
            <div>
              <h1 className="explore-header__title">Explore Properties</h1>
              <p className="explore-header__subtitle">
                Discover the perfect home that matches your lifestyle.
              </p>
            </div>

            <div className="explore-header__count-pill">
              <strong>{allProperties.length}</strong>
              <span>Total Available Properties</span>
            </div>
          </div>

          {/* 2. Search Section */}
          <form
            className="explore-search"
            onSubmit={handleSearchSubmit}
            aria-label="Search rental properties"
          >
            <div className="explore-search__field">
              <label htmlFor="explore-location" className="explore-search__label">
                <MapPin size={14} aria-hidden="true" />
                City or Location
              </label>
              <input
                id="explore-location"
                type="text"
                className="explore-search__input"
                placeholder="e.g. Bengaluru, Mumbai, Pune..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
              />
            </div>

            <div className="explore-search__field">
              <label htmlFor="explore-type" className="explore-search__label">
                <Home size={14} aria-hidden="true" />
                Property Type
              </label>
              <select
                id="explore-type"
                className="explore-search__input"
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
              >
                {PROPERTY_TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="explore-search__field">
              <label htmlFor="explore-min-price" className="explore-search__label">
                <IndianRupee size={14} aria-hidden="true" />
                Min Price
              </label>
              <input
                id="explore-min-price"
                type="number"
                min={MIN_RENT}
                max={maxRentLimit}
                step={1000}
                className="explore-search__input"
                placeholder="₹5,000"
                value={searchMinPrice}
                onChange={(e) => setSearchMinPrice(e.target.value)}
              />
            </div>

            <div className="explore-search__field">
              <label htmlFor="explore-max-price" className="explore-search__label">
                <IndianRupee size={14} aria-hidden="true" />
                Max Price
              </label>
              <input
                id="explore-max-price"
                type="number"
                min={MIN_RENT}
                max={maxRentLimit}
                step={1000}
                className="explore-search__input"
                placeholder={`₹${maxRentLimit.toLocaleString('en-IN')}`}
                value={searchMaxPrice}
                onChange={(e) => setSearchMaxPrice(e.target.value)}
              />
            </div>

            <div className="explore-search__actions">
              <button type="submit" className="btn btn--accent explore-search__btn">
                <Search size={17} aria-hidden="true" />
                Search
              </button>
              <button
                type="button"
                className="btn btn--outline explore-search__clear"
                onClick={handleClearAllFilters}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Clear
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 3 & 4. Sidebar + Property Grid */}
      <section className="explore-content">
        <div className="container explore-layout">
          <FilterSidebar
            filters={filters}
            onToggleArrayFilter={handleToggleArrayFilter}
            onMaxPriceChange={handleMaxPriceSliderChange}
            onClearFilters={handleClearAllFilters}
            activeFilterCount={activeFilterCount}
            isOpen={mobileFiltersOpen}
            onClose={() => setMobileFiltersOpen(false)}
          />

          <div className="explore-main">
            {/* Toolbar: Results summary, mobile filter trigger, sorting */}
            <div className="explore-toolbar">
              <div className="explore-toolbar__left">
                <button
                  type="button"
                  className="btn btn--outline explore-toolbar__filter-btn"
                  onClick={() => setMobileFiltersOpen(true)}
                >
                  <SlidersHorizontal size={16} aria-hidden="true" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="explore-toolbar__badge">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <p className="explore-toolbar__summary">
                  Showing{' '}
                  <strong>{filteredAndSortedProperties.length}</strong> of{' '}
                  <strong>{allProperties.length}</strong> properties
                </p>
              </div>

              <div className="explore-toolbar__sort">
                <div className="explore-view-toggle" role="group" aria-label="View mode">
                  <button
                    type="button"
                    className={`explore-view-btn ${viewMode === 'grid' ? 'explore-view-btn--active' : ''}`}
                    onClick={() => setViewMode('grid')}
                    aria-pressed={viewMode === 'grid'}
                  >
                    <LayoutGrid size={15} aria-hidden="true" />
                    Grid
                  </button>
                  <button
                    type="button"
                    className={`explore-view-btn ${viewMode === 'map' ? 'explore-view-btn--active' : ''}`}
                    onClick={() => setViewMode('map')}
                    aria-pressed={viewMode === 'map'}
                  >
                    <MapIcon size={15} aria-hidden="true" />
                    Map
                  </button>
                </div>

                <label htmlFor="explore-sort" className="explore-toolbar__sort-label">
                  <ArrowUpDown size={15} aria-hidden="true" />
                  <span>Sort by:</span>
                </label>
                <select
                  id="explore-sort"
                  className="explore-toolbar__select"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Listing Grid, Loading, or Empty State */}
            {loadingProperties ? (
              <div className="explore-empty" role="status">
                <Loader2 size={32} className="auth-spinner" aria-hidden="true" />
                <h2>Loading properties...</h2>
                <p>Fetching the latest verified listings from Rentify.</p>
              </div>
            ) : viewMode === 'map' && filteredAndSortedProperties.length > 0 ? (
              <PropertyMapView properties={filteredAndSortedProperties} />
            ) : paginatedProperties.length > 0 ? (
              <>
                <div className="explore-grid">
                  {paginatedProperties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      isFavorite={favorites.includes(property.id)}
                      onToggleFavorite={handleToggleFavorite}
                      isCompared={compareList.some((c) => c.id === property.id)}
                      onToggleCompare={handleToggleCompare}
                      onViewDetails={(selected) =>
                        navigate(`/property/${selected.routeId || selected.id}`)
                      }
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav
                    className="explore-pagination"
                    aria-label="Property listing pagination"
                  >
                    <button
                      type="button"
                      className="btn btn--outline explore-pagination__nav"
                      disabled={safePage === 1}
                      onClick={() => handlePageChange(safePage - 1)}
                    >
                      <ChevronLeft size={16} aria-hidden="true" />
                      Previous
                    </button>

                    <div className="explore-pagination__pages">
                      {Array.from({ length: totalPages }, (_, index) => {
                        const pageNum = index + 1;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            className={`explore-pagination__page ${
                              safePage === pageNum
                                ? 'explore-pagination__page--active'
                                : ''
                            }`}
                            onClick={() => handlePageChange(pageNum)}
                            aria-current={safePage === pageNum ? 'page' : undefined}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      className="btn btn--outline explore-pagination__nav"
                      disabled={safePage === totalPages}
                      onClick={() => handlePageChange(safePage + 1)}
                    >
                      Next
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </nav>
                )}
              </>
            ) : (
              <div className="explore-empty">
                <div className="explore-empty__icon">
                  <SearchX size={36} aria-hidden="true" />
                </div>
                <h2>No matching properties found</h2>
                <p>
                  We could not find any rental homes matching your current
                  combination of filters. Try adjusting your price range,
                  location, or amenities.
                </p>
                <button
                  type="button"
                  className="btn btn--accent"
                  onClick={handleClearAllFilters}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <CompareDrawer
        properties={compareList}
        onRemove={(id) =>
          setCompareList((prev) => prev.filter((item) => item.id !== id))
        }
        onClear={() => setCompareList([])}
      />
    </div>
  );
}

export default ExplorePage;
