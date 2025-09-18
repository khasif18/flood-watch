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
    verified: true,
    verificationReason: "Verified based on multiple corroborating social media posts and traffic camera data showing significant water levels.",
    photoUrl: "https://images.unsplash.com/photo-1579202673409-20b7f6b9c969?q=80&w=600&h=400&fit=crop"
  },
  {
    id: 'fa-002',
    location: 'MVP Colony, Sector 1',
    severity: 'Medium',
    time: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    report: 'Main roads in MVP Colony, Sector 1 are experiencing moderate flooding due to overflowing drains. Some residential areas have water entering their compounds. GVMC officials are on site.',
    coordinates: { lat: 17.7388, lng: 83.3323 },
    verified: true,
    verificationReason: "Verified by a citizen report with a photo showing water levels up to the curb.",
  },
   {
    id: 'fa-003',
    location: 'Rushikonda Beach Road',
    severity: 'Critical',
    time: new Date(Date.now() - 3600 * 1000 * 0.5).toISOString(),
    report: 'The beach road is completely submerged due to a storm surge. Waves are crashing onto the road. Several vehicles are stuck. Immediate evacuation recommended for beachfront properties.',
    coordinates: { lat: 17.783, lng: 83.383 },
    verified: true,
    verificationReason: "Verified by multiple live video streams and reports from our water level sensor in the area indicating a critical surge.",
    photoUrl: "https://images.unsplash.com/photo-1603937305361-073c661346e0?q=80&w=600&h=400&fit=crop"
  },
  {
    id: 'fa-004',
    location: 'Gajuwaka Industrial Zone',
    severity: 'Low',
    time: new Date(Date.now() - 3600 * 1000 * 8).toISOString(),
    report: 'Minor waterlogging reported on internal roads in the industrial area after a short spell of rain. Traffic is slow but moving.',
    coordinates: { lat: 17.675, lng: 83.219 },
    verified: false,
    verificationReason: "Unverified. Low severity and no photographic evidence or other reports from the area.",
  },
  {
    id: 'fa-005',
    location: 'Andhra University Area',
    severity: 'Medium',
    time: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
    report: 'Waterlogging near the main gate of Andhra University. Students are having difficulty entering and exiting the campus. The underpass is flooded.',
    coordinates: { lat: 17.732, lng: 83.318 },
    verified: true,
    verificationReason: "Verified by a report from a university official. Photo shows water up to ankle height.",
    photoUrl: "https://images.unsplash.com/photo-1568602471322-7826d3a39c59?q=80&w=600&h=400&fit=crop"
  }
];
