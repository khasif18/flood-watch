import type { FloodAlert } from '@/lib/types';

// This file is now deprecated in favor of fetching from Firestore.
// It is kept for reference or as a fallback.
export const floodAlerts: FloodAlert[] = [
  {
    id: 'fa-001',
    location: 'RTC Complex Area',
    severity: 'High',
    time: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    report: 'Heavy rainfall has caused severe waterlogging near the RTC Complex. Traffic is heavily congested. Buses are being diverted. People are advised to avoid this route if possible.',
    coordinates: { lat: 17.7229, lng: 83.3011 },
  },
  {
    id: 'fa-002',
    location: 'MVP Colony, Sector 1',
    severity: 'Medium',
    time: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    report: 'Main roads in MVP Colony, Sector 1 are experiencing moderate flooding due to overflowing drains. Some residential areas have water entering their compounds. GVMC officials are on site.',
    coordinates: { lat: 17.7388, lng: 83.3323 },
  },
];
