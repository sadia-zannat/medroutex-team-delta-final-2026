# MedRouteX Final Verification Report

## Automated verification completed in the integration workspace

- TypeScript typecheck: **PASS**
- Deterministic core regression: **PASS**
- ESLint: **PASS**
- Source and ZIP integrity checks: **PASS**

The core regression covers:

- six deterministic crisis scenarios plus Normal Operations;
- scenario idempotency and canonical identity;
- explicit Local GPU-2 `FAILED / OFFLINE` state;
- preservation of the offline state after Hospital Twin synchronization;
- Guard blocking of the failed node;
- Emergency Stroke CT reroute to Central GPU-7;
- 96-second simulated wait against the 120-second urgency limit;
- 20-scan Urgency Routing Proof;
- two cloud privacy-zone blocked attempts;
- zero final-route zone violations;
- final urgency `PASS` after the challenge run;
- Carbon-Aware Routing & Savings Proof;
- deterministic operational-carbon calculation formula;
- human approval idempotency and no-execution boundary;
- Unified History and Decision Evidence export;
- RTX CSV parsing and laptop-power normalization.

## Locked deterministic challenge results

### Urgency Routing Proof

```text
Total scans: 20
Scans meeting urgency limits: 20
Scans missing urgency limits: 0
Final routes inside allowed zones: 20
Zone violations: 0
Blocked cloud attempts: 2
Recorded node failures: 1
Report: PASS
```

### Explicit node failure

```text
Node: Local GPU-2
Status: FAILED / OFFLINE
Cause: simulated thermal protection trip at 92°C
Affected scan: Emergency Stroke CT
Safe route: Central GPU-7
Wait: 96 seconds
Limit: 120 seconds
Deadline: MET
```

### Carbon-Aware Routing & Savings Proof

```text
Scans evaluated: 20
Local baseline emission: 1690.4 gCO₂e
Selected safe-route emission: 742.7 gCO₂e
Estimated avoided emission: 947.7 gCO₂e
Estimated Operational Carbon Savings: 56.1%
Positive savings: 16 scans
Neutral savings: 4 scans
Higher estimated emission: 0 scans
Report: PASS
```

### Formula regression

Input:

```text
Power: 320 W
Runtime: 900 seconds
PUE: 1.6
Transfer energy: 0 kWh
Carbon intensity: 600 gCO₂e/kWh
```

Expected and verified result:

```text
76.8 gCO₂e
```

## Production build status in this environment

A production build was attempted. Next.js tried to obtain the platform-specific Linux SWC package, but the package gateway returned HTTP 503 before application compilation. Therefore this Linux sandbox could not complete the final Next.js build.

This is not represented as a successful build. Run the complete platform verification on the Windows presentation laptop:

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run check
```

The `check` script performs:

```text
TypeScript
→ Core regression
→ ESLint
→ Next.js production build
```

## Final browser smoke test

1. Open the baseline dashboard.
2. Confirm Urgency Proof is `READY`.
3. Run Emergency Stroke CT Crisis.
4. Confirm Local GPU-2 is `FAILED / OFFLINE`.
5. Confirm Central GPU-7 is Plan A.
6. Open Urgency Proof and confirm 20/20, two cloud blocks, 96/120 seconds, and `AUDIT PASS`.
7. Open Carbon Proof and confirm the estimated summary and honesty boundary.
8. Approve as Radiology Operator.
9. Inspect Unified History.
10. Export Decision Evidence JSON.
11. Reset and run Hospital Cascade Crisis.
