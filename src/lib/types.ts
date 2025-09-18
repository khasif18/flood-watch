export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

export type FloodAlert = {
  id: string;
  location: string;
  severity: Severity;
  time: string; // ISO string
  report: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  verified?: boolean;
  verificationReason?: string;
  photoUrl?: string;
};

export type WaterLevelSensor = {
  id: string;
  location: string;
  waterLevel: number; // in feet
  lastReading: string; // ISO string
  status: 'Normal' | 'Elevated' | 'High' | 'Critical';
  coordinates: {
    lat: number;
    lng: number;
  };
};
