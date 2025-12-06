"use client";

import { useEffect, useRef } from "react";
import type { ProjectionPoint } from "@/lib/store";
import { useStore } from "@/lib/store";
import { WealthChart } from "./core";
import { useInertialIndex } from "../../hooks/use-inertial-index";
import { formatAgeYears, formatWealth } from "@/lib/format";

export function Chart() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<WealthChart | null>(null);
  const { projection, age, principal } = useStore();
  const lastPoint = projection.points[projection.points.length - 1];
  const maxYear = lastPoint?.year ?? 0;
  const [centerYear, applyYearDelta] = useInertialIndex((maxYear || 0) + 1);
  const dragActive = useRef(false);
  const lastX = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!chartRef.current) {
      chartRef.current = new WealthChart(canvas);
    }
    const year = Math.min(Math.max(centerYear, 0), maxYear);
    chartRef.current.draw(projection, age, year);
  }, [projection, age, centerYear, maxYear]);

  const activeYear = Math.min(Math.max(centerYear, 0), maxYear);
  const activePoint = samplePointAtYear(projection.points, activeYear);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragActive.current = true;
    lastX.current = e.clientX;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragActive.current) return;
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    const pixelsPerYear = 100;
    const deltaYears = -dx / pixelsPerYear;
    applyYearDelta(deltaYears);
  };

  const endDrag = () => {
    dragActive.current = false;
  };

  return (
    <div
      className="h-full w-full relative"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
        <CenterIndicator point={activePoint} principal={principal} />
      </div>
    </div>
  );
}

function CenterIndicator({
  point,
  principal,
}: {
  point: ProjectionPoint | null;
  principal: number;
}) {
  if (!point) return null;
  const rangeLo = point.ciLower;
  const rangeHi = point.ciUpper;
  const multiple = principal ? point.value / principal : 0;

  return (
    <div className="rounded-full text-xs sm:text-sm text-black/80 flex flex-col items-center gap-1">
      <div className="text-black/70 pb-10">{formatAgeYears(point.age)}</div>
      <div className="flex flex-col items-center pt-5">
        <div className="font-medium">
          ${formatWealth(point.value)}
          {multiple ? ` (${multiple.toFixed(1)}×)` : ""}
        </div>
        <div className="text-[11px] text-black/60">
          95% CI: ${formatWealth(rangeLo)} &mdash; ${formatWealth(rangeHi)}
        </div>
      </div>
    </div>
  );
}

function samplePointAtYear(
  points: ProjectionPoint[],
  year: number,
): ProjectionPoint | null {
  if (!points.length) return null;
  if (year <= points[0].year) return points[0];
  const last = points[points.length - 1];
  if (year >= last.year) return last;

  const dt = points.length > 1 ? points[1].year - points[0].year : 1;
  const i = Math.max(0, Math.floor(year / Math.max(dt, 1e-6)));
  const j = Math.min(i + 1, points.length - 1);
  const p0 = points[i];
  const p1 = points[j];
  const span = p1.year - p0.year || 1;
  const alpha = Math.min(Math.max((year - p0.year) / span, 0), 1);

  const lerp = (a: number, b: number) => a + (b - a) * alpha;

  return {
    year,
    age: lerp(p0.age, p1.age),
    principal: p0.principal,
    value: lerp(p0.value, p1.value),
    returns: lerp(p0.returns, p1.returns),
    ciLower: lerp(p0.ciLower, p1.ciLower),
    ciUpper: lerp(p0.ciUpper, p1.ciUpper),
  };
}
