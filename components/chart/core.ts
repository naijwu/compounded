import type { ProjectionPoint, ProjectionResult } from "@/lib/store";

type Margin = { top: number; right: number; bottom: number; left: number };

const CHART_COLORS = {
  axisText: "rgba(0,0,0,0.4)",
  ciFill: "rgba(34,197,94,0.12)",
  barBase: "rgba(15,23,42,0.12)",
  barActive: "rgba(34,197,94,1)",
  barInactive: "rgba(34,197,94,0.5)",
  hoverLine: "rgba(15,23,42,0.1)",
  hoverDot: "rgba(34,197,94,1)",
} as const;

export class WealthChart {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private margin: Margin = { top: 20, right: 16, bottom: 28, left: 56 };
  private width = 0;
  private height = 0;
  private innerW = 0;
  private innerH = 0;
  private maxValue = 1;
  private minValue = 0;
  private maxYear = 1;
  private points: ProjectionPoint[] = [];
  private baseAge = 0;
  private centerIndex = 0;
  private centerYear = 0;
  private centerStep = 0;
  private xOffset = 0;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas context");
    this.canvas = canvas;
    this.ctx = ctx;
  }

  draw(result: ProjectionResult, age: number, centerYear: number | null) {
    this.points = result.points;
    if (!this.points.length) return;
    this.baseAge = age;
    this.resize();
    this.computeExtents();
    const maxYear = this.maxYear;
    const cy = Math.min(Math.max(centerYear ?? 0, 0), maxYear);
    this.centerYear = cy;
    this.centerIndex = Math.min(
      Math.max(Math.round(cy), 0),
      this.points.length - 1,
    );
    this.computeOffset();
    this.centerStep = this.computeStep();
    this.fitToVisible();
    this.clear();
    this.drawGridAndLabels();
    this.drawCiBand();
    this.drawBars();
    this.drawHover(this.centerIndex);
  }

  private resize() {
    const dpr = window.devicePixelRatio || 1;
    const width = this.canvas.clientWidth * dpr;
    const height = this.canvas.clientHeight * dpr;
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    this.innerW = this.width - this.margin.left - this.margin.right;
    this.innerH = this.height - this.margin.top - this.margin.bottom;
  }

  private x(year: number) {
    return (
      this.margin.left +
      (year / Math.max(this.maxYear, 1)) * this.innerW +
      this.xOffset
    );
  }

  private y(v: number) {
    return (
      this.margin.top +
      this.innerH *
        (1 - (v - this.minValue) / Math.max(this.maxValue - this.minValue, 1))
    );
  }

  private clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  private computeExtents() {
    this.minValue = 0;
    this.maxValue = Math.max(
      ...this.points.map((p) => Math.max(p.ciUpper, p.value, p.principal)),
    );
    this.maxYear = this.points[this.points.length - 1]?.year ?? 0;
  }

  private computeOffset() {
    const centerX = this.width / 2;
    const raw =
      this.margin.left +
      (this.centerYear / Math.max(this.maxYear, 1)) * this.innerW;
    this.xOffset = centerX - raw;
  }

  private computeStep() {
    if (this.maxYear <= 0 || this.innerW <= 0) return 0;
    const targetBars = Math.max(Math.floor(this.innerW / 3), 120);
    return Math.max(this.maxYear / targetBars, 0.05);
  }

  private fitToVisible() {
    const center = this.sampleAtYear(this.centerYear);
    if (!center || center.value <= 0) return;
    const top = this.margin.top;
    const mid = this.height / 2;
    const r = (mid - top) / this.innerH;
    if (r <= 0 || r >= 1) {
      this.maxValue = Math.max(this.maxValue, center.value);
      return;
    }
    this.minValue = 0;
    const denom = 1 - r;
    this.maxValue = center.value / denom;
  }

  private sampleAtYear(year: number): ProjectionPoint | null {
    if (!this.points.length) return null;
    if (year <= this.points[0].year) return this.points[0];
    const last = this.points[this.points.length - 1];
    if (year >= last.year) return last;
    const dt =
      this.points.length > 1 ? this.points[1].year - this.points[0].year : 1;
    const i = Math.max(0, Math.floor(year / Math.max(dt, 1e-6)));
    const j = Math.min(i + 1, this.points.length - 1);
    const p0 = this.points[i];
    const p1 = this.points[j];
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

  private drawGridAndLabels() {
    const { ctx } = this;
    const left = this.margin.left;
    const top = this.margin.top;
    const bottom = top + this.innerH;
    const right = left + this.innerW;
    ctx.fillStyle = CHART_COLORS.axisText;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = "11px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
    const tickCount = 4;
    for (let i = 0; i <= tickCount; i += 1) {
      const t = i / tickCount;
      const value = this.minValue + t * (this.maxValue - this.minValue);
      const y = this.y(value);
      ctx.globalAlpha = 0.08;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillText(`${(value / 1000).toFixed(1)}k`, left - 6, y);
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const yearStep = Math.max(5, Math.floor((this.maxYear || 1) / 5) || 1);
    for (let year = 0; year <= this.maxYear; year += yearStep) {
      const x = this.x(year);
      ctx.fillText(String(this.baseAge + year), x, bottom + 8);
    }
  }

  private drawCiBand() {
    const { ctx } = this;
    if (this.points.length < 2) return;
    const totalYears = this.maxYear;
    const samples = Math.max(Math.floor(this.innerW), 240);
    const step = Math.max(totalYears / samples, 0.01);
    const bandWidth = this.innerW / Math.max(samples, 1);

    ctx.fillStyle = CHART_COLORS.ciFill;
    for (let t = 0; t <= totalYears; t += step) {
      const p = this.sampleAtYear(t);
      if (!p) continue;
      const xCenter = this.x(t);
      const x = xCenter - bandWidth / 2;
      const yLow = this.y(p.ciLower);
      const yHigh = this.y(p.ciUpper);
      ctx.fillRect(x, yHigh, bandWidth, yLow - yHigh);
    }
  }

  private drawBars() {
    const { ctx } = this;
    if (this.points.length < 2) return;
    const totalYears = this.maxYear;
    const step = this.centerStep || this.computeStep();
    const targetBars = step > 0 ? Math.round(totalYears / step) : 0;
    const barWidth =
      targetBars > 0 ? Math.max(1, this.innerW / (targetBars * 3)) : 1;
    const snappedCenter =
      step > 0
        ? Math.min(
            Math.max(Math.round(this.centerYear / step) * step, 0),
            totalYears,
          )
        : this.centerYear;

    for (let t = 0; t <= totalYears; t += step) {
      const p = this.sampleAtYear(t);
      if (!p) continue;
      const principal = p.principal;
      const value = p.value;

      const xCenter = this.x(t);
      const x = xCenter - barWidth / 2;
      const yBottom = this.y(0);
      const yPrincipal = this.y(principal);
      const yTotal = this.y(value);
      const isActive = Math.abs(t - snappedCenter) < step * 0.5;

      ctx.fillStyle = isActive ? CHART_COLORS.barActive : CHART_COLORS.barBase;
      ctx.fillRect(x, yPrincipal, barWidth, yBottom - yPrincipal);
      ctx.fillStyle = isActive
        ? CHART_COLORS.barActive
        : CHART_COLORS.barInactive;
      ctx.fillRect(x, yTotal, barWidth, yPrincipal - yTotal);
    }
  }

  private drawHover(_index: number) {
    const { ctx } = this;
    const totalYears = this.maxYear;
    const step = this.centerStep || this.computeStep();
    const snappedCenter =
      step > 0
        ? Math.min(
            Math.max(Math.round(this.centerYear / step) * step, 0),
            totalYears,
          )
        : this.centerYear;
    const p = this.sampleAtYear(snappedCenter);
    if (!p) return;
    const x = this.x(snappedCenter);
    const top = this.margin.top;
    const bottom = top + this.innerH;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = CHART_COLORS.hoverLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = CHART_COLORS.hoverDot;
    ctx.beginPath();
    const y = this.y(p.value);
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
