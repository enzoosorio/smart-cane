"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, ShieldAlert, MapPin } from "lucide-react";
import { CaneEvent, Severity } from "@/lib/mockData";

interface EventCardProps {
  event: CaneEvent | null;
  onViewMap?: () => void;
}

const SEVERITY_STYLES = {
  low:    "border-white/10 bg-[#FFF]",
  medium: "border-amber-500/30 bg-[#FFF]",
  high:   "border-red-500/40 bg-[#FFF]",
};

const SEVERITY_TEXT = {
  low:    "text-white/70",
  medium: "text-amber-400",
  high:   "text-red-400",
};

const TYPE_LABELS: Record<string, string> = {
  obstacle: "Obstáculo",
  panic:    "Pánico",
};

export default function EventCard({ event, onViewMap }: EventCardProps) {
  const [animKey, setAnimKey] = useState(0);

  // Trigger re-animation when event changes
  useEffect(() => {
    if (event) setAnimKey((k) => k + 1);
  }, [event?.id]);

  if (!event) {
    return (
      <div className="rounded-sm border border-black/10 bg-white p-5 min-w-55">
        <p className="font-playfair text-sm text-black mb-2 tracking-wide">Último evento</p>
        <p className="font-inter text-xs text-black">Sin eventos registrados</p>
      </div>
    );
  }

  const sev: Severity = event.severity;

  return (
    <div
      key={animKey}
      className={[
        "rounded-sm shadow-lg border p-5 w-96 animate-fade-slide-up",
        SEVERITY_STYLES[sev],
      ].join(" ")}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        {sev === "high" ? (
          <ShieldAlert className="w-8  text-red-400 shrink-0" />
        ) : (
          <AlertTriangle className="w-8 text-amber-400 shrink-0" />
        )}
        <p className="font-playfair text-xl text-black tracking-wide">Último evento</p>
      </div>

      {/* Rows */}
      <div className="flex items-center justify-between mb-2.5">
        <span className="font-inter text-xs text-black">Tipo de evento</span>
        <span className={`font-inter text-xs font-semibold ${SEVERITY_TEXT[sev]}`}>
          {TYPE_LABELS[event.type] ?? event.type}
        </span>
      </div>

      <div className="flex items-center justify-between mb-2.5">
        <span className="font-inter text-xs text-black">Hora</span>
        <span className="font-inter text-xs text-black tabular-nums">{event.timestamp}</span>
      </div>

      {event.data?.distanceCm && (
        <div className="flex items-center justify-between mb-2.5">
          <span className="font-inter text-xs text-black">Distancia</span>
          <span className="font-inter text-xs text-black">{event.data.distanceCm} cm</span>
        </div>
      )}

      {/* View on map button */}
      {onViewMap && (
        <button
          onClick={onViewMap}
          className={[
            "mt-3 w-full flex items-center bg-[#E8E5E5]/30 cursor-pointer justify-center gap-1.5",
            "rounded-lg border py-2 px-3",
            "font-inter text-xs font-medium transition-colors",
            sev === "high"
              ? "border-red-500/30 text-red-300 hover:bg-red-500/10"
              : "border-white/10 text-black hover:bg-white/5",
          ].join(" ")}
        >
          <MapPin className="w-3 h-3" />
          Ver en el Mapa
        </button>
      )}
    </div>
  );
}
