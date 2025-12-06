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
  const { projection, age } = useStore();
  const lastPoint = projection.points[projection.points.length - 1];
  const maxYear = lastPoint?.year ?? 0;
  const centerYear = useInertialIndex((maxYear || 0) + 1);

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

  return (
    <div className="h-full w-full relative">
      <canvas ref={canvasRef} className="h-full w-full" />
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between py-6">
        <Summary />
        <CenterPanel point={activePoint} />
      </div>
    </div>
  );
}

function Summary() {
  const { projection, principal } = useStore();
  const last = projection.points[projection.points.length - 1];
  if (!last) return null;
  const multiple = principal ? last.value / principal : 0;

  return (
    <div className="w-full text-xs text-black/60 flex gap-3 justify-center">
      <div>final value ≈ ${formatWealth(last.value)}</div>
      <span>{multiple ? `(${multiple.toFixed(1)}× principal)` : null}</span>
    </div>
  );
}

function CenterPanel({ point }: { point: ProjectionPoint | null }) {
  if (!point) return null;
  const rangeLo = point.ciLower;
  const rangeHi = point.ciUpper;

  return (
    <div className="w-full flex justify-center text-sm">
      <div className="rounded-full bg-white/80 px-4 py-1 shadow-sm text-black/80">
        {formatAgeYears(point.age)} · ${formatWealth(point.value)} ($
        {formatWealth(rangeLo)} &mdash; ${formatWealth(rangeHi)})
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
