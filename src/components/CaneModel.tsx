"use client";

import { useRef, useEffect } from "react";
import { useCaneHandleWindEffect } from "@/hooks/useCaneHandleWindEffect";
import { BastonSVG } from "./BastonSVG";

interface CaneModelProps {
  glowing?: boolean;
}

export default function CaneModel({ glowing }: CaneModelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const asaRef       = useRef<SVGGElement | null>(null);

  // Resolve the <g id="asa-baston"> inside whatever SVG is rendered
  useEffect(() => {
    if (!containerRef.current) return;
    const g = containerRef.current.querySelector<SVGGElement>("#asa-baston");
    asaRef.current = g ?? null;
  }, []);

  useCaneHandleWindEffect(asaRef);

  return (
    <div
      className={[
        "relative flex items-center justify-center w-full h-screen ",
        "rounded-2xl transition-all duration-700",
        glowing ? "animate-glow-cane" : "",
      ].join(" ")}
    >
      <div
        ref={containerRef}
        className={[
          "relative flex flex-col items-center justify-center",
          "w-max rounded-2xl",
          "transition-all duration-500",
          glowing ? "border border-red-500/30 shadow-[0_0_32px_rgba(239,68,68,0.2)]" : "border border-white/10",
        ].join(" ")}
      >
       <BastonSVG glowing={glowing} />
      </div>
    </div>
  );
}
