import type { FloodAlert } from '@/lib/types';

export const floodAlerts: FloodAlert[] = [
  {
    id: 'fa-001',
    location: 'Willow Creek, Rivertown',
    severity: 'High',
    time: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    report: 'Heavy rainfall overnight has caused Willow Creek to overflow its banks. The downtown area of Rivertown is experiencing significant flooding. Emergency services are on site. Residents in low-lying areas are advised to evacuate immediately. Main Street and 2nd Avenue are closed.',
    coordinates: { lat: 40.7128, lng: -74.0060 },
  },
  {
    id: 'fa-002',
    location: 'Green Valley Suburbs',
    severity: 'Medium',
    time: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    report: 'The Green Valley reservoir is approaching its maximum capacity. Minor flooding has been reported in the adjacent park and some residential streets. Sandbagging operations are underway. Residents should monitor the situation and be prepared for potential evacuations if rainfall continues.',
    coordinates: { lat: 40.7328, lng: -74.0260 },
  },
  {
    id: 'fa-003',
    location: 'Coastal Highway 7',
    severity: 'Low',
    time: new Date(Date.now() - 3600 * 1000 * 8).toISOString(),
    report: 'A combination of high tide and moderate rain is causing some water to pool on Coastal Highway 7 near mile marker 42. One lane is closed as a precaution. Drivers are urged to proceed with caution and expect minor delays.',
    coordinates: { lat: 40.6928, lng: -74.0160 },
  },
  {
    id: 'fa-004',
    location: 'Blackwood Industrial Park',
    severity: 'Critical',
    time: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
    report: 'A major levee breach has occurred along the Blackwood River, threatening the industrial park. Water levels are rising rapidly. All personnel must evacuate the area immediately. This is a life-threatening situation. Access roads are becoming impassable.',
    coordinates: { lat: 40.7528, lng: -73.9860 },
  },
  {
    id: 'fa-005',
    location: 'Sunnyvale Farms',
    severity: 'Medium',
    time: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
    report: 'Prolonged rainfall has saturated the ground at Sunnyvale Farms. The main irrigation canal is overflowing, leading to moderate flooding in several fields. Livestock has been moved to higher ground. No residential structures are immediately threatened.',
    coordinates: { lat: 40.7028, lng: -73.9660 },
  },
  {
    id: 'fa-006',
    location: 'Maplewood District',
    severity: 'Low',
    time: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
    report: 'Storm drains in the Maplewood residential district are overwhelmed by recent downpours. Some street flooding and water in basements have been reported. Public works crews are clearing debris from drains. The situation is expected to improve as the rain subsides.',
    coordinates: { lat: 40.7628, lng: -74.0260 },
  }
];
