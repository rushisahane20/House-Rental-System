import { useNavigate } from 'react-router-dom';
import PropertyCard from '../PropertyCard';
import { resolvePropertyImage } from '../../services/tenantService';

function FavouritePropertyCard({ property, onRemoveFavourite }) {
  const navigate = useNavigate();

  const cardProperty = {
    id: property._id,
    title: property.title,
    type: property.type,
    location: property.location,
    price: property.price,
    currency: 'INR',
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    area: property.area,
    furnishing: property.furnishing,
    availability: property.availability,
    image: resolvePropertyImage(property),
  };

  return (
    <PropertyCard
      property={cardProperty}
      isFavorite
      onToggleFavorite={() => onRemoveFavourite(property._id)}
      onViewDetails={() =>
        navigate(`/property/${property.externalId || property._id}`)
      }
    />
  );
}

export default FavouritePropertyCard;
