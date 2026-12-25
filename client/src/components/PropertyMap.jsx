import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';

const INDIA_CENTER = [22.9734, 78.6569];

const createPropertyIcon = (selected) => L.divIcon({
  className: '',
  html: `<div style="align-items:center;background:${selected ? '#1d4ed8' : '#2563eb'};border:2px solid white;border-radius:50% 50% 50% 0;box-shadow:0 2px 6px rgba(0,0,0,.35);color:white;display:flex;font:bold 10px sans-serif;height:32px;justify-content:center;transform:rotate(-45deg);width:32px"><span style="pointer-events:none;transform:rotate(45deg)">PG</span></div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36]
});

function FitPropertyBounds({ coordinateKey, center, zoom }) {
  const map = useMap();

  useEffect(() => {
    const coordinates = coordinateKey
      ? coordinateKey.split(';').map(pair => pair.split(',').map(Number))
      : [];

    if (coordinates.length > 1) {
      const bounds = L.latLngBounds(coordinates);
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: zoom || 14 });
    } else if (coordinates.length === 1 && center) {
      map.setView(center, zoom || 14);
    } else if (coordinates.length === 1) {
      map.setView(coordinates[0], zoom || 14);
    } else {
      map.setView(center || INDIA_CENTER, zoom || 4);
    }
  }, [center, coordinateKey, map, zoom]);

  return null;
}

function PropertyMap({ properties = [], center, zoom, selectedProperty, onPropertySelect, height = '400px' }) {
  const mapCenter = Array.isArray(center)
    ? center
    : center
      ? [Number(center.lat), Number(center.lng)]
      : INDIA_CENTER;
  const propertiesWithCoordinates = properties.filter(property =>
    property.latitude !== null &&
    property.latitude !== undefined &&
    property.longitude !== null &&
    property.longitude !== undefined &&
    Number.isFinite(Number(property.latitude)) &&
    Number.isFinite(Number(property.longitude)) &&
    Number(property.latitude) >= -90 &&
    Number(property.latitude) <= 90 &&
    Number(property.longitude) >= -180 &&
    Number(property.longitude) <= 180
  );
  const coordinateKey = propertiesWithCoordinates
    .map(property => `${Number(property.latitude)},${Number(property.longitude)}`)
    .join(';');

  return (
    <div className="rounded-lg overflow-hidden shadow-lg" style={{ height }}>
      <MapContainer center={mapCenter} zoom={zoom || 4} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitPropertyBounds coordinateKey={coordinateKey} center={mapCenter} zoom={zoom} />
        {propertiesWithCoordinates.map(property => (
          <Marker
            key={property.id}
            position={[Number(property.latitude), Number(property.longitude)]}
            title={property.title}
            icon={createPropertyIcon(selectedProperty?.id === property.id)}
            eventHandlers={{
              click: () => onPropertySelect?.(property)
            }}
          >
            <Popup>
              <div className="w-56">
                {property.images?.[0] && (
                  <img
                    src={property.images[0]}
                    alt={property.title}
                    className="h-28 w-full rounded object-cover"
                  />
                )}
                <h3 className="mt-2 text-sm font-bold text-gray-900">{property.title}</h3>
                <p className="mt-1 text-sm font-semibold text-blue-700">
                  ₹{property.price} <span className="font-normal text-gray-600">/ month</span>
                </p>
                <Link
                  to={`/book/${property.id}`}
                  className="mt-3 block rounded bg-blue-600 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-blue-700"
                >
                  View Details
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default PropertyMap;
