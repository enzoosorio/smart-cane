"use client";

import { Battery, BatteryLow, BatteryMedium, BatteryFull, Wifi, WifiOff } from "lucide-react";
import { Device } from "@/lib/mockData";
import { ReusableCard } from "./ReusableCard";

interface StatusCardProps {
  device: Device;
}

function BatteryIcon({ level }: { level: number }) {
  if (level < 25)  return <BatteryLow  className="w-4 h-4 text-red-400"   />;
  if (level < 60)  return <BatteryMedium className="w-4 h-4 text-amber-400" />;
  if (level < 85)  return <Battery     className="w-4 h-4 text-green-400"  />;
  return              <BatteryFull  className="w-4 h-4 text-green-400"  />;
}

export default function StatusCard({ device }: StatusCardProps) {
  const isConnected = device.status === "connected";

  return (
    <ReusableCard>
      {/* Title */}
      <p className="font-playfair text-xl text-black mb-4 tracking-wide">
        Estado del bastón
      </p>

      {/* Connection row */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-inter text-sm text-black">Conexión</span>
        <span className="flex items-center gap-1.5">
          {isConnected ? (
            <>
              {/* Pulse ring */}
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
              </span>
              <Wifi className="w-3.5 h-3.5 text-green-400" />
              <span className="font-inter text-sm text-green-400">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-red-400" />
              <span className="font-inter text-sm text-red-400">Offline</span>
            </>
          )}
        </span>
      </div>

      {/* Battery row */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-inter text-sm text-black">Nivel de batería</span>
        <span className="flex items-center gap-1.5">
          <BatteryIcon level={device.batteryLevel} />
          <span
            className={[
              "font-inter text-sm font-semibold",
              device.batteryLevel < 25
                ? "text-red-400"
                : device.batteryLevel < 60
                ? "text-amber-400"
                : "text-green-400",
            ].join(" ")}
          >
            {device.batteryLevel}%
          </span>
        </span>
      </div>

      {/* Last sync row */}
      <div className="flex items-center justify-between">
        <span className="font-inter text-sm text-black">Última sincronización</span>
        <span className="font-inter text-sm text-black tabular-nums">
          {device.lastSync}
        </span>
      </div>
    </ReusableCard>
  );
}
