"use client";

interface CaneModelProps {
  glowing?: boolean;
}

export default function CaneModel({ glowing }: CaneModelProps) {
  return (
    <div
      className={[
        "relative flex items-center justify-center w-full h-full min-h-[320px]",
        "rounded-2xl transition-all duration-700",
        glowing ? "animate-glow-cane" : "",
      ].join(" ")}
    >
      {/* SVG Placeholder */}
      <div
        className={[
          "relative flex flex-col items-center justify-center",
          "w-[180px] h-[320px] rounded-2xl border border-white/10",
          "bg-white/[0.03] backdrop-blur-sm",
          "transition-all duration-500",
          glowing ? "border-red-500/30 shadow-[0_0_32px_rgba(239,68,68,0.2)]" : "",
        ].join(" ")}
      >
        {/* Glow indicator dot */}
        {glowing && (
          <span className="absolute top-3 right-3 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
          </span>
        )}

        {/* Mount point label */}
        <p className="font-inter text-[10px] uppercase tracking-[0.2em] text-white/20 select-none">
          cane model
        </p>
        <p className="font-inter text-[9px] text-white/10 mt-1 select-none">
          SVG will be mounted here
        </p>
      </div>
    </div>
  );
}
