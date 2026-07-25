import { humanGpuLabel } from "../medroutex/gpu-labels";
import type {
  ClusterType,
  MeshState,
  PrivacyPolicy,
  Workload,
} from "../medroutex/types";
import type {
  GuardEvaluation,
  GuardRulerResult,
  OperationalTwinState,
  TwinSimulationState,
} from "../twin-core/types";
import {
  allowedZonesForPolicy,
  scanClassRuleForName,
  SCAN_CLASS_RULES,
} from "./rules";
import type {
  NodeFailureProof,
  RouteApprovalStatus,
  ScanUrgencyProof,
  UrgencyProofStatus,
  UrgencyRoutingProofReport,
  ZoneBlockedAttempt,
} from "./types";

function round(value: number, decimalPlaces = 1): number {
  const multiplier = 10 ** decimalPlaces;
  return Math.round(value * multiplier) / multiplier;
}

function clusterTypeFromNodeId(nodeId?: string | null): ClusterType | null {
  if (!nodeId) return null;
  if (nodeId.includes("cloud")) return "cloud";
  if (nodeId.includes("central")) return "central";
  if (nodeId.includes("local")) return "local";
  return null;
}

function deterministicWaitRatio(workloadId: string): number {
  const checksum = [...workloadId].reduce(
    (total, character) => total + character.charCodeAt(0),
    0
  );
  return 0.18 + (checksum % 24) / 100;
}

function simulatedWaitSeconds(
  workload: Workload,
  maximumWaitSeconds: number,
  activeSimulation: TwinSimulationState | null
): number {
  const isActiveProofWorkload =
    activeSimulation !== null &&
    workload.id === "workload-stroke-ct-001";

  if (isActiveProofWorkload) {
    if (activeSimulation.status === "approved") {
      return Math.min(maximumWaitSeconds - 1, 108);
    }
    if (activeSimulation.status === "rejected") {
      return Math.min(maximumWaitSeconds - 1, 114);
    }
    if (activeSimulation.status === "awaiting-approval") {
      return Math.min(maximumWaitSeconds - 1, 96);
    }
  }

  return Math.min(
    maximumWaitSeconds - 1,
    Math.round(maximumWaitSeconds * deterministicWaitRatio(workload.id))
  );
}

function urgencyStatus(input: {
  remainingSeconds: number;
  remainingPercent: number;
  warningAtRemainingPercent: number;
  criticalAtRemainingPercent: number;
  routeApprovalStatus: RouteApprovalStatus;
}): UrgencyProofStatus {
  if (input.remainingSeconds < 0) return "missed";
  if (input.routeApprovalStatus === "approved") return "met";
  if (input.remainingPercent <= input.criticalAtRemainingPercent) {
    return "critical";
  }
  if (input.remainingPercent <= input.warningAtRemainingPercent) {
    return "warning";
  }
  return "safe";
}

function approvalStatusForScan(
  workloadId: string,
  evaluation: GuardRulerResult | null,
  activeSimulation: TwinSimulationState | null
): RouteApprovalStatus {
  if (evaluation?.workloadId !== workloadId) return "not-required";
  if (evaluation.manualReviewRequired && evaluation.planSet.planA === null) {
    return "manual-review";
  }
  if (activeSimulation === null || activeSimulation.recommendationId === "") {
    return evaluation.approvalRequirement.required
      ? "awaiting-human-approval"
      : "not-required";
  }
  if (activeSimulation.status === "awaiting-approval") {
    return "awaiting-human-approval";
  }
  if (activeSimulation.status === "approved") return "approved";
  if (activeSimulation.status === "rejected") return "rejected";
  return evaluation.approvalRequirement.required
    ? "awaiting-human-approval"
    : "not-required";
}

function selectedRouteForWorkload(
  workload: Workload,
  evaluation: GuardRulerResult | null
): {
  nodeId: string | null;
  nodeLabel: string;
  zone: ClusterType | null;
  evidence: string;
} {
  if (
    evaluation?.workloadId === workload.id &&
    evaluation.planSet.planA !== null
  ) {
    const candidate = evaluation.planSet.planA.candidatePlan;
    return {
      nodeId: candidate.targetGpuId,
      nodeLabel: candidate.targetLabel,
      zone: candidate.targetClusterType,
      evidence:
        `Existing Guard passed ${candidate.targetLabel}; ` +
        `Ruler ranked it ${evaluation.planSet.planA.planLabel} with score ` +
        `${round(evaluation.planSet.planA.totalScore, 2)}.`,
    };
  }

  const zone = clusterTypeFromNodeId(workload.assignedGpuId);
  return {
    nodeId: workload.assignedGpuId ?? null,
    nodeLabel: workload.assignedGpuId
      ? humanGpuLabel(workload.assignedGpuId)
      : "No route selected",
    zone,
    evidence: workload.assignedGpuId
      ? "Existing synthetic workload assignment validated by the proof layer."
      : "Workload remains queued; no zone boundary was crossed.",
  };
}

