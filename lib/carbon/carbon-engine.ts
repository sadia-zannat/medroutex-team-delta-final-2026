import type { MeshState, Workload } from "../medroutex/types";
import type { OperationalTwinState } from "../twin-core/types";
import { buildUrgencyRoutingProofReport } from "../urgency-routing-proof/engine";
import type { ScanUrgencyProof } from "../urgency-routing-proof/types";
import {
  BASE_RUNTIME_SECONDS_BY_SCAN_CLASS,
  CARBON_NODE_PROFILES,
  LOCAL_BASELINE_NODE_IDS,
} from "./carbon-constants";
import type {
  CarbonEstimate,
  CarbonNodeProfile,
  CarbonSavingsProofReport,
  ScanCarbonSavingsProof,
} from "./carbon-types";

function round(value: number, decimalPlaces = 2): number {
  const multiplier = 10 ** decimalPlaces;
  return Math.round(value * multiplier) / multiplier;
}

const PROFILE_BY_ID = new Map<string, CarbonNodeProfile>(
  CARBON_NODE_PROFILES.map((profile) => [profile.nodeId, profile])
);

function checksum(value: string): number {
  return [...value].reduce(
    (total, character) => total + character.charCodeAt(0),
    0
  );
}

function profileForNode(nodeId: string | null): CarbonNodeProfile {
  const profile = nodeId ? PROFILE_BY_ID.get(nodeId) : undefined;
  return profile ?? PROFILE_BY_ID.get("gpu-local-0")!;
}

function baselineProfileForWorkload(workload: Workload): CarbonNodeProfile {
  if (workload.assignedGpuId?.startsWith("gpu-local-")) {
    return profileForNode(workload.assignedGpuId);
  }
  const index = checksum(workload.id) % LOCAL_BASELINE_NODE_IDS.length;
  return profileForNode(LOCAL_BASELINE_NODE_IDS[index]);
}

function estimateForProfile(
  profile: CarbonNodeProfile,
  scan: ScanUrgencyProof
): CarbonEstimate {
  const baseRuntime = BASE_RUNTIME_SECONDS_BY_SCAN_CLASS[scan.scanClassId];
  const runtime = Math.round(baseRuntime * profile.runtimeMultiplier);
  const computeEnergyKwh =
    (profile.averagePowerWatts / 1000) * (runtime / 3600) * profile.pue;
  const totalEnergyKwh = computeEnergyKwh + profile.transferEnergyKwh;
  const operationalEmissionGco2e =
    totalEnergyKwh * profile.carbonIntensityGco2PerKwh;

  return {
    nodeId: profile.nodeId,
    nodeLabel: profile.nodeLabel,
    zone: profile.zone,
    estimatedRuntimeSeconds: runtime,
    averagePowerWatts: profile.averagePowerWatts,
    pue: profile.pue,
    computeEnergyKwh: round(computeEnergyKwh, 4),
    transferEnergyKwh: round(profile.transferEnergyKwh, 4),
    totalEnergyKwh: round(totalEnergyKwh, 4),
    carbonIntensityGco2PerKwh: profile.carbonIntensityGco2PerKwh,
    operationalEmissionGco2e: round(operationalEmissionGco2e, 1),
  };
}

function hardSafetyPassed(scan: ScanUrgencyProof): boolean {
  return scan.deadlineMet && scan.zoneCompliant;
}

function safeCandidateProfilesForScan(
  state: OperationalTwinState,
  scan: ScanUrgencyProof
): CarbonNodeProfile[] {
  const evaluation = state.latestGuardRulerEvaluation;
  if (evaluation?.workloadId !== scan.scanId) {
    return [profileForNode(scan.finalNodeId)];
  }
  const passedNodeIds = evaluation.guardEvaluations
    .filter((entry) => entry.status === "eligible")
    .map((entry) => entry.candidatePlan.targetGpuId)
    .filter((nodeId): nodeId is string => nodeId !== null);
  const profiles = passedNodeIds
    .map((nodeId) => PROFILE_BY_ID.get(nodeId))
    .filter((profile): profile is CarbonNodeProfile => Boolean(profile));
  return profiles.length > 0 ? profiles : [profileForNode(scan.finalNodeId)];
}

function buildScanProof(
  state: OperationalTwinState,
  workload: Workload,
  scan: ScanUrgencyProof
): ScanCarbonSavingsProof {
  const baselineProfile = baselineProfileForWorkload(workload);
  const selectedProfile = profileForNode(scan.finalNodeId);
  const localBaseline = estimateForProfile(baselineProfile, scan);
  const selectedRoute = estimateForProfile(selectedProfile, scan);
  const avoidedEmissionGco2e = round(
    localBaseline.operationalEmissionGco2e -
      selectedRoute.operationalEmissionGco2e,
    1
  );
  const carbonSavingsPercent =
    localBaseline.operationalEmissionGco2e > 0
      ? round(
          (avoidedEmissionGco2e /
            localBaseline.operationalEmissionGco2e) *
            100,
          1
        )
      : 0;

  const safeCandidates = safeCandidateProfilesForScan(state, scan);
  const safeCandidateEstimates = safeCandidates.map((profile) =>
    estimateForProfile(profile, scan)
  );
  const minimumSafeEmission = Math.min(
    ...safeCandidateEstimates.map((estimate) => estimate.operationalEmissionGco2e)
  );

  return {
    scanId: scan.scanId,
    scanName: scan.scanName,
    scanClassId: scan.scanClassId,
    privacyPolicy: scan.privacyPolicy,
    localBaseline,
    selectedRoute,
    avoidedEmissionGco2e,
    carbonSavingsPercent,
    lowerCarbonThanBaseline: avoidedEmissionGco2e > 0,
    selectedRouteWasCarbonPreferredAmongSafeCandidates:
      selectedRoute.operationalEmissionGco2e <= minimumSafeEmission + 0.1,
    hardConstraints: {
      urgencyGuardPassed: scan.deadlineMet,
      privacyZoneGuardPassed: scan.zoneCompliant,
      gpuSafetyGuardPassed: scan.finalNodeId !== null,
      deadlineGuardPassed: scan.deadlineMet,
      humanApprovalStatus: scan.routeApprovalStatus,
    },
    calculationAssumptions: [
      "Simulated average GPU power, runtime multiplier, PUE, regional grid intensity, and transfer energy.",
      "Operational electricity emissions only; hardware manufacturing and whole-hospital emissions are excluded.",
      "Carbon is evaluated only after urgency, privacy, GPU safety, deadline, and approval constraints.",
    ],
  };
}

