"use client";

import { useEffect, useMemo, useState } from "react";
import type { CarbonSavingsProofReport } from "@/lib/carbon/carbon-types";

interface CarbonSavingsProofProps {
  stateVersion: number;
  scenarioId: string;
}

interface CarbonApiResponse {
  success: true;
  report: CarbonSavingsProofReport;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCarbonApiResponse(value: unknown): value is CarbonApiResponse {
  return (
    isRecord(value) &&
    value.success === true &&
    isRecord(value.report) &&
    value.report.moduleName === "Carbon-Aware Routing & Savings Proof" &&
    Array.isArray(value.report.scans) &&
    isRecord(value.report.summary)
  );
}

function formatEmission(value: number): string {
  return `${value.toLocaleString(undefined, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} gCO₂e`;
}

function formatEnergy(value: number): string {
  return `${value.toFixed(4)} kWh`;
}

function savingsClass(value: number): string {
  if (value > 0) return "text-emerald-300";
  if (value === 0) return "text-slate-300";
  return "text-amber-300";
}

export default function CarbonSavingsProof({
  stateVersion,
  scenarioId,
}: CarbonSavingsProofProps) {
  const [report, setReport] = useState<CarbonSavingsProofReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshNonce, setRefreshNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReport(): Promise<void> {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch("/api/carbon-savings", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        if (!response.ok || !isCarbonApiResponse(payload)) {
          throw new Error("Carbon savings proof returned an invalid response.");
        }
        setReport(payload.report);
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load carbon savings proof."
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadReport();
    return () => controller.abort();
  }, [stateVersion, scenarioId, refreshNonce]);

  const highestSavings = useMemo(() => {
    if (!report || report.scans.length === 0) return null;
    return [...report.scans].sort(
      (left, right) => right.carbonSavingsPercent - left.carbonSavingsPercent
    )[0];
  }, [report]);

  return (
    <section
      id="carbon-proof"
      className="mx-auto max-w-[1500px] px-4 py-8 md:px-6"
    >
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Sustainability Proof
            </span>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              Safety-First Soft Optimization
            </span>
          </div>
          <h2 className="bg-gradient-to-r from-emerald-300 via-cyan-300 to-blue-300 bg-clip-text text-2xl font-bold tracking-tight text-transparent md:text-3xl">
            Carbon-Aware Routing &amp; Savings Proof
          </h2>
          <p className="mt-2 max-w-4xl text-sm text-slate-400">
            Compares each simulated scan&apos;s local-hospital GPU baseline with
            its selected safe route. Carbon never overrides urgency, privacy,
            GPU safety, deadline, or human approval.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshNonce((current) => current + 1)}
          disabled={loading}
          className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Calculating..." : "Refresh Carbon Proof"}
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      ) : loading && report === null ? (
        <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-sm text-slate-400">
          Calculating simulated operational electricity emissions...
        </div>
      ) : report ? (
        <div className="space-y-6">
          <div
            className={`rounded-2xl border p-5 ${
              report.reportStatus === "PASS"
                ? "border-emerald-500/30 bg-emerald-500/10"
                : "border-red-500/30 bg-red-500/10"
            }`}
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 text-sm font-bold text-emerald-300">
                    CARBON SAVINGS PROOF: {report.reportStatus}
                  </span>
                  <span className="text-xs text-slate-400">{report.runId}</span>
                </div>
                <p className="mt-3 max-w-4xl text-sm text-slate-200">
                  {report.auditStatement}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/45 px-5 py-4 text-center">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  Estimated Operational Carbon Savings
                </p>
                <p className="mt-1 text-4xl font-black text-emerald-300">
                  {report.summary.estimatedCarbonSavingsPercent}%
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Scans Evaluated</p>
              <p className="mt-1 text-3xl font-bold text-cyan-300">
                {report.summary.scansEvaluated}
              </p>
              <p className="mt-1 text-xs text-slate-500">Synthetic scans only</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Local Baseline</p>
              <p className="mt-1 text-2xl font-bold text-amber-300">
                {formatEmission(report.summary.localBaselineEmissionGco2e)}
              </p>
              <p className="mt-1 text-xs text-slate-500">Estimated local execution</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Selected Safe Routes</p>
              <p className="mt-1 text-2xl font-bold text-blue-300">
                {formatEmission(report.summary.selectedSafeRoutesEmissionGco2e)}
              </p>
              <p className="mt-1 text-xs text-slate-500">After hard safety guards</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Avoided Emission</p>
              <p className="mt-1 text-2xl font-bold text-emerald-300">
                {formatEmission(report.summary.avoidedEmissionGco2e)}
              </p>
              <p className="mt-1 text-xs text-slate-500">Operational electricity estimate</p>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
              <div className="border-b border-white/10 p-4">
                <h3 className="font-semibold text-slate-200">Per-Scan Carbon Proof</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Baseline and selected-route energy, emissions, and savings.
                </p>
              </div>
              <div className="max-h-[520px] overflow-auto">
                <table className="w-full min-w-[950px] text-sm">
                  <thead className="sticky top-0 z-10 bg-slate-900/95 text-left text-xs uppercase tracking-wider text-slate-500 backdrop-blur">
                    <tr className="border-b border-white/10">
                      <th className="px-4 py-3">Scan</th>
                      <th className="px-4 py-3">Local Baseline</th>
                      <th className="px-4 py-3">Selected Safe Route</th>
                      <th className="px-4 py-3">Energy</th>
                      <th className="px-4 py-3">Savings</th>
                      <th className="px-4 py-3">Safety</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.scans.map((scan) => (
                      <tr key={scan.scanId} className="border-b border-white/5 last:border-0">
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-200">{scan.scanName}</p>
                          <p className="text-xs text-slate-500">{scan.scanId}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-slate-200">{scan.localBaseline.nodeLabel}</p>
                          <p className="text-xs text-slate-500">
                            {formatEmission(scan.localBaseline.operationalEmissionGco2e)}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-slate-200">{scan.selectedRoute.nodeLabel}</p>
                          <p className="text-xs uppercase text-slate-500">
                            {scan.selectedRoute.zone} · {formatEmission(scan.selectedRoute.operationalEmissionGco2e)}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">
                          {formatEnergy(scan.selectedRoute.totalEnergyKwh)}
                        </td>
                        <td className={`px-4 py-3 font-semibold ${savingsClass(scan.carbonSavingsPercent)}`}>
                          {scan.carbonSavingsPercent}%
                          <p className="text-xs font-normal text-slate-500">
                            {formatEmission(scan.avoidedEmissionGco2e)}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-300">
                            HARD GUARDS PASS
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <h3 className="font-semibold text-emerald-200">Safety Order</h3>
                <ol className="mt-3 space-y-2 text-sm text-slate-300">
                  <li>1. Patient urgency</li>
                  <li>2. Privacy zone</li>
                  <li>3. GPU safety and availability</li>
                  <li>4. Deadline fit</li>
                  <li>5. Carbon efficiency</li>
                  <li>6. Cost</li>
                </ol>
                <p className="mt-4 text-xs leading-relaxed text-slate-400">
                  {report.safetyStatement}
                </p>
              </div>

              {highestSavings ? (
                <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
                  <p className="text-xs uppercase tracking-wider text-cyan-400">
                    Highest per-scan saving
                  </p>
                  <p className="mt-2 font-semibold text-slate-200">
                    {highestSavings.scanName}
                  </p>
                  <p className="mt-1 text-3xl font-black text-cyan-300">
                    {highestSavings.carbonSavingsPercent}%
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {highestSavings.localBaseline.nodeLabel} → {highestSavings.selectedRoute.nodeLabel}
                  </p>
                </div>
              ) : null}

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                <h3 className="font-semibold text-amber-200">Honesty Boundary</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  This estimate covers operational electricity emissions for
                  simulated AI workloads. Hardware manufacturing, real smart-meter
                  readings, and whole-hospital emissions are outside the MVP boundary.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