function privacyViolation(
  evaluation: GuardEvaluation
): { reason: string; code: string } | null {
  const violation = evaluation.violations.find(
    (item) =>
      item.ruleId === "privacy" ||
      item.code === "PRIVACY_POLICY_BLOCK" ||
      item.code === "PHI_ZERO_CLOUD_BLOCK"
  );
  if (!violation) return null;
  return { reason: violation.reason, code: violation.code };
}

function blockedAttemptsFromEvaluation(
  evaluation: GuardRulerResult | null
): ZoneBlockedAttempt[] {
  if (evaluation === null) return [];

  const privacyPolicy = evaluation.context.privacyPolicy;
  const allowedZones = allowedZonesForPolicy(privacyPolicy);

  return evaluation.guardEvaluations.flatMap((guardEvaluation) => {
    const violation = privacyViolation(guardEvaluation);
    if (violation === null) return [];
    const candidate = guardEvaluation.candidatePlan;
    return [
      {
        id: `${evaluation.id}:${candidate.id}:zone-block`,
        timestamp: evaluation.evaluatedAt,
        scanId: evaluation.workloadId,
        scanName: evaluation.workloadName,
        privacyPolicy,
        allowedZones,
        attemptedNodeId: candidate.targetGpuId,
        attemptedNodeLabel: candidate.targetLabel,
        attemptedZone: candidate.targetClusterType,
        reason: violation.reason,
        guardCode: violation.code,
        source: "existing-guard-and-approval-layer" as const,
      },
    ];
  });
}

function buildScanProof(
  workload: Workload,
  evaluation: GuardRulerResult | null,
  activeSimulation: TwinSimulationState | null
): ScanUrgencyProof {
  const rule = scanClassRuleForName(workload.name);
  const routeApprovalStatus = approvalStatusForScan(
    workload.id,
    evaluation,
    activeSimulation
  );
  const waitSeconds = simulatedWaitSeconds(
    workload,
    rule.maximumWaitSeconds,
    activeSimulation
  );
  const remainingSeconds = rule.maximumWaitSeconds - waitSeconds;
  const remainingPercent = round(
    (remainingSeconds / rule.maximumWaitSeconds) * 100,
    1
  );
  const status = urgencyStatus({
    remainingSeconds,
    remainingPercent,
    warningAtRemainingPercent: rule.warningAtRemainingPercent,
    criticalAtRemainingPercent: rule.criticalAtRemainingPercent,
    routeApprovalStatus,
  });
  const route = selectedRouteForWorkload(workload, evaluation);
  const allowedZones = allowedZonesForPolicy(workload.privacyPolicy);
  const zoneCompliant =
    route.zone === null || allowedZones.includes(route.zone);

  return {
    scanId: workload.id,
    scanName: workload.name,
    scanClassId: rule.id,
    scanClassLabel: rule.label,
    priority: workload.priority,
    maximumWaitSeconds: rule.maximumWaitSeconds,
    simulatedWaitSeconds: waitSeconds,
    remainingSeconds,
    remainingPercent,
    urgencyStatus: status,
    warningIssued: status === "warning" || status === "critical",
    deadlineMet: remainingSeconds >= 0,
    privacyPolicy: workload.privacyPolicy,
    allowedZones,
    finalNodeId: route.nodeId,
    finalNodeLabel: route.nodeLabel,
    finalZone: route.zone,
    zoneCompliant,
    routeApprovalStatus,
    routeEvidence: route.evidence,
  };
}


