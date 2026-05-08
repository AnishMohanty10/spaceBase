import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom icon using a satellite emoji as data URL
const satelliteIcon = new L.DivIcon({
  html: '<div style="font-size: 24px; text-shadow: 0 0 5px white;">🛰️</div>',
  className: 'satellite-icon',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

function MapController({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom(), { animate: true });
    }
  }, [center, map]);
  return null;
}

export default function ISSMap({ positions, currentPosition, currentSpeed }) {
  const path = positions.map(p => [p.lat, p.lng]);

  if (!currentPosition) return null;

  return (
    <MapContainer 
      center={[currentPosition.lat, currentPosition.lng]} 
      zoom={3} 
      style={{ height: '100%', width: '100%', zIndex: 0 }}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      <Polyline positions={path} color="#0ea5e9" weight={3} dashArray="5, 10" />
      
      <Marker position={[currentPosition.lat, currentPosition.lng]} icon={satelliteIcon}>
        <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent={false}>
          <div className="text-center font-sans">
            <strong>ISS Live</strong><br/>
            Lat: {currentPosition.lat.toFixed(4)}°<br/>
            Lng: {currentPosition.lng.toFixed(4)}°<br/>
            Speed: {currentSpeed ? Math.round(currentSpeed) : '--'} km/h
          </div>
        </Tooltip>
      </Marker>

      <MapController center={[currentPosition.lat, currentPosition.lng]} />
    </MapContainer>
  );
}
