"use client";

import { useState } from "react";
import { Bot, X, ChevronRight } from "lucide-react";
import { CaneEvent, RiskZone } from "@/lib/mockData";

interface AssistantPanelProps {
  events: CaneEvent[];
  riskZones: RiskZone[];
}

type QA = { question: string; answer: string | null };

const QUICK_QUESTIONS = [
  "¿Cuántos eventos hay hoy?",
  "¿Cuál es el último evento?",
  "¿Hay zonas de alto riesgo activas?",
];

function computeAnswer(question: string, events: CaneEvent[], riskZones: RiskZone[]): string {
  if (question === QUICK_QUESTIONS[0]) {
    return `Hoy se han registrado ${events.length} evento${events.length !== 1 ? "s" : ""}.`;
  }

  if (question === QUICK_QUESTIONS[1]) {
    const latest = events[events.length - 1];
    if (!latest) return "No se han registrado eventos aún.";
    const typeLabel = latest.type === "panic" ? "Pánico" : "Obstáculo";
    const sevLabel  = latest.severity === "high" ? "alta" : latest.severity === "medium" ? "media" : "baja";
    return `El último evento fue un ${typeLabel} de severidad ${sevLabel} registrado a las ${latest.timestamp}.`;
  }

  if (question === QUICK_QUESTIONS[2]) {
    const highZones = riskZones.filter((z) => z.riskLevel === "high");
    if (highZones.length === 0) return "No hay zonas de alto riesgo activas en este momento.";
    return `Hay ${highZones.length} zona${highZones.length > 1 ? "s" : ""} de alto riesgo activa${highZones.length > 1 ? "s" : ""} con un total de ${highZones.reduce((s, z) => s + z.eventCount, 0)} eventos registrados.`;
  }

  return "No tengo información sobre esa consulta.";
}

export default function AssistantPanel({ events, riskZones }: AssistantPanelProps) {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<QA[]>([]);

  function handleQuestion(q: string) {
    const answer = computeAnswer(q, events, riskZones);
    setHistory((prev) => [...prev, { question: q, answer }]);
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={[
          "fixed bottom-6 right-6 z-50 cursor-pointer flex w-16 h-16 items-center justify-center",
          "rounded-full shadow-lg transition-all duration-200",
          "bg-[#1e2433]/50 backdrop-blur-2xl border border-white/10 hover:bg-[#252e40] hover:scale-105",
          open ? "rotate-45" : "",
        ].join(" ")}
        aria-label="Toggle assistant"
      >
        {open ? (
          <X className="w-8 h-8 text-white/70" />
        ) : (
          <Bot className="w-8 h-8 text-white/70" />
        )}
      </button>

      {/* Panel */}
      {open && (
        <div
          className={[
            "fixed bottom-22 right-6 z-50 w-80",
            "rounded-2xl border border-white/8 bg-[#10151c]/95 backdrop-blur-md",
            "shadow-2xl overflow-hidden animate-fade-slide-up",
          ].join(" ")}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/6 flex items-center gap-2">
            <Bot className="w-4 h-4 text-white/40" />
            <span className="font-inter text-xs font-medium text-white/60 tracking-wide uppercase">
              Asistente
            </span>
          </div>

          {/* Chat history */}
          {history.length > 0 && (
            <div className="max-h-52 overflow-y-auto px-4 py-3 flex flex-col gap-3">
              {history.map((item, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="self-end rounded-sm rounded-tr-sm bg-[#1e2a3a] px-3 py-2 max-w-[90%]">
                    <p className="font-inter text-[11px] text-white/70">{item.question}</p>
                  </div>
                  {item.answer && (
                    <div className="self-start rounded-sm rounded-tl-sm bg-white border border-white/5 px-3 py-2 max-w-[90%]">
                      <p className="font-inter text-[11px] text-black leading-relaxed">{item.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Quick questions */}
          <div className="px-4 py-3 border-t border-white/6 flex flex-col gap-2">
            <p className="font-inter text-[10px] uppercase tracking-widest text-white/25 mb-1">
              Preguntas rápidas
            </p>
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => handleQuestion(q)}
                className="flex items-center justify-between w-full text-left px-3 py-2 rounded-lg border border-white/6 bg-white/3 hover:bg-white/6 transition-colors group"
              >
                <span className="font-inter text-[11px] text-white/50 group-hover:text-white/70 transition-colors leading-snug">
                  {q}
                </span>
                <ChevronRight className="w-3 h-3 text-white/20 shrink-0 ml-2 group-hover:text-white/40 transition-colors" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
