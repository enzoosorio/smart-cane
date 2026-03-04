// ─── Types ──────────────────────────────────────────────────────────────────

export type Device = {
  id: string;
  status: "connected" | "offline";
  batteryLevel: number;
  lastSync: string;
  location: {
    lat: number;
    lng: number;
  };
};

export type EventType = "obstacle" | "panic";
export type Severity  = "low" | "medium" | "high";

export type CaneEvent = {
  id: string;
  type: EventType;
  severity: Severity;
  timestamp: string;
  location: {
    lat: number;
    lng: number;
  };
  data?: {
    distanceCm?: number;
  };
  isRead: boolean;
};

export type RiskZone = {
  id: string;
  center: {
    lat: number;
    lng: number;
  };
  radiusMeters: number;
  riskLevel: Severity;
  eventCount: number;
};

// ─── Initial mock data ───────────────────────────────────────────────────────

const BASE_LOCATION = { lat: -12.1036, lng: -77.0321 }; // San Isidro, Lima

export const INITIAL_DEVICE: Device = {
  id: "cane-001",
  status: "connected",
  batteryLevel: 87,
  lastSync: new Date().toLocaleTimeString("es-PE", { hour12: false }),
  location: { ...BASE_LOCATION },
};

export const INITIAL_EVENTS: CaneEvent[] = [
  {
    id: "evt-001",
    type: "panic",
    severity: "high",
    timestamp: new Date().toLocaleTimeString("es-PE", { hour12: false }),
    location: { lat: BASE_LOCATION.lat + 0.0004, lng: BASE_LOCATION.lng - 0.0003 },
    isRead: false,
  },
  {
    id: "evt-002",
    type: "obstacle",
    severity: "medium",
    timestamp: new Date(Date.now() - 120000).toLocaleTimeString("es-PE", { hour12: false }),
    location: { lat: BASE_LOCATION.lat - 0.0002, lng: BASE_LOCATION.lng + 0.0005 },
    data: { distanceCm: 38 },
    isRead: true,
  },
];

export const INITIAL_RISK_ZONES: RiskZone[] = [
  {
    id: "rz-001",
    center: { lat: BASE_LOCATION.lat + 0.001, lng: BASE_LOCATION.lng - 0.001 },
    radiusMeters: 80,
    riskLevel: "high",
    eventCount: 5,
  },
  {
    id: "rz-002",
    center: { lat: BASE_LOCATION.lat - 0.0015, lng: BASE_LOCATION.lng + 0.002 },
    radiusMeters: 60,
    riskLevel: "medium",
    eventCount: 3,
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function formatTime(date = new Date()): string {
  return date.toLocaleTimeString("es-PE", { hour12: false });
}

export function randomId(): string {
  return Math.random().toString(36).slice(2, 9);
}

export const STEPS_TODAY  = 2340;
export const DISTANCE_KM  = 3.2;
export const EVENTS_TODAY_INIT = INITIAL_EVENTS.length;
