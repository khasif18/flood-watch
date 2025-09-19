"use client";

import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useState } from 'react';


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

function MapUpdater({ coords, onCoordsChange, isManualSelection }: ReportFormMapProps) {
    const map = useMap();
  
    useEffect(() => {
        map.flyTo([coords.lat, coords.lng], 15);
    }, [coords, map]);
    
    useMapEvents({
        click(e) {
            if (isManualSelection) {
                onCoordsChange(e.latlng);
            }
        },
    });

    return (
         <Marker
            position={[coords.lat, coords.lng]}
            draggable={isManualSelection}
            eventHandlers={{
                dragend: (e) => {
                    if (isManualSelection) {
                        onCoordsChange(e.target.getLatLng());
                    }
                },
            }}
        >
        </Marker>
    )
}


export default function ReportFormMap({ coords, onCoordsChange, isManualSelection }: ReportFormMapProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div id="report-form-map-container" style={{ height: '100%', width: '100%' }}>
        {isClient ? (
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
               <MapUpdater coords={coords} onCoordsChange={onCoordsChange} isManualSelection={isManualSelection} />
            </MapContainer>
        ) : <div className="h-full w-full bg-muted flex items-center justify-center"><p>Loading map...</p></div>}
    </div>
  );
}
