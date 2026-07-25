# ClusterOS AI: MedRouteX

**Hospital Resilience Digital Twin & Critical Care Continuity Mesh**

MedRouteX is a PHI-Zero hospital-infrastructure decision-support prototype for the AI Innovation Hackathon 2026. It predicts infrastructure risk, simulates safe alternatives, enforces hard clinical and privacy constraints, ranks explainable response plans, requires human approval for critical decisions, and records a unified audit history.

> Infrastructure decision support only. Not a diagnosis, treatment, certified medical device, or physical actuator-control system.

## Final implemented capabilities

- One canonical Hospital/Operational Twin state with **52 entities**, **21 relationships**, **10 synthetic GPUs**, and **20 simulated healthcare-AI workloads**.
- Hospital resilience model covering Compute, ICU, Oxygen, Power, and Network continuity.
- Guard–Ruler engine: hard safety rules before transparent weighted ranking.
- **Urgency Routing Proof**:
  - six scan-class maximum waiting-time rules;
  - pre-miss warning and critical thresholds;
  - full-run urgency compliance proof;
  - privacy-zone blocked-attempt ledger;
  - explicit simulated node-failure proof;
  - final `READY`, `PASS`, or `FAIL` audit status.
- **Explicit judge-run node failure**:
  - Local GPU-2 reaches 92°C and is marked **FAILED / OFFLINE**;
  - Emergency Stroke CT is rerouted to Central GPU-7;
  - simulated wait is 96 seconds against a 120-second limit;
  - cloud routes are blocked by privacy policy;
  - no physical migration is executed.
- **Carbon-Aware Routing & Savings Proof**:
  - compares each scan’s simulated local-GPU baseline with its selected safe route;
  - calculates estimated energy, operational gCO₂e, avoided emissions, and savings percentage;
  - treats carbon only as a soft optimization after urgency, privacy, GPU safety, deadline fit, and human-approval requirements;
  - clearly labels all results as simulated estimates, not measured hospital emissions.
- Deterministic Plan A/B/C with blocked alternatives, deadline margin, time-to-failure, and dependency evidence.
- Seven server-owned operational scenarios:
  - Normal Operations
  - Emergency Stroke CT Compute Crisis
  - ICU Capacity Stress
  - Oxygen Continuity Risk
  - Power Continuity Failure
  - Network Continuity Failure
  - Hospital Cascade Crisis
- Cross-domain dependency traversal and cascade visualization.
- Human approve/reject workflow with idempotency, conflict protection, and exactly one audit record.
- Notifications, email-delivery truthfulness, oxygen escalation/recovery lifecycle, and Unified History.
- Real NVIDIA laptop GPU telemetry through `nvidia-smi`, stored separately from simulated cluster nodes.
- Optional local SQLite state checkpoints using Node.js built-in SQLite.
- Portable **Decision Evidence JSON export** containing scenario, Guard blocks, Plan A/B/C, approval, audit, RTX boundary, and PHI-Zero safety metadata.
- Operator demo session persists across browser refreshes in the same tab session.
- Security headers, strict API input validation, no patient data, and no automatic infrastructure execution.

## Technology

- Next.js 16 App Router
- React 19 + TypeScript
- Tailwind CSS 4
- Recharts
- Node.js 24 recommended
- Optional built-in `node:sqlite`

## Quick start — Windows PowerShell

