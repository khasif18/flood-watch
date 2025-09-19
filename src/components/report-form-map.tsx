'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';

// Fix for default marker icon issue with bundlers like Webpack
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface ReportFormMapProps {
  coords: { lat: number; lng: number };
  onCoordsChange: (coords: { lat: number; lng: number }) => void;
  isManualSelection: boolean;
}

export default function ReportFormMap({ coords, onCoordsChange, isManualSelection }: ReportFormMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    // Initialize the map only if it hasn't been initialized yet
    if (!mapRef.current) {
      mapRef.current = L.map('report-form-map-container').setView([coords.lat, coords.lng], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(mapRef.current);
    } else {
        // If map already exists, just update its view
        mapRef.current.setView([coords.lat, coords.lng], 15);
    }
    
    // Handle manual selection logic
    if(isManualSelection && mapRef.current) {
        const map = mapRef.current;
        const onMapClick = (e: L.LeafletMouseEvent) => {
            onCoordsChange(e.latlng);
        };
        map.on('click', onMapClick);
        
        // Cleanup map click listener
        return () => {
            map.off('click', onMapClick);
        }
    }

  }, [isManualSelection, onCoordsChange]);
  
  // Effect for updating marker
  useEffect(() => {
      if(mapRef.current) {
        // Remove existing marker
        if (markerRef.current) {
            markerRef.current.remove();
        }

        // Add new marker
        markerRef.current = L.marker([coords.lat, coords.lng], {
            draggable: isManualSelection,
        }).addTo(mapRef.current);

        markerRef.current.bindPopup(isManualSelection ? "Drag me to the exact flood location" : "Your reported location").openPopup();

        if (isManualSelection) {
            markerRef.current.on('dragend', () => {
                if(markerRef.current) {
                    onCoordsChange(markerRef.current.getLatLng());
                }
            });
        }
      }
  }, [coords, isManualSelection, onCoordsChange])


  // Cleanup map instance on component unmount
  useEffect(() => {
    const map = mapRef.current;
    return () => {
      if (map) {
        map.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return <div id="report-form-map-container" style={{ height: '100%', width: '100%' }}></div>;
}
