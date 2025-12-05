import type { RiskProfile, VehicleId } from "./types";

export const VEHICLES: Record<VehicleId, RiskProfile> = {
  sp500: {
    meanReturn: 0.07,
    volatility: 0.15,
    distribution: "lognormal",
  },
};

export const DEFAULT_VEHICLE: VehicleId = "sp500";
