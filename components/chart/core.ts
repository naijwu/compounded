import type { ProjectionPoint, ProjectionResult } from "@/lib/store";

type Margin = { top: number; right: number; bottom: number; left: number };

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

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas context");
    this.canvas = canvas;
    this.ctx = ctx;
  }

  draw(result: ProjectionResult, age: number, hoverIndex: number | null) {
    this.points = result.points;
    if (!this.points.length) return;
    this.baseAge = age;
    this.resize();
    this.computeExtents();
    this.clear();
    // this.drawAxes();
    this.drawGridAndLabels();
    this.drawCiBand();
    this.drawLine();
    this.drawBars();
    if (hoverIndex != null) this.drawHover(hoverIndex);
  }

  indexForX(x: number): number | null {
    if (!this.points.length || this.innerW <= 0) return null;
    const left = this.margin.left;
    const right = left + this.innerW;
    const clamped = Math.min(Math.max(x, left), right);
    const ratio = (clamped - left) / this.innerW;
    const year = ratio * this.maxYear;
    const index = Math.round(year);
    if (index < 0 || index >= this.points.length) return null;
    return index;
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
    return this.margin.left + (year / Math.max(this.maxYear, 1)) * this.innerW;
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

  private drawAxes() {
    const { ctx } = this;
    const left = this.margin.left;
    const top = this.margin.top;
    const bottom = top + this.innerH;
    const right = left + this.innerW;
    ctx.strokeStyle = "rgba(0,0,0,0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.stroke();
  }

  private drawGridAndLabels() {
    const { ctx } = this;
    const left = this.margin.left;
    const top = this.margin.top;
    const bottom = top + this.innerH;
    const right = left + this.innerW;
    ctx.fillStyle = "rgba(0,0,0,0.4)";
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
    ctx.beginPath();
    this.points.forEach((p, i) => {
      const x = this.x(p.year);
      const y = this.y(p.ciLower);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    for (let i = this.points.length - 1; i >= 0; i -= 1) {
      const p = this.points[i];
      const x = this.x(p.year);
      const y = this.y(p.ciUpper);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(59,130,246,0.15)";
    ctx.fill();
  }

  private drawLine() {
    const { ctx } = this;
    ctx.beginPath();
    this.points.forEach((p, i) => {
      const x = this.x(p.year);
      const y = this.y(p.value);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "rgba(37, 99, 235, 0.9)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  private drawBars() {
    const { ctx } = this;
    const barWidth = this.innerW / Math.max(this.points.length, 1) / 2;
    this.points.forEach((p) => {
      const xCenter = this.x(p.year);
      const x = xCenter - barWidth / 2;
      const yBottom = this.y(0);
      const yPrincipal = this.y(p.principal);
      const yTotal = this.y(p.value);
      ctx.fillStyle = "rgba(15,23,42,0.12)";
      ctx.fillRect(x, yPrincipal, barWidth, yBottom - yPrincipal);
      ctx.fillStyle = "rgba(37,99,235,0.5)";
      ctx.fillRect(x, yTotal, barWidth, yPrincipal - yTotal);
    });
  }

  private drawHover(index: number) {
    const { ctx } = this;
    const p = this.points[index];
    if (!p) return;
    const x = this.x(p.year);
    const top = this.margin.top;
    const bottom = top + this.innerH;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(15,23,42,0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    const y = this.y(p.value);
    ctx.fillStyle = "rgba(37,99,235,1)";
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
