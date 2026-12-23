import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HeroSection from '../components/HeroSection';
import FeaturedProperties from '../components/FeaturedProperties';
import PropertyCategories from '../components/PropertyCategories';
import WhyChooseUs from '../components/WhyChooseUs';
import CallToAction from '../components/CallToAction';
import FEATURED_PROPERTIES from '../data/properties';
import { useAuth } from '../context/AuthContext';
import {
  fetchPublicProperties,
  fetchTenantFavourites,
  addFavouriteProperty,
  removeFavouriteProperty,
  resolvePropertyImage,
} from '../services/tenantService';

const INITIAL_FILTERS = {
  location: '',
  propertyType: 'All Types',
  minPrice: null,
  maxPrice: null,
};

const mapHomeProperty = (p) => ({
  id: p._id,
  routeId: p.externalId || p._id,
  title: p.title,
  type: p.propertyType || p.type,
  location: p.location,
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
  image: resolvePropertyImage(p),
  averageRating: p.averageRating || 0,
  reviewCount: p.reviewCount || 0,
});

function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, user, showNotification } = useAuth();
  const [properties, setProperties] = useState(FEATURED_PROPERTIES);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    let active = true;
    fetchPublicProperties({ limit: 6 })
      .then((data) => {
        if (!active) return;
        const mapped = (data.properties || []).map(mapHomeProperty);
        if (mapped.length > 0) {
          setProperties(mapped);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'tenant') return;
    fetchTenantFavourites()
      .then((data) => {
        setFavorites((data.favourites || []).map((f) => f._id));
      })
      .catch(() => {});
  }, [isAuthenticated, user]);

  const hasActiveFilters = Boolean(
    filters.location ||
      filters.propertyType !== 'All Types' ||
      filters.minPrice !== null ||
      filters.maxPrice !== null
  );

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      if (
        filters.location &&
        !`${property.title} ${property.location}`
          .toLowerCase()
          .includes(filters.location.toLowerCase())
      ) {
        return false;
      }

      if (
        filters.propertyType !== 'All Types' &&
        property.type !== filters.propertyType
      ) {
        return false;
      }

      if (filters.minPrice !== null && property.price < filters.minPrice) {
        return false;
      }

      if (filters.maxPrice !== null && property.price > filters.maxPrice) {
        return false;
      }

      return true;
    });
  }, [properties, filters]);

  const scrollToFeatured = () => {
    const section = document.getElementById('featured-properties');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearch = (nextFilters) => {
    setFilters(nextFilters);
    scrollToFeatured();
  };

  const handleSelectCategory = (categoryType) => {
    setFilters((prev) => ({
      ...prev,
      propertyType: prev.propertyType === categoryType ? 'All Types' : categoryType,
    }));
    scrollToFeatured();
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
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

  return (
    <>
      <HeroSection onSearch={handleSearch} />
      <FeaturedProperties
        properties={filteredProperties}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
        onViewDetails={(selected) =>
          navigate(`/property/${selected.routeId || selected.id}`)
        }
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />
      <PropertyCategories
        activeCategory={filters.propertyType}
        onSelectCategory={handleSelectCategory}
      />
      <WhyChooseUs />
      <CallToAction />
    </>
  );
}

export default HomePage;