export function calculateOperationalCarbonEmission(input: {
  averagePowerWatts: number;
  runtimeSeconds: number;
  pue: number;
  transferEnergyKwh: number;
  carbonIntensityGco2PerKwh: number;
}): number {
  const computeEnergyKwh =
    (input.averagePowerWatts / 1000) *
    (input.runtimeSeconds / 3600) *
    input.pue;
  return round(
    (computeEnergyKwh + input.transferEnergyKwh) *
      input.carbonIntensityGco2PerKwh,
    1
  );
}

export function buildCarbonSavingsProofReport(
  state: OperationalTwinState,
  meshState: MeshState,
  scenarioId: string
): CarbonSavingsProofReport {
  const urgencyReport = buildUrgencyRoutingProofReport(
    state,
    meshState,
    scenarioId
  );
  const workloadById = new Map(
    meshState.workloads.map((workload) => [workload.id, workload])
  );
  const scans = urgencyReport.scans.map((scan) => {
    const workload = workloadById.get(scan.scanId);
    if (!workload) {
      throw new Error(`Missing workload for carbon proof: ${scan.scanId}`);
    }
    return buildScanProof(state, workload, scan);
  });

  const localBaselineEmissionGco2e = round(
    scans.reduce(
      (total, scan) => total + scan.localBaseline.operationalEmissionGco2e,
      0
    ),
    1
  );
  const selectedSafeRoutesEmissionGco2e = round(
    scans.reduce(
      (total, scan) => total + scan.selectedRoute.operationalEmissionGco2e,
      0
    ),
    1
  );
  const avoidedEmissionGco2e = round(
    localBaselineEmissionGco2e - selectedSafeRoutesEmissionGco2e,
    1
  );
  const estimatedCarbonSavingsPercent =
    localBaselineEmissionGco2e > 0
      ? round((avoidedEmissionGco2e / localBaselineEmissionGco2e) * 100, 1)
      : 0;
  const allSelectedRoutesRespectedHardConstraints = scans.every((scan) =>
    hardSafetyPassed(
      urgencyReport.scans.find((entry) => entry.scanId === scan.scanId)!
    )
  );
  const proofPassed =
    allSelectedRoutesRespectedHardConstraints && avoidedEmissionGco2e >= 0;

  const summary = {
    scansEvaluated: scans.length,
    localBaselineEmissionGco2e,
    selectedSafeRoutesEmissionGco2e,
    avoidedEmissionGco2e,
    estimatedCarbonSavingsPercent,
    scansWithPositiveSavings: scans.filter(
      (scan) => scan.avoidedEmissionGco2e > 0
    ).length,
    scansWithNeutralSavings: scans.filter(
      (scan) => scan.avoidedEmissionGco2e === 0
    ).length,
    scansWithHigherEstimatedEmission: scans.filter(
      (scan) => scan.avoidedEmissionGco2e < 0
    ).length,
    allSelectedRoutesRespectedHardConstraints,
    proofPassed,
  };

  return {
    moduleName: "Carbon-Aware Routing & Savings Proof",
    runId: `carbon-${scenarioId.replace(/[^a-zA-Z0-9-]/g, "-")}-v${state.version}`,
    generatedAt: state.generatedAt,
    stateVersion: state.version,
    scenarioId,
    reportStatus: proofPassed ? "PASS" : "FAIL",
    nodeProfiles: [...CARBON_NODE_PROFILES],
    scans,
    summary,
    safetyStatement:
      "Carbon optimization is a soft factor applied only after Urgency Guard, Privacy Zone Guard, GPU Safety Guard, Deadline Guard, and Human Approval requirements.",
    auditStatement:
      `${scans.length} simulated scans were evaluated. Estimated local-baseline operational emissions were ${localBaselineEmissionGco2e} gCO₂e and selected safe-route emissions were ${selectedSafeRoutesEmissionGco2e} gCO₂e, avoiding ${avoidedEmissionGco2e} gCO₂e (${estimatedCarbonSavingsPercent}%).`,
    boundaries: {
      estimateLabel: "Estimated Operational Carbon Savings",
      simulationOnly: true,
      operationalElectricityOnly: true,
      embodiedHardwareEmissionsIncluded: false,
      wholeHospitalEmissionsIncluded: false,
      realSmartMeterDataUsed: false,
      realPatientDataUsed: false,
      physicalRoutingExecuted: false,
      carbonIsSoftOptimizationOnly: true,
    },
  };
}
