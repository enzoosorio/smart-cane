"use client";

import { useEffect, useRef, useState, useCallback, type ReactNode } from "react";
import { Footprints, MapPin, ChevronDown, Map } from "lucide-react";

import StatusCard     from "./StatusCard";
import EventCard      from "./EventCard";
import CaneModel      from "./CaneModel";
import MapView        from "./MapView";
import AssistantPanel from "./AssistantPanel";
import LogsSidebar    from "./LogsSidebar";

import {
  CaneEvent,
  Device,
  RiskZone,
  INITIAL_DEVICE,
  INITIAL_EVENTS,
  INITIAL_RISK_ZONES,
  STEPS_TODAY,
  DISTANCE_KM,
} from "@/lib/mockData";

import { generateEvent, moveDevice, recalculateRiskZones } from "@/lib/eventGenerator";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// ─── Mini metric card ─────────────────────────────────────────────────────────
function MetricCard({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-sm border border-black/10 bg-white shadow-lg p-4 w-48 h-32 flex flex-col items-center justify-start gap-4 min-w-25">
      <p className="font-inter text-[10px] uppercase tracking-widest text-black">{label}</p>
      <p className="font-inter text-5xl font-bold text-black tabular-nums leading-none">
        {value}
      </p>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [device,     setDevice]     = useState<Device>(INITIAL_DEVICE);
  const [events,     setEvents]     = useState<CaneEvent[]>(INITIAL_EVENTS);
  const [riskZones,  setRiskZones]  = useState<RiskZone[]>(INITIAL_RISK_ZONES);
  const [glowing,    setGlowing]    = useState(false);
  const [eventCount, setEventCount] = useState(INITIAL_EVENTS.length);
  const [countKey,   setCountKey]   = useState(0);
  const [logsOpen,   setLogsOpen]   = useState(false);
  const mapSectionRef = useRef<HTMLDivElement>(null);

  const latestEvent = events[events.length - 1] ?? null;

  // ─── Random event loop ─────────────────────────────────────────────────
  useEffect(() => {
    function schedule() {
      const delay = 6000 + Math.random() * 4000; // 6–10 s
      return setTimeout(() => {
        setDevice((prevDevice: Device) => {
          const moved = moveDevice(prevDevice);

          setEvents((prevEvents) => {
            const newEvt  = generateEvent(moved);
            const updated = [...prevEvents, newEvt];

            // Use functional updater so we always have latest riskZones
            setRiskZones((prevZones) => recalculateRiskZones(updated, prevZones));
            setEventCount(updated.length);
            setCountKey((k) => k + 1);

            // Glow + flash
            setGlowing(true);
            setTimeout(() => setGlowing(false), 2500);

            return updated;
          });

          return moved;
        });

        handle = schedule();
      }, delay);
    }

    let handle = schedule();
    return () => clearTimeout(handle);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useGSAP(() => {
    // changing mango color from cane SVG when glowing
      if(glowing) {
        gsap.to("#parte-mango", {
          fill: "#ef4444",
          duration: 0.3,
          stagger: 0.05,
          yoyo: true,
          onComplete: () => {
          
            gsap.to("#parte-mango", {
              fill: "#211C1C",
              delay: 0.2,
              duration: 0.3,
              stagger: 0.05,
            });
          
          }
        })
      }


  }, [glowing])

  useGSAP(() =>{

    let tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".total-container",
        start: "top top",
        pin: ".baston-svg",
        end: "bottom bottom",
        scrub: true,
      }
    });
    tl.to('.baston-svg', {
      x: '-420%',
      scale: 0.6,
      transformOrigin: "center center",
      ease: "none",
    }, 0)

  },[])

  const scrollToMap = useCallback(() => {
    mapSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <div className="total-container relative font-inter bg-[#f6f6f7] text-black min-h-screen ">

      {/* ═══════════════════════════════════════════════════════
          SECTION 1 — Main dashboard (100vh)
      ═══════════════════════════════════════════════════════ */}
      <section className="relative flex flex-col h-screen max-h-screen overflow-hidden px-6 py-6 gap-4">

        {/* ── Logs sidebar ─────────────────────────────────── */}
        <LogsSidebar
          open={logsOpen}
          onClose={() => setLogsOpen(false)}
          events={events}
        />

        {/* ── Row 1: top area ──────────────────────────────────── */}
        <div className="flex items-start justify-evenly gap-20  flex-1 min-h-0">

          {/* Left column */}
          <div className="flex flex-col items-start justify-center gap-8 w-96 h-full">
            <div className="flex flex-col items-start justify-center gap-3 w-96 ">
              <StatusCard device={device} />

            <EventCard
              event={latestEvent}
              onViewMap={scrollToMap}
            />
            </div>

            {/* Ver todos los logs */}
            <button
              onClick={() => setLogsOpen(true)}
              className="rounded-sm border border-black/10 w-full font-playfair bg-black hover:bg-[#1a2030] transition-colors py-3 px-4 font-inter text-xs text-white/90 hover:text-white"
            >
              Ver todos los logs
            </button>
          </div>

          {/* Center column — CaneModel */}
          <div className="w-100 flex flex-col items-center justify-center h-full gap-4">
            {/* <CaneModel glowing={glowing} /> */}
            <CaneModel />
            
            <button onClick={scrollToMap} className=" cursor-pointer shadow-sm rounded-full border border-black/50 animate-bounce absolute top-3/4 left-1/2 -translate-x-1/2 text-black hover:text-black transition-colors">
              <ChevronDown className="w-12" />
            </button>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-3 w-100 shrink-0 h-full">

            {/* Metric cards row */}
            <div className="flex gap-3">
              <MetricCard
                label="eventos hoy"
                value={
                  <span key={countKey} className="inline-block animate-bounce-count">
                    {eventCount}
                  </span>
                }
              />
              <MetricCard label="t / i" value={`${DISTANCE_KM}h`} />
            </div>

            {/* Mini map */}
            <MapView
              device={device}
              events={events}
              riskZones={riskZones}
              className="flex-1 min-h-0 rounded-sm"
            />

            {/* Ver ubicación */}
            <button
              onClick={scrollToMap}
              className="rounded-sm border border-black/10 bg-black hover:bg-[#1a2030] transition-colors py-3 px-4 font-inter text-xs text-white/90 hover:text-white flex items-center justify-center gap-2"
            >
              <Map className="w-3.5 h-3.5" />
              Ver ubicación en tiempo real
            </button>
          </div>
        </div>

        {/* ── SMART CANE title ───────────────────────────────── */}
        <div className="flex justify-center pb-1 pointer-events-none select-none">
          <h1 className="font-playfair text-[clamp(2.5rem,8vw,7rem)] font-bold text-black uppercase leading-none">
            SMART CANE
          </h1>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 2 — Map full view
      ═══════════════════════════════════════════════════════ */}
      <section
        ref={mapSectionRef}
        className="relative flex h-screen max-h-screen overflow-hidden"
      >
        {/* Left panel */}
        <div className="w-96 shrink-0 flex flex-col items-center  bg-amber-200/20 justify-center gap-8 border-r border-white/5 px-6 py-8">

          {/* Cane model placeholder (small) */}
          <div className="w-22.5 h-80 rounded-sm border border-white/6 flex items-center justify-center">
            <p className="font-inter text-[9px] text-black text-center px-2 leading-snug">
              
            </p>
          </div>

          {/* Steps */}
          <div className="flex items-center gap-3 w-3/4 justify-between">
            <Footprints className="w-6 h-6 text-black shrink-0" />
            <div>
              <p className="font-inter text-2xl font-bold text-black tabular-nums leading-none">
                {STEPS_TODAY.toLocaleString()}
              </p>
              <p className="font-inter text-[10px] text-black mt-0.5">pasos</p>
            </div>
          </div>

          {/* Distance */}
          <div className="flex items-center gap-3 w-3/4 justify-between">
            <MapPin className="w-6 h-6 text-black shrink-0" />
            <div>
              <p className="font-inter text-2xl font-bold text-black tabular-nums leading-none">
                {DISTANCE_KM} km
              </p>
              <p className="font-inter text-[10px] text-black mt-0.5">recorridos</p>
            </div>
          </div>
        </div>

        {/* Full map */}
        <div className="flex-1 relative">
          <MapView
            device={device}
            events={events}
            riskZones={riskZones}
            className="absolute inset-0"
          />
        </div>
      </section>

      {/* ─── Floating assistant ──────────────────────────────── */}
      <AssistantPanel events={events} riskZones={riskZones} />
    </div>
  );
}
