"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { formatWealth } from "@/lib/format";

const FREQUENCIES = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
] as const;

export function Story() {
  const {
    age,
    principal,
    contribution,
    contributionFrequency,
    vehicle,
    setAge,
    setPrincipal,
    setContribution,
    setContributionFrequency,
    setVehicle,
  } = useStore();
  const [showContribution, setShowContribution] = useState(false);

  const contributionLabel =
    contribution > 0
      ? `$${formatWealth(contribution)} / ${
          FREQUENCIES.find((f) => f.id === contributionFrequency)?.label ?? ""
        }`
      : "No contributions";

  return (
    <div className="relative flex gap-2 text-sm border border-foreground/5 rounded-[30px] p-1 justify-stretch bg-white">
      <div className="flex flex-col justify-center items-center rounded-[25px] py-1 px-4 hover:bg-foreground/5 transition-all">
        <div className="text-xs text-neutral-500">Age</div>
        <input
          type="number"
          className="text-center -mr-3.5"
          min={0}
          max={100}
          value={age}
          onChange={(e) => setAge(Number.parseInt(e.target.value || "0", 10))}
        />
      </div>
      <div className="flex flex-col justify-center items-center rounded-[25px] py-1 px-3 hover:bg-foreground/5 transition-all">
        <div className="text-xs text-neutral-500">Principal</div>
        <input
          type="number"
          className="text-center -mr-3.5"
          min={0}
          step={100}
          value={principal}
          onChange={(e) =>
            setPrincipal(Number.parseFloat(e.target.value || "0"))
          }
        />
      </div>
      <div className="relative flex flex-col justify-center items-center rounded-[25px] py-1 px-3 hover:bg-foreground/5 transition-all">
        <button
          type="button"
          className="flex flex-col items-center text-left"
          onClick={() => setShowContribution((v) => !v)}
        >
          <div className="text-xs text-neutral-500">Contribution</div>
          <div className="text-xs text-neutral-800 truncate">
            {contributionLabel}
          </div>
        </button>
        {showContribution ? (
          <div className="absolute z-20 top-full mt-2 right-0 w-64 rounded-2xl border border-black/10 bg-white/95 shadow-lg p-3 flex flex-col gap-2">
            <div className="text-xs text-neutral-500">Amount</div>
            <input
              type="number"
              min={0}
              step={50}
              value={contribution}
              onChange={(e) =>
                setContribution(Number.parseFloat(e.target.value || "0"))
              }
              className="w-full border border-black/10 rounded-md px-2 py-1 text-sm"
            />
            <div className="text-xs text-neutral-500 mt-1">Frequency</div>
            <div className="grid grid-cols-2 gap-2">
              {FREQUENCIES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() =>
                    setContributionFrequency(
                      f.id as typeof contributionFrequency,
                    )
                  }
                  className={`px-2 py-1 rounded-full text-xs border ${
                    contributionFrequency === f.id
                      ? "bg-neutral-900 text-white border-neutral-900"
                      : "border-black/10 text-neutral-700 bg-white"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <div className="flex flex-col justify-center items-center rounded-[25px] py-1 px-3 hover:bg-foreground/5 transition-all">
        <div className="text-xs text-neutral-500">Investment</div>
        <select
          value={vehicle}
          onChange={(e) => setVehicle(e.target.value as typeof vehicle)}
          className="px-2 py-1 rounded border border-black/10 bg-transparent"
        >
          <option value="sp500">S&amp;P 500 (equities)</option>
        </select>
      </div>
    </div>
  );
}
