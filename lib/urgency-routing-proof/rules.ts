import type { PrivacyPolicy } from "../medroutex/types";
import type { ClusterType } from "../medroutex/types";
import type { ScanClassId, ScanClassRule } from "./types";

export const SCAN_CLASS_RULES: readonly ScanClassRule[] = [
  {
    id: "stroke-ct",
    label: "Emergency Stroke CT",
    maximumWaitSeconds: 120,
    warningAtRemainingPercent: 20,
    criticalAtRemainingPercent: 10,
  },
  {
    id: "trauma-ct",
    label: "Trauma CT",
    maximumWaitSeconds: 180,
    warningAtRemainingPercent: 20,
    criticalAtRemainingPercent: 10,
  },
  {
    id: "icu-xray",
    label: "ICU Chest X-ray",
    maximumWaitSeconds: 300,
    warningAtRemainingPercent: 20,
    criticalAtRemainingPercent: 10,
  },
  {
    id: "mri",
    label: "MRI Segmentation",
    maximumWaitSeconds: 600,
    warningAtRemainingPercent: 20,
    criticalAtRemainingPercent: 10,
  },
  {
    id: "pathology",
    label: "Pathology Slide AI",
    maximumWaitSeconds: 900,
    warningAtRemainingPercent: 20,
    criticalAtRemainingPercent: 10,
  },
  {
    id: "research-batch",
    label: "Research / Batch AI",
    maximumWaitSeconds: 1800,
    warningAtRemainingPercent: 20,
    criticalAtRemainingPercent: 10,
  },
] as const;

const RULE_BY_ID = new Map<ScanClassId, ScanClassRule>(
  SCAN_CLASS_RULES.map((rule) => [rule.id, rule])
);

export function scanClassIdFromName(name: string): ScanClassId {
  const normalized = name.toLowerCase();
  if (normalized.includes("stroke") && normalized.includes("ct")) {
    return "stroke-ct";
  }
  if (normalized.includes("trauma") && normalized.includes("ct")) {
    return "trauma-ct";
  }
  if (
    normalized.includes("x-ray") ||
    normalized.includes("xray") ||
    normalized.includes("x ray")
  ) {
    return "icu-xray";
  }
  if (normalized.includes("mri")) return "mri";
  if (normalized.includes("pathology")) return "pathology";
  return "research-batch";
}

export function scanClassRuleForName(name: string): ScanClassRule {
  const id = scanClassIdFromName(name);
  const rule = RULE_BY_ID.get(id);
  if (!rule) {
    throw new Error(`Missing urgency rule for scan class: ${id}`);
  }
  return rule;
}

/**
 * Mirrors the canonical Guard privacy compatibility rule exactly.
 */
export function allowedZonesForPolicy(
  privacyPolicy: PrivacyPolicy
): ClusterType[] {
  if (privacyPolicy === "cloud-allowed") {
    return ["local", "central", "cloud"];
  }
  if (privacyPolicy === "on-prem-only") {
    return ["local"];
  }
  return ["local", "central"];
}
