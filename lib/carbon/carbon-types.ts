import type { ClusterType, PrivacyPolicy } from "../medroutex/types";
import type { RouteApprovalStatus, ScanClassId } from "../urgency-routing-proof/types";

export interface CarbonNodeProfile {
  nodeId: string;
  nodeLabel: string;
  zone: ClusterType;
  averagePowerWatts: number;
  pue: number;
  carbonIntensityGco2PerKwh: number;
  runtimeMultiplier: number;
  transferEnergyKwh: number;
  carbonDataSource: "simulated-regional-intensity";
}

export interface CarbonEstimate {
  nodeId: string;
  nodeLabel: string;
  zone: ClusterType;
  estimatedRuntimeSeconds: number;
  averagePowerWatts: number;
  pue: number;
  computeEnergyKwh: number;
  transferEnergyKwh: number;
  totalEnergyKwh: number;
  carbonIntensityGco2PerKwh: number;
  operationalEmissionGco2e: number;
}

export interface ScanCarbonSavingsProof {
  scanId: string;
  scanName: string;
  scanClassId: ScanClassId;
  privacyPolicy: PrivacyPolicy;
  localBaseline: CarbonEstimate;
  selectedRoute: CarbonEstimate;
  avoidedEmissionGco2e: number;
  carbonSavingsPercent: number;
  lowerCarbonThanBaseline: boolean;
  selectedRouteWasCarbonPreferredAmongSafeCandidates: boolean;
  hardConstraints: {
    urgencyGuardPassed: boolean;
    privacyZoneGuardPassed: boolean;
    gpuSafetyGuardPassed: boolean;
    deadlineGuardPassed: boolean;
    humanApprovalStatus: RouteApprovalStatus;
  };
  calculationAssumptions: string[];
}

export interface CarbonSavingsSummary {
  scansEvaluated: number;
  localBaselineEmissionGco2e: number;
  selectedSafeRoutesEmissionGco2e: number;
  avoidedEmissionGco2e: number;
  estimatedCarbonSavingsPercent: number;
  scansWithPositiveSavings: number;
  scansWithNeutralSavings: number;
  scansWithHigherEstimatedEmission: number;
  allSelectedRoutesRespectedHardConstraints: boolean;
  proofPassed: boolean;
}

export interface CarbonSavingsProofReport {
  moduleName: "Carbon-Aware Routing & Savings Proof";
  runId: string;
  generatedAt: string;
  stateVersion: number;
  scenarioId: string;
  reportStatus: "PASS" | "FAIL";
  nodeProfiles: CarbonNodeProfile[];
  scans: ScanCarbonSavingsProof[];
  summary: CarbonSavingsSummary;
  safetyStatement: string;
  auditStatement: string;
  boundaries: {
    estimateLabel: "Estimated Operational Carbon Savings";
    simulationOnly: true;
    operationalElectricityOnly: true;
    embodiedHardwareEmissionsIncluded: false;
    wholeHospitalEmissionsIncluded: false;
    realSmartMeterDataUsed: false;
    realPatientDataUsed: false;
    physicalRoutingExecuted: false;
    carbonIsSoftOptimizationOnly: true;
  };
}
