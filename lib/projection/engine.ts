import type { ProjectionInput, ProjectionResult } from "../types";

const RETIREMENT_AGE = 65;
const Z_95 = 1.96;
const STEPS_PER_YEAR = 12;

export interface ProjectionEngine {
  project(input: ProjectionInput): ProjectionResult;
}

export class LognormalProjectionEngine implements ProjectionEngine {
  project(input: ProjectionInput): ProjectionResult {
    const startPrincipal = Math.max(0, input.principal);
    const startAge = Math.max(0, input.age);
    const horizon = Math.max(1, RETIREMENT_AGE - startAge);
    const { meanReturn, volatility } = input.profile;
    const amount = Math.max(0, input.contributionAmount || 0);
    const freq = input.contributionFrequency;
    const perYear =
      freq === "daily"
        ? 365
        : freq === "weekly"
          ? 52
          : freq === "monthly"
            ? 12
            : 1;
    const contribPerYear = amount * perYear;
    const dt = 1 / STEPS_PER_YEAR;
    const steps = Math.max(1, Math.round(horizon * STEPS_PER_YEAR));
    const points: ProjectionResult["points"] = [];

    for (let s = 0; s <= steps; s += 1) {
      const tYears = s * dt;
      const ageAt = startAge + tYears;
      const time = Math.max(tYears, 1e-6);
      const expectedLog = Math.log(startPrincipal || 1) + meanReturn * time;
      const spread = volatility * Math.sqrt(time);
      const baseValue = startPrincipal ? Math.exp(expectedLog) : 0;
      const baseLower = startPrincipal
        ? Math.exp(expectedLog - Z_95 * spread)
        : 0;
      const baseUpper = startPrincipal
        ? Math.exp(expectedLog + Z_95 * spread)
        : 0;
      const contrib = contribPerYear * time;
      const value = baseValue + contrib;
      const ciLower = baseLower + contrib;
      const ciUpper = baseUpper + contrib;
      const principalPortion = startPrincipal + contrib;
      const returns = Math.max(0, value - principalPortion);

      points.push({
        year: tYears,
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
}

export const defaultProjectionEngine: ProjectionEngine =
  new LognormalProjectionEngine();
