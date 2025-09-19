"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import "leaflet-routing-machine";
import type { FloodAlert, Severity, WaterLevelSensor } from "@/lib/types";
import { renderToStaticMarkup } from "react-dom/server";
import { Waves } from "lucide-react";

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface MapViewProps {
  alerts: FloodAlert[];
  sensors: WaterLevelSensor[];
  selectedAlertId: string | null;
  onSelectAlert: (id: string | null) => void;
  route: { start: [number, number]; end: [number, number] } | null;
}

const getReportIcon = (severity: Severity, isSelected: boolean) => {
  const severityColors: Record<Severity, string> = {
    Low: "hsl(var(--primary))",
    Medium: "#facc15", // yellow-400
    High: "hsl(var(--accent))",
    Critical: "hsl(var(--destructive))",
  };

  const color = severityColors[severity] || "hsl(var(--primary))";
  const scale = isSelected ? 1.5 : 1;
  const zIndex = isSelected ? 1000 : 500;

  return L.divIcon({
    html: `
      <div style="z-index: ${zIndex}; position: relative;">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="${color}"
          xmlns="http://www.w3.org/2000/svg"
          style="transform: scale(${scale}); transition: transform 0.2s ease-in-out;"
        >
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          <circle cx="12" cy="9.5" r="2.5" fill="white" />
        </svg>
      </div>
    `,
    className: "leaflet-div-icon",
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24],
  });
};

const getSensorIcon = (status: WaterLevelSensor["status"]) => {
  const statusColors: Record<WaterLevelSensor["status"], string> = {
    Normal: "#22c55e", // green-500
    Elevated: "#f59e0b", // amber-500
    High: "hsl(var(--accent))",
    Critical: "hsl(var(--destructive))",
  };

  const color = statusColors[status];
  const iconMarkup = renderToStaticMarkup(
    <Waves color={color} fill={color} fillOpacity={0.3} />
  );

  return L.divIcon({
    html: `<div class="p-1 bg-white/80 rounded-full shadow-lg backdrop-blur-sm">${iconMarkup}</div>`,
    className: "leaflet-div-icon-sensor",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
};

const getCircleOptions = (severity: Severity) => {
  const options: Record<Severity, { radius: number; color: string }> = {
    Low: { radius: 100, color: "hsl(var(--primary))" },
    Medium: { radius: 200, color: "#facc15" },
    High: { radius: 350, color: "hsl(var(--accent))" },
    Critical: { radius: 500, color: "hsl(var(--destructive))" },
  };
  return {
    ...options[severity],
    fillOpacity: 0.2,
    stroke: false,
  };
};

export default function MapView({
  alerts,
  sensors,
  selectedAlertId,
  onSelectAlert,
  route,
}: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup>(L.layerGroup());
  const routeControlRef = useRef<L.Routing.Control | null>(null);
  const mapId = "main-map-container";

  // Initialize map
  useEffect(() => {
    if (mapRef.current) return; // Initialize map only once

    mapRef.current = L.map(mapId, {
      center: [17.6868, 83.2185],
      zoom: 11,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(mapRef.current);

    markersRef.current.addTo(mapRef.current);

    // Cleanup on unmount
    const mapInstance = mapRef.current;
    return () => {
      // Check if map container still exists before trying to remove
      if (document.getElementById(mapId) && mapInstance) {
        mapInstance.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update view when selected alert changes
  useEffect(() => {
    if (!mapRef.current) return;
    const selectedAlert = alerts.find((a) => a.id === selectedAlertId);
    if (selectedAlert) {
      mapRef.current.flyTo(
        [selectedAlert.coordinates.lat, selectedAlert.coordinates.lng],
        14,
        { duration: 0.5 }
      );
    }
  }, [selectedAlertId, alerts]);

  // Update markers when alerts, sensors or selectedAlertId change
  useEffect(() => {
    if (!mapRef.current) return;

    markersRef.current.clearLayers();

    // Add alert markers
    alerts.forEach((alert) => {
      if (!alert.coordinates) return;
      const isSelected = selectedAlertId === alert.id;
      const icon = getReportIcon(alert.severity, isSelected);
      const circleOptions = getCircleOptions(alert.severity);

      const marker = L.marker([alert.coordinates.lat, alert.coordinates.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : 0,
      })
        .on("click", () => onSelectAlert(alert.id))
        .bindPopup(
          `<div class="font-bold">${alert.location}</div><div class="capitalize">Severity: ${alert.severity}</div>`
        );

      const circle = L.circle(
        [alert.coordinates.lat, alert.coordinates.lng],
        {
          ...circleOptions,
          radius: circleOptions.radius,
        }
      );

      markersRef.current.addLayer(marker);
      markersRef.current.addLayer(circle);
    });

    // Add sensor markers
    sensors.forEach((sensor) => {
      const icon = getSensorIcon(sensor.status);
      const marker = L.marker(
        [sensor.coordinates.lat, sensor.coordinates.lng],
        {
          icon,
          zIndexOffset: 400,
        }
      ).bindPopup(
        `<div class="font-bold">${sensor.location}</div>
         <div>Status: <span class="font-semibold">${sensor.status}</span></div>
         <div>Water Level: <span class="font-semibold">${
           sensor.waterLevel
         } ft</span></div>
         <div class="text-xs text-muted-foreground pt-1">Last reading: ${new Date(
           sensor.lastReading
         ).toLocaleTimeString()}</div>`
      );
      markersRef.current.addLayer(marker);
    });
  }, [alerts, sensors, selectedAlertId, onSelectAlert]);

  // Handle routing
  useEffect(() => {
    if (!mapRef.current) return;

    // Remove existing route before adding a new one
    if (routeControlRef.current) {
      mapRef.current.removeControl(routeControlRef.current);
      routeControlRef.current = null;
    }

    if (route) {
      // When showing a route, hide the individual markers to avoid clutter
      markersRef.current.clearLayers();

      routeControlRef.current = L.Routing.control({
        waypoints: [
          L.latLng(route.start[0], route.start[1]),
          L.latLng(route.end[0], route.end[1]),
        ],
        routeWhileDragging: false,
        show: false, // Hide the default text-based itinerary
        addWaypoints: false,
        lineOptions: {
          styles: [{ color: "hsl(var(--primary))", opacity: 0.8, weight: 6 }],
        },
        createMarker: function () {
          return null;
        }, // Don't create start/end markers
      }).addTo(mapRef.current);
    }
  }, [route]);

  return (
    <div
      id={mapId}
      className="w-full h-full bg-muted"
      style={{ zIndex: 0 }}
    ></div>
  );
}