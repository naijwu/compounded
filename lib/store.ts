import { create } from "zustand";
import type {
  ContributionFrequency,
  ProjectionResult,
  RiskProfile,
  VehicleId,
} from "./types";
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
  contribution: number;
  contributionFrequency: ContributionFrequency;
  vehicle: VehicleId;
  riskProfile: RiskProfile;
  projection: ProjectionResult;
  setAge: (age: number) => void;
  setPrincipal: (principal: number) => void;
  setContribution: (amount: number) => void;
  setContributionFrequency: (f: ContributionFrequency) => void;
  setVehicle: (vehicle: VehicleId) => void;
  recompute: () => void;
};

const defaultAge = 23;
const defaultPrincipal = 10000;
const defaultContribution = 0;
const defaultContributionFrequency: ContributionFrequency = "monthly";
const defaultVehicle: VehicleId = DEFAULT_VEHICLE;

export const useStore = create<StoreState>((set, get) => {
  const riskProfile = VEHICLES[defaultVehicle];
  const projection = defaultProjectionEngine.project({
    principal: defaultPrincipal,
    age: defaultAge,
    vehicleId: defaultVehicle,
    profile: riskProfile,
    contributionAmount: defaultContribution,
    contributionFrequency: defaultContributionFrequency,
  });

  return {
    age: defaultAge,
    principal: defaultPrincipal,
    contribution: defaultContribution,
    contributionFrequency: defaultContributionFrequency,
    vehicle: defaultVehicle,
    riskProfile,
    projection,
    setAge(age) {
      const {
        principal: p,
        contribution: c,
        contributionFrequency: cf,
        riskProfile: r,
        vehicle: v,
      } = get();
      set({
        age,
        projection: defaultProjectionEngine.project({
          principal: p,
          age,
          vehicleId: v,
          profile: r,
          contributionAmount: c,
          contributionFrequency: cf,
        }),
      });
    },
    setPrincipal(principal) {
      const {
        age: a,
        contribution: c,
        contributionFrequency: cf,
        riskProfile: r,
        vehicle: v,
      } = get();
      set({
        principal,
        projection: defaultProjectionEngine.project({
          principal,
          age: a,
          vehicleId: v,
          profile: r,
          contributionAmount: c,
          contributionFrequency: cf,
        }),
      });
    },
    setContribution(contribution) {
      const {
        age: a,
        principal: p,
        contributionFrequency: cf,
        riskProfile: r,
        vehicle: v,
      } = get();
      set({
        contribution,
        projection: defaultProjectionEngine.project({
          principal: p,
          age: a,
          vehicleId: v,
          profile: r,
          contributionAmount: contribution,
          contributionFrequency: cf,
        }),
      });
    },
    setContributionFrequency(contributionFrequency) {
      const {
        age: a,
        principal: p,
        contribution: c,
        riskProfile: r,
        vehicle: v,
      } = get();
      set({
        contributionFrequency,
        projection: defaultProjectionEngine.project({
          principal: p,
          age: a,
          vehicleId: v,
          profile: r,
          contributionAmount: c,
          contributionFrequency,
        }),
      });
    },
    setVehicle(vehicle) {
      const profile = VEHICLES[vehicle];
      const {
        age: a,
        principal: p,
        contribution: c,
        contributionFrequency: cf,
      } = get();
      set({
        vehicle,
        riskProfile: profile,
        projection: defaultProjectionEngine.project({
          principal: p,
          age: a,
          vehicleId: vehicle,
          profile,
          contributionAmount: c,
          contributionFrequency: cf,
        }),
      });
    },
    recompute() {
      const {
        age: a,
        principal: p,
        contribution: c,
        contributionFrequency: cf,
        riskProfile: r,
        vehicle: v,
      } = get();
      set({
        projection: defaultProjectionEngine.project({
          principal: p,
          age: a,
          vehicleId: v,
          profile: r,
          contributionAmount: c,
          contributionFrequency: cf,
        }),
      });
    },
  };
});
