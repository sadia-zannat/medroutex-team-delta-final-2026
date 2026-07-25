import type {
  ClusterType,
  PrivacyPolicy,
  WorkloadPriority,
} from "../medroutex/types";

export type ScanClassId =
  | "stroke-ct"
  | "trauma-ct"
  | "icu-xray"
  | "mri"
  | "pathology"
  | "research-batch";

export type UrgencyProofStatus =
  | "safe"
  | "warning"
  | "critical"
  | "missed"
  | "met";

export type RouteApprovalStatus =
  | "not-required"
  | "awaiting-human-approval"
  | "approved"
  | "rejected"
  | "manual-review";

export interface ScanClassRule {
  id: ScanClassId;
  label: string;
  maximumWaitSeconds: number;
  warningAtRemainingPercent: number;
  criticalAtRemainingPercent: number;
}

export interface ScanUrgencyProof {
  scanId: string;
  scanName: string;
  scanClassId: ScanClassId;
  scanClassLabel: string;
  priority: WorkloadPriority;
  maximumWaitSeconds: number;
  simulatedWaitSeconds: number;
  remainingSeconds: number;
  remainingPercent: number;
  urgencyStatus: UrgencyProofStatus;
  warningIssued: boolean;
  deadlineMet: boolean;
  privacyPolicy: PrivacyPolicy;
  allowedZones: ClusterType[];
  finalNodeId: string | null;
  finalNodeLabel: string;
  finalZone: ClusterType | null;
  zoneCompliant: boolean;
  routeApprovalStatus: RouteApprovalStatus;
  routeEvidence: string;
}

export interface ZoneBlockedAttempt {
  id: string;
  timestamp: string;
  scanId: string;
  scanName: string;
  privacyPolicy: PrivacyPolicy;
  allowedZones: ClusterType[];
  attemptedNodeId: string | null;
  attemptedNodeLabel: string;
  attemptedZone: ClusterType;
  reason: string;
  guardCode: string;
  source: "existing-guard-and-approval-layer";
}

export interface NodeFailureProof {
  detected: boolean;
  failedNodeEntityId: string;
  failedNodeId: string;
  failedNodeLabel: string;
  failureStatus: "FAILED / OFFLINE" | "NOT ACTIVE";
  failureReason: string;
  affectedScanId: string;
  affectedScanName: string;
  reroutedToNodeId: string | null;
  reroutedToNodeLabel: string;
  maximumWaitSeconds: number;
  simulatedWaitSeconds: number;
  deadlineMet: boolean;
  proofStatement: string;
}

export interface UrgencyRoutingProofSummary {
  totalScans: number;
  scansMeetingLimit: number;
  scansMissingLimit: number;
  warningsIssued: number;
  criticalWarnings: number;
  zoneCompliantScans: number;
  zoneViolations: number;
  blockedAttempts: number;
  nodeFailuresRecorded: number;
  allScansMetUrgencyLimit: boolean;
  noScanLeftAllowedZone: boolean;
  challengeRunComplete: boolean;
  proofPassed: boolean;
}

export interface UrgencyRoutingProofReport {
  moduleName: "Urgency Routing Proof";
  runId: string;
  generatedAt: string;
  stateVersion: number;
  scenarioId: string;
  reportStatus: "PASS" | "READY" | "FAIL";
  scanClassRules: ScanClassRule[];
  scans: ScanUrgencyProof[];
  blockedAttempts: ZoneBlockedAttempt[];
  nodeFailureProof: NodeFailureProof;
  summary: UrgencyRoutingProofSummary;
  auditStatement: string;
  boundaries: {
    simulationOnly: true;
    simulatedScansOnly: true;
    simulatedNodesOnly: true;
    realPatientDataUsed: false;
    phiMode: "PHI-Zero";
    physicalRoutingExecuted: false;
    decisionSupportOnly: true;
  };
}
