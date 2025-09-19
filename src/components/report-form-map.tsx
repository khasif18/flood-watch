"use client";

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';


// Fix for default marker icon issue with bundlers
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});


type Coords = { lat: number; lng: number };
interface ReportFormMapProps {
  coords: Coords;
  onCoordsChange: (coords: Coords) => void;
  isManualSelection: boolean;
}

export default function ReportFormMap({ coords, onCoordsChange, isManualSelection }: ReportFormMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const mapId = "report-form-map-container";

  useEffect(() => {
    // Initialize map
    if (!mapRef.current) {
        mapRef.current = L.map(mapId, {
            center: [coords.lat, coords.lng],
            zoom: 15,
            scrollWheelZoom: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(mapRef.current);
    }
    
    // Cleanup on unmount
    const mapInstance = mapRef.current;
    return () => {
        mapInstance.remove();
        mapRef.current = null;
    };
  }, [mapId]);

  // Update view, marker, and events when coords or selection mode change
  useEffect(() => {
    if (!mapRef.current) return;
    
    const map = mapRef.current;

    // Update view
    map.flyTo([coords.lat, coords.lng], 15);

    // Update or create marker
    if (!markerRef.current) {
        markerRef.current = L.marker([coords.lat, coords.lng]).addTo(map);
    } else {
        markerRef.current.setLatLng([coords.lat, coords.lng]);
    }
    
    // Set marker interactivity
    markerRef.current.dragging?.setEnabled(isManualSelection);
    
    // Define event handlers
    const handleClick = (e: L.LeafletMouseEvent) => {
        if (isManualSelection) {
            onCoordsChange(e.latlng);
        }
    };
    const handleDragEnd = (e: L.DragEndEvent) => {
        if (isManualSelection) {
            onCoordsChange(e.target.getLatLng());
        }
    };
    
    // Add events
    map.on('click', handleClick);
    markerRef.current.on('dragend', handleDragEnd);

    // Cleanup events on re-run
    return () => {
        map.off('click', handleClick);
        if (markerRef.current) {
            markerRef.current.off('dragend', handleDragEnd);
        }
    };

  }, [coords, onCoordsChange, isManualSelection, mapRef]);


  return (
    <div id={mapId} style={{ height: '100%', width: '100%' }}></div>
  );
}
