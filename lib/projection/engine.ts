import type { ProjectionInput, ProjectionResult } from "../types";

const RETIREMENT_AGE = 65;
const Z_95 = 1.96;

export interface ProjectionEngine {
  project(input: ProjectionInput): ProjectionResult;
}

export class LognormalProjectionEngine implements ProjectionEngine {
  project(input: ProjectionInput): ProjectionResult {
    const startPrincipal = Math.max(0, input.principal);
    const startAge = Math.max(0, input.age);
    const horizon = Math.max(1, RETIREMENT_AGE - startAge);
    const { meanReturn, volatility } = input.profile;
    const points: ProjectionResult["points"] = [];

    for (let t = 0; t <= horizon; t += 1) {
      const ageAt = startAge + t;
      const time = Math.max(t, 1e-6);
      const expectedLog = Math.log(startPrincipal || 1) + meanReturn * time;
      const spread = volatility * Math.sqrt(time);
      const value = startPrincipal ? Math.exp(expectedLog) : 0;
      const ciLower = startPrincipal
        ? Math.exp(expectedLog - Z_95 * spread)
        : 0;
      const ciUpper = startPrincipal
        ? Math.exp(expectedLog + Z_95 * spread)
        : 0;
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
}

export const defaultProjectionEngine: ProjectionEngine =
  new LognormalProjectionEngine();
