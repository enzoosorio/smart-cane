"use client";

import { useRef, useState } from "react";
import { X, AlertTriangle, Siren } from "lucide-react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { CaneEvent } from "@/lib/mockData";

// ─── Severity badge colours ───────────────────────────────────────────────────
const SEVERITY_STYLES: Record<string, string> = {
  high:   "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-700",
  low:    "bg-emerald-100 text-emerald-700",
};

// ─── Compact log row ──────────────────────────────────────────────────────────
function LogRow({ event }: { event: CaneEvent }) {
  const isObstacle = event.type === "obstacle";
  const Icon = isObstacle ? AlertTriangle : Siren;
  const label = isObstacle ? "Obstáculo" : "Pánico";
  const severityClass = SEVERITY_STYLES[event.severity] ?? "bg-gray-100 text-gray-600";

  return (
    <div className="flex items-start gap-3 rounded-sm border border-black/8 bg-[#fafafa] px-4 py-3">
      {/* Icon */}
      <div className="mt-0.5 shrink-0">
        <Icon className="w-4 h-4 text-black/50" />
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-playfair text-sm font-semibold text-black leading-none">
            {label}
          </span>
          <span
            className={`font-inter text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${severityClass}`}
          >
            {event.severity}
          </span>
        </div>

        <p className="font-inter text-[10px] text-black/50 mt-1 leading-none">
          {event.timestamp}
        </p>

        {event.data?.distanceCm !== undefined && (
          <p className="font-inter text-[10px] text-black/40 mt-0.5 leading-none">
            {event.data.distanceCm} cm
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
interface LogsSidebarProps {
  open: boolean;
  onClose: () => void;
  events: CaneEvent[];
}

const ITEMS_PER_PAGE = 10;

export default function LogsSidebar({ open, onClose, events }: LogsSidebarProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  // ── GSAP slide ────────────────────────────────────────────────────────────
  useGSAP(() => {
    if (!panelRef.current) return;

    if (open) {
      gsap.to(panelRef.current, {
        x: 0,
        duration: 0.4,
        ease: "power3.out",
      });
    } else {
      gsap.to(panelRef.current, {
        x: "-100%",
        duration: 0.35,
        ease: "power3.in",
      });
    }
  }, [open]);

  // ── Pagination ────────────────────────────────────────────────────────────
  const sortedEvents = [...events].reverse();
  const totalPages   = Math.max(1, Math.ceil(sortedEvents.length / ITEMS_PER_PAGE));
  const clampedPage  = Math.min(page, totalPages - 1);
  const paginated    = sortedEvents.slice(
    clampedPage * ITEMS_PER_PAGE,
    (clampedPage + 1) * ITEMS_PER_PAGE,
  );

  return (
    <div
      ref={panelRef}
      className="absolute top-0 left-0 h-full w-96 bg-white shadow-2xl z-50 flex flex-col"
      style={{ transform: "translateX(-100%)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-black/10 shrink-0">
        <h2 className="font-playfair text-lg font-bold text-black">Historial de eventos</h2>
        <button
          onClick={onClose}
          className="text-black/50 hover:text-black transition-colors"
          aria-label="Cerrar panel"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 min-h-0">
        {paginated.length === 0 ? (
          <p className="font-inter text-xs text-black/40 text-center mt-8">
            Sin eventos registrados.
          </p>
        ) : (
          paginated.map((evt) => <LogRow key={evt.id} event={evt} />)
        )}
      </div>

      {/* Pagination footer */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-black/10 shrink-0">
        <button
          disabled={clampedPage === 0}
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          className="font-inter text-xs text-black disabled:opacity-30 hover:underline transition-opacity"
        >
          Anterior
        </button>

        <span className="font-inter text-xs text-black/50">
          Página {clampedPage + 1} de {totalPages}
        </span>

        <button
          disabled={clampedPage >= totalPages - 1}
          onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          className="font-inter text-xs text-black disabled:opacity-30 hover:underline transition-opacity"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}
