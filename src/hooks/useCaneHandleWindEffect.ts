"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const lerp = (start: number, end: number, amount: number): number =>
  start + (end - start) * amount;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

// ─── Config ───────────────────────────────────────────────────────────────────

const VELOCITY_MULTIPLIER = 0.15; // how much velocity maps to target position
const MAX_TRANSLATE       = 40;    // ±px ceiling
const LERP_AMOUNT         = 0.18; // smoothing factor (lower = more lag)
const ROTATION_MULTIPLIER = 0.12; // subtle tilt from horizontal velocity

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Attaches a wind-like motion to the referenced SVG <g> element.
 * The group reacts to mouse velocity across the whole window, then
 * decays back to rest when the mouse stops.
 *
 * @param targetRef  - React ref pointing to the <g> (or any Element)
 *                     that GSAP should transform.
 */
export function useCaneHandleWindEffect(
  targetRef: React.RefObject<Element | null>
): void {
  // Keep all animation state in refs – no React re-renders
  const mouse = useRef({ x: 0, y: 0, prevX: 0, prevY: 0 });
  const velocity = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0, rotation: 0 });
  const rafId = useRef<number>(0);
  const isRunning = useRef(false);

  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;

    // ── Mouse listener ──────────────────────────────────────────────────────
    function onMouseMove(e: MouseEvent) {
      const m = mouse.current;
      const v = velocity.current;

      v.x = e.clientX - m.prevX;
      v.y = e.clientY - m.prevY;

      m.prevX = m.x;
      m.prevY = m.y;
      m.x     = e.clientX;
      m.y     = e.clientY;

      target.current.x = clamp(v.x * VELOCITY_MULTIPLIER, -MAX_TRANSLATE, MAX_TRANSLATE);
      target.current.y = clamp(v.y * VELOCITY_MULTIPLIER, -MAX_TRANSLATE, MAX_TRANSLATE);
    }

    // ── Animation loop ──────────────────────────────────────────────────────
    function tick() {
      const c = current.current;
      const t = target.current;
      const v = velocity.current;

      c.x        = lerp(c.x,        t.x,                        LERP_AMOUNT);
      c.y        = lerp(c.y,        t.y,                        LERP_AMOUNT);
      c.rotation = lerp(c.rotation, v.x * ROTATION_MULTIPLIER,  LERP_AMOUNT);

      // Decay velocity toward 0 each frame so the group returns to rest
      v.x = lerp(v.x, 0, 0.12);
      v.y = lerp(v.y, 0, 0.12);

      // Let target decay too so the cane drifts back to center
      t.x = lerp(t.x, 0, 0.06);
      t.y = lerp(t.y, 0, 0.06);

      gsap.set(el, {
        x:               c.x,
        y:               c.y,
        rotation:        c.rotation,
        transformOrigin: "center top",
      });

      rafId.current = requestAnimationFrame(tick);
    }

    // ── Start ───────────────────────────────────────────────────────────────
    if (!isRunning.current) {
      isRunning.current = true;
      rafId.current = requestAnimationFrame(tick);
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true });

    // ── Cleanup ─────────────────────────────────────────────────────────────
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(rafId.current);
      isRunning.current = false;

      // Reset transform on unmount
      gsap.set(el, { x: 0, y: 0, rotation: 0 });
    };
  }, [targetRef]);
}
