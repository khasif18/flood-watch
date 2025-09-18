'use client';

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
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const apiKey = 'fea5c74c621148bc942f7dcf039204fc';

  useEffect(() => {
    // Initialize the map only if the container exists and a map instance isn't already there.
    if (mapContainerRef.current && !mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current).setView([coords.lat, coords.lng], 15);
      mapInstanceRef.current = map;

      L.tileLayer(`https://{s}.tile.thunderforest.com/transport-dark/{z}/{x}/{y}.png?apikey=${apiKey}`, {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://www.thunderforest.com/">Thunderforest</a>',
      }).addTo(map);

      const marker = L.marker([coords.lat, coords.lng]).addTo(map)
        .bindPopup('Your reported location')
        .openPopup();
      markerRef.current = marker;
      
      map.invalidateSize();
    }

    // This is the cleanup function. It runs when the component unmounts.
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []); // Empty dependency array ensures this runs only once on mount and cleans up on unmount.

  // This effect handles updates to the coordinates after the map is initialized.
  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current) {
      const newLatLng = L.latLng(coords.lat, coords.lng);
      mapInstanceRef.current.setView(newLatLng, 15);
      markerRef.current.setLatLng(newLatLng);
    }
  }, [coords]);

  return (
    <div 
        ref={mapContainerRef} 
        style={{ height: '100%', width: '100%' }} 
    />
  );
}
