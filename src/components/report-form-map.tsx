'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { useEffect, useMemo, useRef } from 'react';


// Fix for default marker icon issue with bundlers like Webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});


interface ReportFormMapProps {
  coords: { lat: number; lng: number };
  onCoordsChange: (coords: { lat: number, lng: number }) => void;
  isManualSelection: boolean;
}

// A component to automatically update the map's view when coords change.
function MapUpdater({ coords }: { coords: { lat: number, lng: number }}) {
  const map = useMap();
  useEffect(() => {
    map.setView([coords.lat, coords.lng], 15, {
        animate: true,
        duration: 0.5,
    });
  }, [coords, map]);
  return null;
}

// Component to handle map click and marker dragging for manual selection
function LocationSelector({ onCoordsChange, initialCoords }: { onCoordsChange: (coords: { lat: number, lng: number }) => void, initialCoords: { lat: number, lng: number }}) {
  const markerRef = useRef<L.Marker>(null);
  
  useMapEvents({
    click(e) {
      onCoordsChange(e.latlng);
    },
  });

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          onCoordsChange(marker.getLatLng());
        }
      },
    }),
    [onCoordsChange],
  )

  return (
      <Marker 
        position={[initialCoords.lat, initialCoords.lng]}
        draggable={true}
        eventHandlers={eventHandlers}
        ref={markerRef}
      >
        <Popup>Drag me to the exact flood location</Popup>
      </Marker>
  )
}

export default function ReportFormMap({ coords, onCoordsChange, isManualSelection }: ReportFormMapProps) {
  return (
    <MapContainer
        center={[coords.lat, coords.lng]}
        zoom={15}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
    >
        <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {isManualSelection ? (
          <LocationSelector onCoordsChange={onCoordsChange} initialCoords={coords} />
        ) : (
          <Marker position={[coords.lat, coords.lng]}>
            <Popup>Your reported location</Popup>
          </Marker>
        )}
        <MapUpdater coords={coords} />
    </MapContainer>
  );
}
