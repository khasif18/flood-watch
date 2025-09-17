'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useRef, useEffect } from 'react';

// Fix for default marker icon issue with bundlers like Webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});


interface ReportFormMapProps {
  coords: { lat: number; lng: number };
}

export default function ReportFormMap({ coords }: ReportFormMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const position: [number, number] = [coords.lat, coords.lng];

  useEffect(() => {
    if (mapRef.current) {
        mapRef.current.setView(position, 15);
        if (markerRef.current) {
            markerRef.current.setLatLng(position);
        }
    }
  }, [coords]);
  
  useEffect(() => {
    // Cleanup function to run when the component unmounts
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <MapContainer 
        center={position} 
        zoom={15} 
        style={{ height: '100%', width: '100%' }} 
        scrollWheelZoom={false}
        whenCreated={(mapInstance) => {
          mapRef.current = mapInstance;
        }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker 
        position={position}
        ref={(markerInstance) => {
            if (markerInstance) {
                markerRef.current = markerInstance;
            }
        }}
      >
        <Popup>Your reported location</Popup>
      </Marker>
    </MapContainer>
  );
}
