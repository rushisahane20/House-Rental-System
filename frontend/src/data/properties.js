import property1Img from '../assets/images/property-1.jpg';
import property2Img from '../assets/images/property-2.jpg';
import property3Img from '../assets/images/property-3.jpg';
import property4Img from '../assets/images/property-4.jpg';
import property5Img from '../assets/images/property-5.jpg';
import property6Img from '../assets/images/property-6.jpg';

const FEATURED_PROPERTIES = [
  {
    id: 1,
    title: 'Skyline Glass Residence',
    type: 'Apartment',
    location: 'Downtown Austin, TX',
    price: 2650,
    bedrooms: 2,
    bathrooms: 2,
    area: 1280,
    image: property1Img,
    description:
      'Floor-to-ceiling windows bathe this contemporary high-rise apartment in natural light, featuring wide-plank oak flooring, quartz countertops, and unobstructed skyline views.',
    amenities: [
      '24/7 Concierge & Security',
      'Private Balcony',
      'In-Unit Washer & Dryer',
      'Rooftop Fitness Lounge',
    ],
  },
  {
    id: 2,
    title: 'Oakridge Family Haven',
    type: 'Independent House',
    location: 'Westlake Hills, Austin, TX',
    price: 3800,
    bedrooms: 4,
    bathrooms: 3,
    area: 2450,
    image: property2Img,
    description:
      'A spacious two-story independent family home nestled on a quiet tree-lined street with a manicured lawn, chef-inspired kitchen, and generous natural light throughout.',
    amenities: [
      'Two-Car Attached Garage',
      'Fenced Private Backyard',
      'Smart Thermostat & Locks',
      'Pet-Friendly Neighborhood',
    ],
  },
  {
    id: 3,
    title: 'Azure Horizon Coastal Villa',
    type: 'Villa',
    location: 'La Jolla, San Diego, CA',
    price: 5900,
    bedrooms: 4,
    bathrooms: 4,
    area: 3320,
    image: property3Img,
    description:
      'Resort-style coastal villa showcasing seamless indoor-outdoor living, a sunlit limestone terrace, infinity edge pool, and panoramic ocean breezes.',
    amenities: [
      'Heated Infinity Pool',
      'Outdoor Lounge & BBQ',
      'High-Speed Fiber Wi-Fi',
      'Dedicated EV Charger',
    ],
  },
  {
    id: 4,
    title: 'The Loft at Mercer Row',
    type: 'Studio Apartment',
    location: 'Pearl District, Portland, OR',
    price: 1650,
    bedrooms: 1,
    bathrooms: 1,
    area: 640,
    image: property4Img,
    description:
      'Thoughtfully designed urban studio blending exposed brick character, warm hardwood floors, oversized loft windows, and a streamlined modern kitchenette.',
    amenities: [
      'Walkable Cafes & Transit',
      'Bike Storage Room',
      'Keyless Smart Entry',
      'Utilities Bundle Ready',
    ],
  },
  {
    id: 5,
    title: 'Cedar & Slate Modern Duplex',
    type: 'Independent House',
    location: 'Ballard, Seattle, WA',
    price: 3250,
    bedrooms: 3,
    bathrooms: 2.5,
    area: 1940,
    image: property5Img,
    description:
      'Architect-designed modern townhouse duplex offering a private upper balcony, crisp minimalist finishes, and effortless access to neighborhood parks.',
    amenities: [
      'Glass-Railing Terrace',
      'Radiant Floor Heating',
      'Dedicated Home Office',
      'Private Driveway Parking',
    ],
  },
  {
    id: 6,
    title: 'Solstice Panoramic Penthouse',
    type: 'Apartment',
    location: 'Midtown, Atlanta, GA',
    price: 4400,
    bedrooms: 3,
    bathrooms: 3,
    area: 2180,
    image: property6Img,
    description:
      'Double-height sunlit penthouse residence boasting sweeping metropolitan views, bespoke designer interiors, and exclusive elevator access.',
    amenities: [
      'Direct Elevator Access',
      'Panoramic City Terrace',
      'Walk-In Primary Closet',
      'Valet & Underground Parking',
    ],
  },
];

export default FEATURED_PROPERTIES;
