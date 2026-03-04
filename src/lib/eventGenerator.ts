import {
  CaneEvent,
  Device,
  EventType,
  RiskZone,
  Severity,
  formatTime,
  randomId,
} from "./mockData";

// ─── Random helpers ──────────────────────────────────────────────────────────

function jitter(base: number, range = 0.003): number {
  return base + (Math.random() - 0.5) * range;
}

function pickSeverity(): Severity {
  const r = Math.random();
  if (r < 0.4) return "low";
  if (r < 0.75) return "medium";
  return "high";
}

// ─── Event generation ────────────────────────────────────────────────────────

export function generateEvent(device: Device): CaneEvent {
  const isPanic = Math.random() < 0.3;
  const type: EventType = isPanic ? "panic" : "obstacle";
  const severity = isPanic ? ("high" as Severity) : pickSeverity();

  const location = {
    lat: jitter(device.location.lat),
    lng: jitter(device.location.lng),
  };

  return {
    id: `evt-${randomId()}`,
    type,
    severity,
    timestamp: formatTime(),
    location,
    data: type === "obstacle" ? { distanceCm: Math.floor(20 + Math.random() * 80) } : undefined,
    isRead: false,
  };
}

// ─── Device movement ─────────────────────────────────────────────────────────

export function moveDevice(device: Device): Device {
  return {
    ...device,
    location: {
      lat: jitter(device.location.lat, 0.0008),
      lng: jitter(device.location.lng, 0.0008),
    },
    lastSync: formatTime(),
  };
}

// ─── Risk zone recalculation ─────────────────────────────────────────────────

export function recalculateRiskZones(
  events: CaneEvent[],
  existing: RiskZone[]
): RiskZone[] {
  // Keep existing zones and update counts; add a new zone if a high-severity cluster grows
  const highEvents = events.filter((e) => e.severity === "high").slice(-10);

  if (highEvents.length === 0) return existing;

  const avgLat = highEvents.reduce((s, e) => s + e.location.lat, 0) / highEvents.length;
  const avgLng = highEvents.reduce((s, e) => s + e.location.lng, 0) / highEvents.length;

  // Update or replace first zone
  const updated: RiskZone[] = [
    {
      id: existing[0]?.id ?? `rz-${randomId()}`,
      center: { lat: avgLat, lng: avgLng },
      radiusMeters: Math.min(40 + highEvents.length * 8, 150),
      riskLevel: highEvents.length >= 5 ? "high" : highEvents.length >= 3 ? "medium" : "low",
      eventCount: highEvents.length,
    },
    ...existing.slice(1),
  ];

  return updated;
}
