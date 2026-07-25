"use client";

import { useEffect, useState } from "react";
import type {
  ScanUrgencyProof,
  UrgencyRoutingProofReport,
} from "@/lib/urgency-routing-proof/types";

interface UrgencyRoutingProofProps {
  stateVersion: number;
  scenarioId: string;
}

interface ProofApiResponse {
  success: true;
  report: UrgencyRoutingProofReport;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isProofApiResponse(value: unknown): value is ProofApiResponse {
  return (
    isRecord(value) &&
    value.success === true &&
    isRecord(value.report) &&
    value.report.moduleName === "Urgency Routing Proof" &&
    Array.isArray(value.report.scans) &&
    Array.isArray(value.report.blockedAttempts) &&
    isRecord(value.report.summary)
  );
}

function formatSeconds(value: number): string {
  if (value < 60) return `${value}s`;
  const minutes = Math.floor(value / 60);
  const seconds = value % 60;
  return seconds === 0 ? `${minutes}m` : `${minutes}m ${seconds}s`;
}

function urgencyBadge(scan: ScanUrgencyProof): string {
  switch (scan.urgencyStatus) {
    case "met":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "safe":
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-300";
    case "warning":
      return "border-amber-500/30 bg-amber-500/10 text-amber-300";
    case "critical":
      return "border-orange-500/30 bg-orange-500/10 text-orange-300";
    case "missed":
      return "border-red-500/30 bg-red-500/10 text-red-300";
  }
}

function urgencyLabel(scan: ScanUrgencyProof): string {
  switch (scan.urgencyStatus) {
    case "met":
      return "MET";
    case "safe":
      return "SAFE";
    case "warning":
      return "WARNING";
    case "critical":
      return "CRITICAL";
    case "missed":
      return "MISSED";
  }
}

function reportStatusClasses(status: UrgencyRoutingProofReport["reportStatus"]): string {
  if (status === "PASS") return "border-emerald-500/30 bg-emerald-500/10";
  if (status === "READY") return "border-amber-500/30 bg-amber-500/10";
  return "border-red-500/30 bg-red-500/10";
}

function reportBadgeClasses(status: UrgencyRoutingProofReport["reportStatus"]): string {
  if (status === "PASS") return "border-emerald-400/40 bg-emerald-400/10 text-emerald-300";
  if (status === "READY") return "border-amber-400/40 bg-amber-400/10 text-amber-300";
  return "border-red-400/40 bg-red-400/10 text-red-300";
}

export default function UrgencyRoutingProof({
  stateVersion,
  scenarioId,
}: UrgencyRoutingProofProps) {
  const [report, setReport] = useState<UrgencyRoutingProofReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshNonce, setRefreshNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReport(): Promise<void> {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch("/api/urgency-routing-proof", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        if (!response.ok || !isProofApiResponse(payload)) {
          throw new Error("Urgency Routing Proof returned an invalid response.");
        }
        setReport(payload.report);
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load Urgency Routing Proof."
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadReport();
    return () => controller.abort();
  }, [stateVersion, scenarioId, refreshNonce]);

  return (
    <section
      id="urgency-proof"
      className="mx-auto max-w-[1500px] px-4 py-8 md:px-6"
    >
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-violet-300">
              Judge Challenge Module
            </span>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              Existing Routing + Approval Layer
            </span>
          </div>
          <h2 className="bg-gradient-to-r from-violet-300 via-cyan-300 to-emerald-300 bg-clip-text text-2xl font-bold tracking-tight text-transparent md:text-3xl">
            Urgency Routing Proof
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-400">
            Every simulated scan is checked against a class-specific urgency
            limit. Zone Guard blocks prohibited nodes and the audit report proves
            the final route stayed inside the allowed privacy zone.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshNonce((current) => current + 1)}
          disabled={loading}
          className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Verifying..." : "Refresh Proof"}
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      ) : loading && report === null ? (
        <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-sm text-slate-400">
          Building the full-run proof report...
        </div>
      ) : report !== null ? (
        <div className="space-y-6">
          <div
            className={`rounded-2xl border p-5 backdrop-blur-sm ${reportStatusClasses(
              report.reportStatus
            )}`}
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full border px-3 py-1 text-sm font-bold ${reportBadgeClasses(
                      report.reportStatus
                    )}`}
                  >
                    AUDIT {report.reportStatus}
                  </span>
                  <span className="text-xs text-slate-400">
                    Run {report.runId}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-200">
                  {report.auditStatement}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2">
                  <p className="text-slate-500">Data</p>
                  <p className="font-semibold text-emerald-300">Synthetic only</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2">
                  <p className="text-slate-500">PHI mode</p>
                  <p className="font-semibold text-cyan-300">PHI-Zero</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2">
                  <p className="text-slate-500">Patient data</p>
                  <p className="font-semibold text-emerald-300">Not used</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2">
                  <p className="text-slate-500">Execution</p>
                  <p className="font-semibold text-amber-300">Proof only</p>
                </div>
              </div>
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              report.nodeFailureProof.detected
                ? "border-red-500/30 bg-red-500/10"
                : "border-slate-500/20 bg-white/5"
            }`}
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    report.nodeFailureProof.detected
                      ? "border-red-400/40 bg-red-400/10 text-red-300"
                      : "border-slate-500/30 bg-slate-500/10 text-slate-300"
                  }`}>
                    NODE FAILURE: {report.nodeFailureProof.failureStatus}
                  </span>
                  <span className="text-sm font-semibold text-slate-200">
                    {report.nodeFailureProof.failedNodeLabel}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-300">
                  {report.nodeFailureProof.failureReason}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  {report.nodeFailureProof.proofStatement}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2">
                  <p className="text-slate-500">Affected scan</p>
                  <p className="font-semibold text-slate-200">{report.nodeFailureProof.affectedScanName}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2">
                  <p className="text-slate-500">Safe reroute</p>
                  <p className="font-semibold text-cyan-300">{report.nodeFailureProof.reroutedToNodeLabel}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2">
                  <p className="text-slate-500">Wait / limit</p>
                  <p className="font-semibold text-amber-300">
                    {formatSeconds(report.nodeFailureProof.simulatedWaitSeconds)} / {formatSeconds(report.nodeFailureProof.maximumWaitSeconds)}
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2">
                  <p className="text-slate-500">Deadline</p>
                  <p className={`font-semibold ${report.nodeFailureProof.deadlineMet ? "text-emerald-300" : "text-red-300"}`}>
                    {report.nodeFailureProof.deadlineMet ? "MET" : "MISSED"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Urgency Limits Met</p>
              <p className="mt-1 text-3xl font-bold text-emerald-300">
                {report.summary.scansMeetingLimit}/{report.summary.totalScans}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Maximum wait checked per scan class
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Pre-Miss Warnings</p>
              <p className="mt-1 text-3xl font-bold text-amber-300">
                {report.summary.warningsIssued}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Warning issued at 20% time remaining
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Zone-Safe Final Routes</p>
              <p className="mt-1 text-3xl font-bold text-cyan-300">
                {report.summary.zoneCompliantScans}/{report.summary.totalScans}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                No scan left its allowed privacy zone
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Blocked Attempts Logged</p>
              <p className="mt-1 text-3xl font-bold text-violet-300">
                {report.summary.blockedAttempts}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Recorded from the canonical Guard layer
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="font-semibold text-slate-200">
                  Scan-Class Urgency Limits
                </h3>
                <p className="text-xs text-slate-500">
                  Fixed maximum waiting times used by this proof run.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {report.scanClassRules.map((rule) => (
                  <span
                    key={rule.id}
                    className="rounded-full border border-white/10 bg-slate-950/50 px-3 py-1 text-xs text-slate-300"
                  >
                    {rule.label}: {formatSeconds(rule.maximumWaitSeconds)}
                  </span>
                ))}
              </div>
            </div>

            <div className="max-h-[520px] overflow-auto rounded-lg border border-white/10">
              <table className="w-full min-w-[1050px] text-sm">
                <thead className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur">
                  <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Scan</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Wait / Limit</th>
                    <th className="px-4 py-3">Urgency</th>
                    <th className="px-4 py-3">Final Route</th>
                    <th className="px-4 py-3">Allowed Zones</th>
                    <th className="px-4 py-3">Zone Proof</th>
                    <th className="px-4 py-3">Approval</th>
                  </tr>
                </thead>
                <tbody>
                  {report.scans.map((scan) => (
                    <tr
                      key={scan.scanId}
                      className="border-b border-white/5 last:border-b-0"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-200">
                          {scan.scanName}
                        </p>
                        <p className="text-xs text-slate-500">{scan.scanId}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {scan.scanClassLabel}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-slate-200">
                          {formatSeconds(scan.simulatedWaitSeconds)} / {" "}
                          {formatSeconds(scan.maximumWaitSeconds)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatSeconds(scan.remainingSeconds)} remaining
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2 py-1 text-xs font-semibold ${urgencyBadge(
                            scan
                          )}`}
                        >
                          {urgencyLabel(scan)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-slate-200">{scan.finalNodeLabel}</p>
                        <p className="text-xs uppercase text-slate-500">
                          {scan.finalZone ?? "queued"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs uppercase text-slate-400">
                        {scan.allowedZones.join(" / ")}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2 py-1 text-xs font-semibold ${
                            scan.zoneCompliant
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                              : "border-red-500/30 bg-red-500/10 text-red-300"
                          }`}
                        >
                          {scan.zoneCompliant ? "ZONE SAFE" : "VIOLATION"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400">
                        {scan.routeApprovalStatus.replace(/-/g, " ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-200">
                    Zone Guard — Blocked Attempt Ledger
                  </h3>
                  <p className="text-xs text-slate-500">
                    Every privacy-incompatible route evaluated by the existing
                    Guard is recorded here.
                  </p>
                </div>
                <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
                  {report.blockedAttempts.length} blocked
                </span>
              </div>

              {report.blockedAttempts.length === 0 ? (
                <div className="rounded-lg border border-dashed border-white/10 bg-slate-950/30 p-5 text-sm text-slate-400">
                  No prohibited route was attempted in this run. Run the Stroke
                  Crisis Simulation to demonstrate cloud privacy blocks.
                </div>
              ) : (
                <div className="space-y-3">
                  {report.blockedAttempts.map((attempt) => (
                    <div
                      key={attempt.id}
                      className="rounded-lg border border-red-500/20 bg-red-500/5 p-4"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="font-medium text-red-200">
                            {attempt.attemptedNodeLabel} blocked
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {attempt.scanName} · policy {attempt.privacyPolicy}
                          </p>
                        </div>
                        <span className="rounded-full border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs font-semibold text-red-300">
                          {attempt.guardCode}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-slate-300">
                        {attempt.reason}
                      </p>
                      <p className="mt-2 text-xs uppercase tracking-wider text-slate-500">
                        Attempted zone: {attempt.attemptedZone} · Allowed: {" "}
                        {attempt.allowedZones.join(" / ")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <h3 className="font-semibold text-slate-200">Full-Run Audit Report</h3>
              <p className="mt-1 text-xs text-slate-500">
                Version {report.stateVersion} · Scenario {report.scenarioId}
              </p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/40 p-3">
                  <span className="text-slate-400">All scans met urgency limits</span>
                  <span
                    className={
                      report.summary.allScansMetUrgencyLimit
                        ? "font-semibold text-emerald-300"
                        : "font-semibold text-red-300"
                    }
                  >
                    {report.summary.allScansMetUrgencyLimit ? "PROVED" : "FAILED"}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/40 p-3">
                  <span className="text-slate-400">No scan left allowed zone</span>
                  <span
                    className={
                      report.summary.noScanLeftAllowedZone
                        ? "font-semibold text-emerald-300"
                        : "font-semibold text-red-300"
                    }
                  >
                    {report.summary.noScanLeftAllowedZone ? "PROVED" : "FAILED"}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/40 p-3">
                  <span className="text-slate-400">Blocked attempts recorded</span>
                  <span className="font-semibold text-violet-300">
                    {report.summary.blockedAttempts}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/40 p-3">
                  <span className="text-slate-400">Real patient data used</span>
                  <span className="font-semibold text-emerald-300">NO</span>
                </div>
              </div>
              <div
                className={`mt-4 rounded-lg border p-4 text-center ${
                  report.reportStatus === "PASS"
                    ? "border-emerald-500/30 bg-emerald-500/10"
                    : report.reportStatus === "READY"
                      ? "border-amber-500/30 bg-amber-500/10"
                      : "border-red-500/30 bg-red-500/10"
                }`}
              >
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  Final proof result
                </p>
                <p
                  className={`mt-1 text-3xl font-black ${
                    report.reportStatus === "PASS"
                      ? "text-emerald-300"
                      : report.reportStatus === "READY"
                        ? "text-amber-300"
                        : "text-red-300"
                  }`}
                >
                  {report.reportStatus}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