Run these commands inside the extracted project root, where `package.json` is visible:

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run check
npm.cmd run dev
```

Open:

```text
http://localhost:3000
```

For the final production-style local run:

```powershell
npm.cmd run build
npm.cmd run start
```

Detailed setup and troubleshooting are in [SETUP-WINDOWS.md](./SETUP-WINDOWS.md). Deployment boundaries are in [DEPLOYMENT.md](./DEPLOYMENT.md).

## Core decision order

```text
1. Patient urgency
2. Privacy zone
3. GPU safety and availability
4. Deadline fit
5. Human approval requirement
6. Carbon efficiency among safe alternatives
7. Cost
```

Carbon can never make an unsafe, privacy-blocked, unavailable, or deadline-missing route eligible.

## Locked final judge evidence

### Baseline

- Health 88
- Resilience 91
- Compute 88, ICU 90, Oxygen 90, Power 99, Network 91

### Emergency Stroke CT crisis

- Local GPU-2: **FAILED / OFFLINE** after a simulated 92°C thermal protection trip
- Local GPU-3: approximately 7.7/8 GB memory and unsafe
- Emergency Stroke CT urgency limit: 120 seconds
- Simulated route wait: 96 seconds
- Plan A: Central GPU-7
- Cloud GPU-9 and GPU-10: privacy-zone blocked attempts recorded
- Human approval required
- Approval records a decision only; no migration is executed
- Urgency audit: 20/20 scans within limits, 20/20 final routes zone-safe, `AUDIT PASS`

### Carbon proof for the deterministic crisis run

The currently locked simulated profiles produce a scenario-specific estimate of:

- 20 scans evaluated
- Local baseline: **1690.4 gCO₂e**
- Selected safe routes: **742.7 gCO₂e**
- Estimated avoided emissions: **947.7 gCO₂e**
- **Estimated Operational Carbon Savings: 56.1%**

These values are generated from simulated power, runtime, PUE, transfer-energy, and regional grid-intensity assumptions. They are not real smart-meter measurements or a claim about total hospital emissions.

### Hospital Cascade Crisis

- Central route blocked by network failure
- Cloud blocked by privacy
- Local GPU-2 failed/offline
- Local GPU-3 blocked by memory pressure
- Plan A evaluates Local GPU-4
- Power, oxygen, ICU, network, and compute continuity are assessed together

## Main API routes

- `GET /api/health`
- `GET /api/hospital-twin/state`
- `POST /api/hospital-twin/sync`
- `GET /api/hospital-twin/scenarios`
- `POST /api/hospital-twin/scenarios/run`
- `GET /api/hospital-twin/scenarios/state`
- `POST /api/demo/reset`
- `POST /api/demo/run`
- `GET /api/guard-ruler/state`
- `POST /api/guard-ruler/evaluate`
- `POST /api/operational-twin/approval`
- `GET /api/notifications`
- `GET /api/history`
- `GET /api/hardware/gpu`
- `POST /api/hardware/gpu/sync`
- `GET /api/persistence/status`
- `POST /api/persistence/save`
- `POST /api/persistence/restore`
- `GET /api/evidence/export`
- `GET /api/urgency-routing-proof`
- `GET /api/carbon-savings`

## Verification

```powershell
npm.cmd run check
```

`check` runs TypeScript, deterministic core regression tests, ESLint, and the production build.

See:

- [JUDGE-CHALLENGE-URGENCY-ROUTING-PROOF.md](./JUDGE-CHALLENGE-URGENCY-ROUTING-PROOF.md)
- [CARBON-AWARE-ROUTING-SAVINGS-PROOF.md](./CARBON-AWARE-ROUTING-SAVINGS-PROOF.md)
- [DESIGN-CHOICES.md](./DESIGN-CHOICES.md)
- [FINAL-CHALLENGE-SLIDES.md](./FINAL-CHALLENGE-SLIDES.md)
- [DEMO-SCRIPT.md](./DEMO-SCRIPT.md)
- [TEST-REPORT.md](./TEST-REPORT.md)
- [FINAL-SUBMISSION-CHECKLIST.md](./FINAL-SUBMISSION-CHECKLIST.md)

## Safety and honesty boundaries

- Hospital device, power, oxygen, ICU, and network telemetry are emulated.
- GPU-cluster telemetry is synthetic, except the separately labelled local NVIDIA provider.
- Carbon figures are simulated operational-electricity estimates only.
- Hardware manufacturing, embodied emissions, real hospital electricity mix, smart-meter readings, and total hospital emissions are outside the MVP boundary.
- Real DICOM/FHIR, hospital networks, generators, oxygen reserves, and bedside devices are not controlled.
- The current login is a demo role gate, not production identity management.
- SQLite is a local pilot checkpoint, not a production HA database.
