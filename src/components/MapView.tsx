"use client";

import { useEffect, useRef } from "react";
import { CaneEvent, Device, RiskZone } from "@/lib/mockData";

// ─── Dark map style ──────────────────────────────────────────────────────────
const DARK_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: "geometry",        stylers: [{ color: "#0d1117" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0d1117" }] },
  { elementType: "labels.text.fill",   stylers: [{ color: "#6b7280" }] },
  { featureType: "road",            elementType: "geometry",     stylers: [{ color: "#1e2433" }] },
  { featureType: "road",            elementType: "labels.text.fill", stylers: [{ color: "#4b5563" }] },
  { featureType: "water",           elementType: "geometry",     stylers: [{ color: "#0a0e14" }] },
  { featureType: "water",           elementType: "labels.text.fill", stylers: [{ color: "#1e3a4f" }] },
  { featureType: "poi",             elementType: "geometry",     stylers: [{ color: "#121820" }] },
  { featureType: "poi.park",        elementType: "geometry",     stylers: [{ color: "#0f1f13" }] },
  { featureType: "transit",         elementType: "geometry",     stylers: [{ color: "#141c2a" }] },
  { featureType: "administrative",  elementType: "geometry.stroke", stylers: [{ color: "#1e2433" }] },
  { featureType: "administrative.land_parcel", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "road.local",      elementType: "labels",       stylers: [{ visibility: "off" }] },
];

const RISK_COLORS: Record<string, string> = {
  low:    "#22c55e",
  medium: "#f59e0b",
  high:   "#ef4444",
};

// ─── Shared loader promise ────────────────────────────────────────────────────
// Both MapView instances mount at the same time. A single promise shared across
// instances ensures the second map doesn't miss the script `load` event.
declare global {
  interface Window { __gmapsReady?: Promise<void>; }
}

function loadGoogleMaps(apiKey: string): Promise<void> {
  if (!window.__gmapsReady) {
    window.__gmapsReady = new Promise<void>((resolve) => {
      if (window.google?.maps) { resolve(); return; }
      const script = document.createElement("script");
      script.id    = "gmaps-script";
      script.src   = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      document.head.appendChild(script);
    });
  }
  return window.__gmapsReady;
}

interface MapViewProps {
  device: Device;
  events: CaneEvent[];
  riskZones: RiskZone[];
  className?: string;
}

export default function MapView({ device, events, riskZones, className = "" }: MapViewProps) {
  const containerRef  = useRef<HTMLDivElement>(null);
  const mapRef        = useRef<google.maps.Map | null>(null);
  const markerRef     = useRef<google.maps.Marker | null>(null);
  const circlesRef    = useRef<google.maps.Circle[]>([]);
  const eventMarkersRef = useRef<google.maps.Marker[]>([]);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

  // ─── Load API & init map ─────────────────────────────────────────────────
  useEffect(() => {
    if (!apiKey || !containerRef.current) return;
    let cancelled = false;

    loadGoogleMaps(apiKey).then(() => {
      if (cancelled || mapRef.current || !containerRef.current) return;

      const map = new window.google.maps.Map(containerRef.current, {
        center: device.location,
        zoom: 15,
        styles: DARK_STYLE,
        disableDefaultUI: true,
        zoomControl: true,
        zoomControlOptions: {
          position: window.google.maps.ControlPosition.RIGHT_BOTTOM,
        },
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });
      mapRef.current = map;

      markerRef.current = new window.google.maps.Marker({
        position: device.location,
        map,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: "#ef4444",
          fillOpacity: 0.9,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        },
        title: "Smart Cane",
        zIndex: 100,
      });
    });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Update marker position ───────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    const pos = new window.google.maps.LatLng(device.location.lat, device.location.lng);
    markerRef.current.setPosition(pos);
    mapRef.current.panTo(pos);
  }, [device.location]);

  // ─── Update risk zone circles ─────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing circles
    circlesRef.current.forEach((c) => c.setMap(null));
    circlesRef.current = [];

    riskZones.forEach((zone) => {
      const color = RISK_COLORS[zone.riskLevel];
      const circle = new window.google.maps.Circle({
        map: mapRef.current!,
        center: zone.center,
        radius: zone.radiusMeters,
        fillColor: color,
        fillOpacity: 0.12,
        strokeColor: color,
        strokeOpacity: 0.5,
        strokeWeight: 1.5,
      });
      circlesRef.current.push(circle);
    });
  }, [riskZones]);

  // ─── Show event markers for recent events ────────────────────────────────
  useEffect(() => {
    if (!mapRef.current) return;

    eventMarkersRef.current.forEach((m) => m.setMap(null));
    eventMarkersRef.current = [];

    const recent = events.slice(-8);
    recent.forEach((evt) => {
      const color = evt.severity === "high" ? "#ef4444" : evt.severity === "medium" ? "#f59e0b" : "#6b7280";
      const m = new window.google.maps.Marker({
        position: evt.location,
        map: mapRef.current!,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 5,
          fillColor: color,
          fillOpacity: 0.7,
          strokeColor: "#0d1117",
          strokeWeight: 1,
        },
        title: `${evt.type} – ${evt.timestamp}`,
      });
      eventMarkersRef.current.push(m);
    });
  }, [events]);

  return (
    // `relative` intentionally removed — parent or className controls positioning.
    // Keeping it here would conflict with `absolute` passed for the fullscreen map.
    <div className={`overflow-hidden ${className}`}>
      {!apiKey && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white border border-black/10">
          <p className="font-inter text-xs text-black text-center px-4">
            Agrega{" "}
            <code className="text-amber-500">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code>
            {" "}en <code className="text-black">.env.local</code>
          </p>
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
