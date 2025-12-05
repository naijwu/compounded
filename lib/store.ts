import { create } from "zustand";

export type RiskProfile = {
  meanReturn: number;
  volatility: number;
  distribution?: "lognormal";
};

export type VehicleId = "sp500";

export type ProjectionPoint = {
  year: number;
  age: number;
  principal: number;
  value: number;
  returns: number;
  ciLower: number;
  ciUpper: number;
};

export type ProjectionResult = {
  points: ProjectionPoint[];
};

const VEHICLES: Record<VehicleId, RiskProfile> = {
  sp500: {
    meanReturn: 0.07,
    volatility: 0.15,
    distribution: "lognormal",
  },
};

const RETIREMENT_AGE = 65;
const Z_95 = 1.96;

export function projectValue(
  principal: number,
  age: number,
  profile: RiskProfile,
): ProjectionResult {
  const startPrincipal = Math.max(0, principal);
  const startAge = Math.max(0, age);
  const horizon = Math.max(1, RETIREMENT_AGE - startAge);
  const { meanReturn, volatility } = profile;
  const points: ProjectionPoint[] = [];

  for (let t = 0; t <= horizon; t += 1) {
    const ageAt = startAge + t;
    const time = Math.max(t, 1e-6);
    const expectedLog = Math.log(startPrincipal || 1) + meanReturn * time;
    const spread = volatility * Math.sqrt(time);
    const value = startPrincipal ? Math.exp(expectedLog) : 0;
    const ciLower = startPrincipal ? Math.exp(expectedLog - Z_95 * spread) : 0;
    const ciUpper = startPrincipal ? Math.exp(expectedLog + Z_95 * spread) : 0;
    const principalPortion = startPrincipal;
    const returns = Math.max(0, value - principalPortion);

    points.push({
      year: t,
      age: ageAt,
      principal: principalPortion,
      value,
      returns,
      ciLower,
      ciUpper,
    });
  }

  return { points };
}

type StoreState = {
  age: number;
  principal: number;
  vehicle: VehicleId;
  riskProfile: RiskProfile;
  projection: ProjectionResult;
  setAge: (age: number) => void;
  setPrincipal: (principal: number) => void;
  setVehicle: (vehicle: VehicleId) => void;
  recompute: () => void;
};

const defaultAge = 30;
const defaultPrincipal = 10000;
const defaultVehicle: VehicleId = "sp500";

export const useStore = create<StoreState>((set, get) => {
  const riskProfile = VEHICLES[defaultVehicle];
  const projection = projectValue(defaultPrincipal, defaultAge, riskProfile);

  return {
    age: defaultAge,
    principal: defaultPrincipal,
    vehicle: defaultVehicle,
    riskProfile,
    projection,
    setAge(age) {
      const { principal: p, riskProfile: r } = get();
      set({ age, projection: projectValue(p, age, r) });
    },
    setPrincipal(principal) {
      const { age: a, riskProfile: r } = get();
      set({ principal, projection: projectValue(principal, a, r) });
    },
    setVehicle(vehicle) {
      const profile = VEHICLES[vehicle];
      const { age: a, principal: p } = get();
      set({
        vehicle,
        riskProfile: profile,
        projection: projectValue(p, a, profile),
      });
    },
    recompute() {
      const { age: a, principal: p, riskProfile: r } = get();
      set({ projection: projectValue(p, a, r) });
    },
  };
});
