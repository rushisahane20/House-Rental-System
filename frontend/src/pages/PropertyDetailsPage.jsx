import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronRight,
  MapPin,
  Heart,
  Share2,
  Check,
  BedDouble,
  Bath,
  Maximize2,
  Sofa,
  Home,
  Hash,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  ArrowLeft,
  PhoneCall,
  MessageSquare,
  ExternalLink,
} from 'lucide-react';
import PropertyGallery from '../components/PropertyGallery';
import PropertyCard from '../components/PropertyCard';
import BookingModal from '../components/BookingModal';
import PropertyReviews from '../components/PropertyReviews';
import PropertyMapView from '../components/PropertyMapView';
import {
  getPropertyById,
  getSimilarProperties,
} from '../data/propertyLookup';
import { useAuth } from '../context/AuthContext';
import {
  addFavouriteProperty,
  removeFavouriteProperty,
  fetchTenantFavourites,
  resolveMediaUrl,
  resolvePropertyImage,
} from '../services/tenantService';
import { fetchPropertyByIdApi } from '../services/ownerService';
import './PropertyDetailsPage.css';

function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, showNotification } = useAuth();

  const localProperty = getPropertyById(id);
  const [remoteState, setRemoteState] = useState({ id: null, property: null });

  useEffect(() => {
    if (localProperty) {
      return undefined;
    }

    let active = true;
    fetchPropertyByIdApi(id)
      .then((data) => {
        if (!active) return;
        if (!data.property) {
          setRemoteState({ id, property: null });
          return;
        }
        const p = data.property;
        const resolvedImgs =
          p.images?.length > 0
            ? p.images.map(resolveMediaUrl)
            : [resolvePropertyImage(p)];
        setRemoteState({
          id,
          property: {
            id: p._id,
            propertyCode: p.propertyCode,
            title: p.title,
            type: p.propertyType || p.type,
            location: p.location,
            city: p.city,
            address: p.address,
            price: p.rent ?? p.price,
            currency: 'INR',
            bedrooms: p.bedrooms,
            bathrooms: p.bathrooms,
            area: p.area,
            furnishing: p.furnishing,
            availability: p.availabilityStatus || p.availability,
            securityDeposit: p.securityDeposit ?? (p.rent ?? p.price) * 2,
            amenities: p.amenities || [],
            image: resolvedImgs[0],
            gallery: resolvedImgs,
            overview: p.description,
            owner: p.owner || null,
          },
        });
      })
      .catch(() => {
        if (active) setRemoteState({ id, property: null });
      });

    return () => {
      active = false;
    };
  }, [id, localProperty]);

  const loadingRemote = !localProperty && remoteState.id !== id;
  const property = localProperty || (remoteState.id === id ? remoteState.property : null);
  const similarProperties = getSimilarProperties(property, 3);

  const [isFavorite, setIsFavorite] = useState(false);
  const [similarFavorites, setSimilarFavorites] = useState([]);
  const [copiedShare, setCopiedShare] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCopiedShare(false);
    setBookingModalOpen(false);

    if (isAuthenticated && user?.role === 'tenant' && property) {
      fetchTenantFavourites()
        .then((data) => {
          const favMatches = (data.favourites || []).some(
            (f) =>
              String(f.externalId) === String(property.id) ||
              String(f._id) === String(property.id)
          );
          setIsFavorite(favMatches);
        })
        .catch(() => {});
    }
  }, [id, isAuthenticated, user, property]);

  if (loadingRemote) {
    return (
      <section className="details-not-found">
        <div className="container">
          <div className="details-not-found__card">
            <p>Loading property details...</p>
          </div>
        </div>
      </section>
    );
  }

  if (!property) {
    return (
      <section className="details-not-found">
        <div className="container">
          <div className="details-not-found__card">
            <h1>Property Not Found</h1>
            <p>
              The property listing you are looking for may have been removed or
              the link is invalid.
            </p>
            <Link to="/explore" className="btn btn--accent">
              <ArrowLeft size={17} aria-hidden="true" />
              Back to Explore Properties
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const handleBookNowClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user?.role !== 'tenant') {
      showNotification('error', 'Only tenant accounts can submit rental bookings.');
      return;
    }
    setBookingModalOpen(true);
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      setIsFavorite((prev) => !prev);
      return;
    }

    try {
      if (isFavorite) {
        await removeFavouriteProperty(property.id);
        setIsFavorite(false);
        showNotification('success', 'Removed from saved properties.');
      } else {
        await addFavouriteProperty(property.id);
        setIsFavorite(true);
        showNotification('success', 'Saved to your favourites.');
      }
    } catch (err) {
      showNotification('error', err.message || 'Unable to update favourite.');
    }
  };

  const handleToggleSimilarFav = (propId) => {
    setSimilarFavorites((prev) =>
      prev.includes(propId)
        ? prev.filter((item) => item !== propId)
        : [...prev, propId]
    );
  };

  return (
    <div className="details-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="details-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={15} aria-hidden="true" />
          <Link to="/explore">Explore Properties</Link>
          <ChevronRight size={15} aria-hidden="true" />
          <span aria-current="page">{property.title}</span>
        </nav>

        {/* Top Header Row: Title, Address, Favourite & Share */}
        <div className="details-topbar">
          <div className="details-topbar__info">
            <div className="details-badges">
              <span className="details-badge details-badge--type">
                {property.type}
              </span>
              <span className="details-badge details-badge--status">
                {property.availability}
              </span>
              <span className="details-badge details-badge--id">
                <Hash size={13} aria-hidden="true" />
                {property.propertyCode}
              </span>
            </div>

            <h1 className="details-title">{property.title}</h1>

            <p className="details-address">
              <MapPin size={17} aria-hidden="true" />
              <span>
                {property.address} &middot; <strong>{property.city}</strong>
              </span>
            </p>
          </div>

          <div className="details-topbar__actions">
            <button
              type="button"
              className={`btn btn--outline details-action-btn ${
                isFavorite ? 'details-action-btn--fav-active' : ''
              }`}
              onClick={handleToggleFavorite}
              aria-pressed={isFavorite}
            >
              <Heart
                size={18}
                fill={isFavorite ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{isFavorite ? 'Saved' : 'Favourite'}</span>
            </button>

            <button
              type="button"
              className="btn btn--outline details-action-btn"
              onClick={handleShare}
            >
              {copiedShare ? (
                <>
                  <Check size={18} aria-hidden="true" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 size={18} aria-hidden="true" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 1. Property Image Gallery */}
        <PropertyGallery images={property.gallery} title={property.title} />

        {/* Main 2-Column Details Content */}
        <div className="details-layout">
          <div className="details-main">
            {/* 2. Property Information Summary Grid */}
            <section className="details-card" aria-labelledby="info-heading">
              <div className="details-card__header">
                <h2 id="info-heading" className="details-card__title">
                  Property Specifications
                </h2>
                <span className="details-card__code">
                  ID: {property.propertyCode}
                </span>
              </div>

              <div className="details-specs-grid">
                <div className="details-spec-box">
                  <BedDouble size={20} aria-hidden="true" />
                  <div>
                    <span>Bedrooms</span>
                    <strong>
                      {property.bedrooms}{' '}
                      {property.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                    </strong>
                  </div>
                </div>

                <div className="details-spec-box">
                  <Bath size={20} aria-hidden="true" />
                  <div>
                    <span>Bathrooms</span>
                    <strong>
                      {property.bathrooms}{' '}
                      {property.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'}
                    </strong>
                  </div>
                </div>

                <div className="details-spec-box">
                  <Maximize2 size={19} aria-hidden="true" />
                  <div>
                    <span>Built-up Area</span>
                    <strong>{property.area.toLocaleString('en-IN')} sq ft</strong>
                  </div>
                </div>

                <div className="details-spec-box">
                  <Sofa size={20} aria-hidden="true" />
                  <div>
                    <span>Furnishing</span>
                    <strong>{property.furnishing}</strong>
                  </div>
                </div>

                <div className="details-spec-box">
                  <Home size={20} aria-hidden="true" />
                  <div>
                    <span>Property Type</span>
                    <strong>{property.type}</strong>
                  </div>
                </div>

                <div className="details-spec-box">
                  <MapPin size={20} aria-hidden="true" />
                  <div>
                    <span>Location &amp; City</span>
                    <strong>{property.location}</strong>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. Property Description & Overview */}
            <section
              className="details-card"
              aria-labelledby="description-heading"
            >
              <h2 id="description-heading" className="details-card__title">
                Property Description
              </h2>

              <div className="details-overview">
                <h3>Property Overview</h3>
                <p>{property.overview}</p>
              </div>

              <div className="details-address-box">
                <h3>Complete Address</h3>
                <p>
                  {property.address} ({property.city})
                </p>
              </div>
            </section>

            {/* Amenities */}
            <section
              className="details-card"
              aria-labelledby="amenities-heading"
            >
              <h2 id="amenities-heading" className="details-card__title">
                Amenities &amp; Highlights
              </h2>

              <ul className="details-amenities">
                {property.amenities.map((amenity) => (
                  <li key={amenity} className="details-amenity">
                    <CheckCircle2 size={17} aria-hidden="true" />
                    <span>{amenity}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 4. Location on Map */}
            <section
              className="details-card"
              aria-labelledby="map-location-heading"
            >
              <div className="details-card__header">
                <h2 id="map-location-heading" className="details-card__title">
                  Location on Map
                </h2>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${property.address}, ${property.city}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="details-similar__link"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  Open in Google Maps
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
              <p
                style={{
                  fontSize: '0.9rem',
                  color: 'var(--color-text-muted)',
                  marginBottom: '1rem',
                }}
              >
                {property.address} &middot; {property.city}
              </p>
              <PropertyMapView properties={[property]} compact />
            </section>

            {/* 5. Ratings & Reviews */}
            <PropertyReviews propertyId={property.id} />
          </div>

          {/* Sticky Right Rental Summary & Visit Card */}
          <aside className="details-sidebar">
            <div className="booking-card">
              <div className="booking-card__price-row">
                <div>
                  <span className="booking-card__label">Monthly Rent</span>
                  <div className="booking-card__price">
                    <strong>₹{property.price.toLocaleString('en-IN')}</strong>
                    <span>/ month</span>
                  </div>
                </div>
                <span className="booking-card__status">
                  {property.availability}
                </span>
              </div>

              <div className="booking-card__meta">
                <div className="booking-card__meta-row">
                  <span>Security Deposit</span>
                  <strong>
                    ₹{property.securityDeposit.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div className="booking-card__meta-row">
                  <span>Furnishing Status</span>
                  <strong>{property.furnishing}</strong>
                </div>
                <div className="booking-card__meta-row">
                  <span>Property ID</span>
                  <strong>{property.propertyCode}</strong>
                </div>
              </div>

              <button
                type="button"
                className="btn btn--accent booking-card__submit"
                style={{ marginBottom: '0.75rem' }}
                onClick={handleBookNowClick}
              >
                <Calendar size={18} aria-hidden="true" />
                Book Now
              </button>

              {property.owner?._id && (
                <button
                  type="button"
                  className="btn btn--outline booking-card__call"
                  style={{ marginBottom: '0.75rem' }}
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate('/login');
                      return;
                    }
                    const params = new URLSearchParams({
                      propertyId: String(property.id),
                      receiverId: String(property.owner._id),
                      propertyTitle: property.title,
                      ownerName: property.owner.name || 'Property Owner',
                    });
                    navigate(`/dashboard/tenant/messages?${params.toString()}`);
                  }}
                >
                  <MessageSquare size={17} aria-hidden="true" />
                  Message Owner
                </button>
              )}

              <Link to="/contact" className="btn btn--outline booking-card__call">
                <PhoneCall size={17} aria-hidden="true" />
                Contact Property Advisor
              </Link>

              <p className="booking-card__trust">
                <ShieldCheck size={16} aria-hidden="true" />
                Verified by Rentify &mdash; Zero hidden brokerage charges
              </p>
            </div>
          </aside>
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <section className="details-similar">
            <div className="details-similar__header">
              <h2>Similar Properties You May Like</h2>
              <Link to="/explore" className="details-similar__link">
                View All Properties
              </Link>
            </div>

            <div className="details-similar__grid">
              {similarProperties.map((item) => (
                <PropertyCard
                  key={item.id}
                  property={item}
                  isFavorite={similarFavorites.includes(item.id)}
                  onToggleFavorite={handleToggleSimilarFav}
                  onViewDetails={(selected) =>
                    navigate(`/property/${selected.id}`)
                  }
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <BookingModal
        isOpen={bookingModalOpen}
        property={property}
        user={user}
        onClose={() => setBookingModalOpen(false)}
        onBooked={() =>
          showNotification(
            'success',
            'Booking request submitted! Track it in My Bookings.'
          )
        }
      />
    </div>
  );
}

export default PropertyDetailsPage;
