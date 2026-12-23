import heroHouseImg from '../assets/images/hero-house.jpg';
import property1Img from '../assets/images/property-1.jpg';
import property2Img from '../assets/images/property-2.jpg';
import property3Img from '../assets/images/property-3.jpg';
import property4Img from '../assets/images/property-4.jpg';
import property5Img from '../assets/images/property-5.jpg';
import property6Img from '../assets/images/property-6.jpg';
import EXPLORE_PROPERTIES from './exploreProperties';
import FEATURED_PROPERTIES from './properties';

const GALLERY_POOL = [
  property1Img,
  property2Img,
  property3Img,
  property4Img,
  property5Img,
  property6Img,
  heroHouseImg,
];

function buildGallery(primaryImage) {
  const uniqueOthers = GALLERY_POOL.filter((img) => img !== primaryImage);
  return [primaryImage, ...uniqueOthers.slice(0, 4)];
}

function enrichProperty(property) {
  const isInr = property.currency === 'INR';
  const monthlyRentInr = isInr ? property.price : property.price * 10;
  const city =
    property.city ||
    property.location.split(',').pop()?.trim() ||
    'Bengaluru';

  const fullAddress =
    property.address ||
    `${100 + (property.id % 89)}, ${property.title} Enclave, ${property.location}`;

  return {
    ...property,
    propertyCode: `RNT-${String(property.id).padStart(4, '0')}`,
    price: monthlyRentInr,
    currency: 'INR',
    city,
    address: fullAddress,
    furnishing: property.furnishing || 'Fully Furnished',
    availability: property.availability || 'Available Now',
    securityDeposit: monthlyRentInr * 2,
    gallery: property.gallery || buildGallery(property.image),
    overview:
      property.overview ||
      `${property.description} Thoughtfully maintained with abundant natural daylight, cross-ventilation, and modern utility infrastructure, this ${property.type.toLowerCase()} offers convenient access to everyday essentials, transit corridors, schools, and dining hubs across ${city}.`,
  };
}

export const ALL_PROPERTIES = [
  ...EXPLORE_PROPERTIES.map(enrichProperty),
  ...FEATURED_PROPERTIES.map(enrichProperty),
];

export function getPropertyById(id) {
  const numericId = Number(id);
  return ALL_PROPERTIES.find((item) => item.id === numericId) || null;
}

export function getSimilarProperties(currentProperty, limit = 3) {
  if (!currentProperty) return [];

  const sameType = ALL_PROPERTIES.filter(
    (item) => item.id !== currentProperty.id && item.type === currentProperty.type
  );
  const others = ALL_PROPERTIES.filter(
    (item) => item.id !== currentProperty.id && item.type !== currentProperty.type
  );

  return [...sameType, ...others].slice(0, limit);
}
