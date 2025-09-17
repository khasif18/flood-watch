import type { FloodAlert } from '@/lib/types';

// Centered around Visakhapatnam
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
  {
    id: 'fa-003',
    location: 'Beach Road, near VUDA Park',
    severity: 'Low',
    time: new Date(Date.now() - 3600 * 1000 * 8).toISOString(),
    report: 'High tide combined with rain is causing minor waterlogging on Beach Road. Traffic is slow but moving. Caution is advised for two-wheelers.',
    coordinates: { lat: 17.7174, lng: 83.3239 },
  },
  {
    id: 'fa-004',
    location: 'Gajuwaka Industrial Zone',
    severity: 'Critical',
    time: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
    report: 'A major canal breach near the industrial zone has led to rapid, widespread flooding. This is a critical situation. All industrial units have been ordered to shut down and evacuate personnel immediately.',
    coordinates: { lat: 17.6945, lng: 83.2035 },
  },
  {
    id: 'fa-005',
    location: 'Kailasagiri Foothills',
    severity: 'Medium',
    time: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
    report: 'Runoff from Kailasagiri hill is causing moderate flooding in the residential areas at its base. Some risk of landslides is present. Residents in the immediate vicinity should be prepared to move to safer locations.',
    coordinates: { lat: 17.7473, lng: 83.3415 },
  },
  {
    id: 'fa-006',
    location: 'Jagadamba Junction',
    severity: 'High',
    time: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
    report: 'The entire Jagadamba Junction is submerged in knee-deep water. All shops have been closed, and vehicular movement is completely stalled. Emergency rescue teams are being deployed.',
    coordinates: { lat: 17.7126, lng: 83.2987 },
  }
];
