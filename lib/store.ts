import { create } from "zustand";
import type { ProjectionResult, RiskProfile, VehicleId } from "./types";
import { DEFAULT_VEHICLE, VEHICLES } from "./vehicles";
import { defaultProjectionEngine } from "./projection/engine";

export type {
  RiskProfile,
  VehicleId,
  ProjectionPoint,
  ProjectionResult,
  ProjectionInput,
} from "./types";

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
const defaultVehicle: VehicleId = DEFAULT_VEHICLE;

export const useStore = create<StoreState>((set, get) => {
  const riskProfile = VEHICLES[defaultVehicle];
  const projection = defaultProjectionEngine.project({
    principal: defaultPrincipal,
    age: defaultAge,
    vehicleId: defaultVehicle,
    profile: riskProfile,
  });

  return {
    age: defaultAge,
    principal: defaultPrincipal,
    vehicle: defaultVehicle,
    riskProfile,
    projection,
    setAge(age) {
      const { principal: p, riskProfile: r, vehicle: v } = get();
      set({
        age,
        projection: defaultProjectionEngine.project({
          principal: p,
          age,
          vehicleId: v,
          profile: r,
        }),
      });
    },
    setPrincipal(principal) {
      const { age: a, riskProfile: r, vehicle: v } = get();
      set({
        principal,
        projection: defaultProjectionEngine.project({
          principal,
          age: a,
          vehicleId: v,
          profile: r,
        }),
      });
    },
    setVehicle(vehicle) {
      const profile = VEHICLES[vehicle];
      const { age: a, principal: p } = get();
      set({
        vehicle,
        riskProfile: profile,
        projection: defaultProjectionEngine.project({
          principal: p,
          age: a,
          vehicleId: vehicle,
          profile,
        }),
      });
    },
    recompute() {
      const { age: a, principal: p, riskProfile: r, vehicle: v } = get();
      set({
        projection: defaultProjectionEngine.project({
          principal: p,
          age: a,
          vehicleId: v,
          profile: r,
        }),
      });
    },
  };
});
