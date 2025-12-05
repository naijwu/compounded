"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectionPoint } from "@/lib/store";
import { useStore } from "@/lib/store";
import { WealthChart } from "./core";

export function Chart() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<WealthChart | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const { projection, age } = useStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!chartRef.current) {
      chartRef.current = new WealthChart(canvas);
    }
    chartRef.current.draw(projection, age, hoverIndex);
  }, [projection, age, hoverIndex]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const canvas = canvasRef.current;
    const chart = chartRef.current;
    if (!canvas || !chart) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const index = chart.indexForX(x);
    setHoverIndex(index);
  };

  const onLeave = () => setHoverIndex(null);

  const hoverPoint =
    hoverIndex != null ? (projection.points[hoverIndex] ?? null) : null;

  return (
    <div className="flex flex-col gap-3">
      <Summary />
      <div
        className="h-64 w-full relative"
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <canvas ref={canvasRef} className="h-full w-full" />
        <HoverPanel point={hoverPoint} />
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
      <div>final value ≈ ${last.value.toFixed(0)}</div>
      <span>{multiple ? `(${multiple.toFixed(1)}× principal)` : null}</span>
    </div>
  );
}

function HoverPanel({ point }: { point: ProjectionPoint | null }) {
  if (!point) {
    return;
  }

  const rangeLo = point.ciLower.toFixed(0);
  const rangeHi = point.ciUpper.toFixed(0);

  return (
    <div className="flex justify-center text-sm">
      <div className="font-medium text-black/70">
        {point.age} y/o &middot; ${point.value.toFixed(0)} (${rangeLo} &mdash; $
        {rangeHi})
      </div>
    </div>
  );
}
