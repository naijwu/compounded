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

export type ProjectionInput = {
  principal: number;
  age: number;
  vehicleId: VehicleId;
  profile: RiskProfile;
};
