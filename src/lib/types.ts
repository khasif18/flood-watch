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
};
