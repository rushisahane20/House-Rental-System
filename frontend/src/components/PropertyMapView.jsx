import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './PropertyMapView.css';

const CITY_COORDS = {
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  mumbai: [19.076, 72.8777],
  pune: [18.5204, 73.8567],
  hyderabad: [17.385, 78.4867],
  gurugram: [28.4595, 77.0266],
  gurgaon: [28.4595, 77.0266],
  delhi: [28.6139, 77.209],
  chennai: [13.0827, 80.2707],
  kochi: [9.9312, 76.2673],
  nashik: [19.9975, 73.7898],
  ahmedabad: [23.0225, 72.5714],
  kolkata: [22.5726, 88.3639],
  jaipur: [26.9124, 75.7873],
  austin: [30.2672, -97.7431],
  'san diego': [32.7157, -117.1611],
  portland: [45.5152, -122.6784],
  seattle: [47.6062, -122.3321],
  atlanta: [33.749, -84.388],
};

const hashOffset = (seedStr) => {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 1000;
  }
  const latOff = ((hash % 41) - 20) * 0.0022;
  const lngOff = ((Math.floor(hash / 41) % 41) - 20) * 0.0022;
  return [latOff, lngOff];
};

const resolveCoords = (property) => {
  const haystack = `${property.city || ''} ${property.location || ''}`.toLowerCase();
  let base = [19.076, 72.8777]; // Default India center-west (Mumbai/Pune corridor)

  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    if (haystack.includes(city)) {
      base = coords;
      break;
    }
  }

  const [latOff, lngOff] = hashOffset(String(property.id || property.title));
  return [base[0] + latOff, base[1] + lngOff];
};

const formatShortRent = (price) => {
  const num = Number(price) || 0;
  if (num >= 1000) {
    return `₹${Math.round(num / 1000)}k`;
  }
  return `₹${num}`;
};

const escapeHtml = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function PropertyMapView({ properties, compact = false }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: [19.076, 75.7139],
      zoom: 5,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (!properties.length) return;

    const bounds = [];

    properties.forEach((property) => {
      const coords = resolveCoords(property);
      bounds.push(coords);

      const icon = L.divIcon({
        className: 'rentify-map-pin-wrap',
        html: `<div class="rentify-map-pin">${formatShortRent(property.price)}</div>`,
        iconSize: [58, 30],
        iconAnchor: [29, 15],
      });

      const routeId = property.routeId || property.id;
      const popupHtml = `
        <div class="map-popup">
          <img src="${escapeHtml(property.image)}" alt="${escapeHtml(property.title)}" class="map-popup__img" />
          <div class="map-popup__body">
            <strong>${escapeHtml(property.title)}</strong>
            <span>${escapeHtml(property.location)}</span>
            <div class="map-popup__meta">
              <b>₹${Number(property.price || 0).toLocaleString('en-IN')}/mo</b>
              <em>${property.bedrooms} BHK &middot; ${property.area} sq ft</em>
            </div>
            <button type="button" class="map-popup__btn" data-route-id="${escapeHtml(routeId)}">View Details</button>
          </div>
        </div>
      `;

      const marker = L.marker(coords, { icon }).bindPopup(popupHtml, {
        maxWidth: 260,
        className: 'rentify-leaflet-popup',
      });

      marker.on('popupopen', (e) => {
        const btn = e.popup.getElement()?.querySelector('.map-popup__btn');
        if (btn) {
          btn.addEventListener('click', () => {
            navigate(`/property/${routeId}`);
          });
        }
      });

      marker.addTo(layer);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], compact ? 14 : 12);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 12 });
    }
  }, [properties, navigate, compact]);

  return (
    <div className="property-map-card">
      <div
        ref={mapContainerRef}
        className={`property-map-canvas ${compact ? 'property-map-canvas--compact' : ''}`}
        aria-label="Interactive property map"
      />
    </div>
  );
}

export default PropertyMapView;