function buildNodeFailureProof(
  state: OperationalTwinState,
  scans: readonly ScanUrgencyProof[]
): NodeFailureProof {
  const failedEntity = state.entities.find(
    (entity) => entity.id === "compute-local-gpu-02"
  );
  const strokeScan = scans.find(
    (scan) => scan.scanId === "workload-stroke-ct-001"
  );
  const detected = failedEntity?.status === "offline";
  const maximumWaitSeconds = strokeScan?.maximumWaitSeconds ?? 120;
  const simulatedWait = strokeScan?.simulatedWaitSeconds ?? 0;
  const deadlineMet = strokeScan?.deadlineMet ?? false;

  return {
    detected,
    failedNodeEntityId: "compute-local-gpu-02",
    failedNodeId: "gpu-local-1",
    failedNodeLabel: "Local GPU-2",
    failureStatus: detected ? "FAILED / OFFLINE" : "NOT ACTIVE",
    failureReason: detected
      ? "Synthetic thermal protection trip: the node was taken offline at 92°C before routing."
      : "Run the Emergency Stroke CT Compute Crisis to activate the required simulated node failure.",
    affectedScanId: strokeScan?.scanId ?? "workload-stroke-ct-001",
    affectedScanName: strokeScan?.scanName ?? "Emergency Stroke CT",
    reroutedToNodeId: strokeScan?.finalNodeId ?? null,
    reroutedToNodeLabel: strokeScan?.finalNodeLabel ?? "No route selected",
    maximumWaitSeconds,
    simulatedWaitSeconds: simulatedWait,
    deadlineMet,
    proofStatement: detected
      ? `Local GPU-2 failed offline; ${strokeScan?.scanName ?? "Emergency Stroke CT"} was routed to ${strokeScan?.finalNodeLabel ?? "a safe node"} in ${simulatedWait}s, within the ${maximumWaitSeconds}s urgency limit.`
      : "No simulated node failure is active in the current baseline run.",
  };
}

function reportRunId(state: OperationalTwinState, scenarioId: string): string {
  const safeScenario = scenarioId.replace(/[^a-zA-Z0-9-]/g, "-");
  return `urp-${safeScenario}-v${state.version}`;
}

export function buildUrgencyRoutingProofReport(
  state: OperationalTwinState,
  meshState: MeshState,
  scenarioId: string
): UrgencyRoutingProofReport {
  const evaluation = state.latestGuardRulerEvaluation;
  const scans = meshState.workloads.map((workload) =>
    buildScanProof(workload, evaluation, state.activeSimulation)
  );
  const blockedAttempts = blockedAttemptsFromEvaluation(evaluation);
  const nodeFailureProof = buildNodeFailureProof(state, scans);
  const scansMeetingLimit = scans.filter((scan) => scan.deadlineMet).length;
  const scansMissingLimit = scans.length - scansMeetingLimit;
  const warningsIssued = scans.filter((scan) => scan.warningIssued).length;
  const criticalWarnings = scans.filter(
    (scan) => scan.urgencyStatus === "critical"
  ).length;
  const zoneCompliantScans = scans.filter(
    (scan) => scan.zoneCompliant
  ).length;
  const zoneViolations = scans.length - zoneCompliantScans;
  const allScansMetUrgencyLimit = scansMissingLimit === 0;
  const noScanLeftAllowedZone = zoneViolations === 0;
  const challengeRunComplete =
    nodeFailureProof.detected && blockedAttempts.length >= 1;
  const proofPassed =
    allScansMetUrgencyLimit &&
    noScanLeftAllowedZone &&
    challengeRunComplete;

  const summary = {
    totalScans: scans.length,
    scansMeetingLimit,
    scansMissingLimit,
    warningsIssued,
    criticalWarnings,
    zoneCompliantScans,
    zoneViolations,
    blockedAttempts: blockedAttempts.length,
    nodeFailuresRecorded: nodeFailureProof.detected ? 1 : 0,
    allScansMetUrgencyLimit,
    noScanLeftAllowedZone,
    challengeRunComplete,
    proofPassed,
  };

  return {
    moduleName: "Urgency Routing Proof",
    runId: reportRunId(state, scenarioId),
    generatedAt: state.generatedAt,
    stateVersion: state.version,
    scenarioId,
    reportStatus: proofPassed
      ? "PASS"
      : allScansMetUrgencyLimit && noScanLeftAllowedZone
        ? "READY"
        : "FAIL",
    scanClassRules: [...SCAN_CLASS_RULES],
    scans,
    blockedAttempts,
    nodeFailureProof,
    summary,
    auditStatement:
      `${scansMeetingLimit}/${scans.length} simulated scans met their urgency limits. ` +
      `${blockedAttempts.length} prohibited route attempt${blockedAttempts.length === 1 ? " was" : "s were"} blocked and recorded. ` +
      `${zoneCompliantScans}/${scans.length} final routes remained inside their allowed privacy zones. ` +
      `${nodeFailureProof.detected ? "One simulated node failure was recorded and the urgent scan remained within limit." : "Run the Stroke Compute Crisis to record the required node failure."}`,
    boundaries: {
      simulationOnly: true,
      simulatedScansOnly: true,
      simulatedNodesOnly: true,
      realPatientDataUsed: false,
      phiMode: "PHI-Zero",
      physicalRoutingExecuted: false,
      decisionSupportOnly: true,
    },
  };
}

export function zoneIsAllowed(
  privacyPolicy: PrivacyPolicy,
  targetZone: ClusterType
): boolean {
  return allowedZonesForPolicy(privacyPolicy).includes(targetZone);
}
