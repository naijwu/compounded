"use client";

import { useStore } from "@/lib/store";

export function Story() {
  const { age, principal, vehicle, setAge, setPrincipal, setVehicle } =
    useStore();

  return (
    <div className="opacity-80 leading-6 text-sm flex flex-wrap items-center gap-2">
      <span className="select-none">I'm</span>
      <input
        type="number"
        min={0}
        max={100}
        value={age}
        onChange={(e) => setAge(Number.parseInt(e.target.value || "0", 10))}
        className="w-16 px-2 py-1 rounded border border-black/10 bg-transparent text-center"
      />
      <span className="select-none">years old, and I'm going to put</span>
      <input
        type="number"
        min={0}
        step={100}
        value={principal}
        onChange={(e) => setPrincipal(Number.parseFloat(e.target.value || "0"))}
        className="w-28 px-2 py-1 rounded border border-black/10 bg-transparent text-center"
      />
      <span className="select-none">dollars into</span>
      <select
        value={vehicle}
        onChange={(e) => setVehicle(e.target.value as typeof vehicle)}
        className="px-2 py-1 rounded border border-black/10 bg-transparent"
      >
        <option value="sp500">S&amp;P 500 (equities)</option>
      </select>
    </div>
  );
}
