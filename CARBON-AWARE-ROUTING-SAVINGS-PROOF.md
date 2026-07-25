# Carbon-Aware Routing & Savings Proof

## Purpose

This module estimates how much operational electricity-based carbon emission can be avoided when MedRouteX selects a safe route instead of the scan's simulated local-hospital GPU baseline.

It does **not** calculate the total carbon footprint of a hospital and does not claim measured real-world reduction.

## Safety-first decision order

```text
1. Patient urgency
2. Privacy zone
3. GPU safety and availability
4. Deadline fit
5. Human approval requirement
6. Carbon efficiency among safe alternatives
7. Cost
```

Carbon is a soft optimization factor. A lower-carbon candidate remains blocked when it violates privacy, availability, safety, or deadline rules.

## Simulated node inputs

Each Local, Central, and Cloud GPU profile includes:

```text
averagePowerWatts
pue
carbonIntensityGco2PerKwh
runtimeMultiplier
transferEnergyKwh
carbonDataSource = simulated-regional-intensity
```

No real smart meter or external live carbon API is required for the deterministic hackathon run.

## Calculation

Compute energy:

```text
Compute Energy (kWh)
= Average Power (W) / 1000
× Runtime (seconds) / 3600
× PUE
```

Total route energy:

```text
Total Energy (kWh)
= Compute Energy + Transfer Energy
```

Operational emission:

```text
Carbon Emission (gCO₂e)
= Total Energy (kWh)
× Grid Carbon Intensity (gCO₂e/kWh)
```

Savings:

```text
Carbon Savings %
= (Local Baseline Emission − Selected Route Emission)
/ Local Baseline Emission
× 100
```

## Deterministic Emergency Stroke CT crisis result

For the locked simulated profiles and 20-workload run:

```text
Scans evaluated: 20
Local baseline emissions: 1690.4 gCO₂e
Selected safe-route emissions: 742.7 gCO₂e
Estimated avoided emissions: 947.7 gCO₂e
Estimated Operational Carbon Savings: 56.1%
```

Emergency Stroke CT proof:

```text
Local baseline: Local GPU-2 — 94.5 gCO₂e
Selected safe route: Central GPU-7 — 25.8 gCO₂e
Avoided emission: 68.7 gCO₂e
Estimated savings: 72.7%
```

These percentages are scenario-specific outputs from the current simulated profiles; they must not be presented as universally guaranteed savings.

## Privacy-over-carbon proof

Cloud GPU-9 and GPU-10 have lower simulated carbon-intensity profiles, but the Stroke CT workload is not allowed in the cloud. They remain blocked by the Privacy Zone Guard. This proves that carbon optimization does not override patient-data policy.

## Dashboard and API

Dashboard navigation:

```text
Carbon Proof
```

Structured API:

```text
GET /api/carbon-savings
```

The dashboard includes:

- local baseline emissions;
- selected safe-route emissions;
- avoided emissions;
- estimated savings percentage;
- per-scan proof table;
- safety order;
- honesty boundary.

## Source files

```text
lib/carbon/carbon-types.ts
lib/carbon/carbon-constants.ts
lib/carbon/carbon-engine.ts
app/api/carbon-savings/route.ts
app/_components/carbon-savings-proof.tsx
tests/core-regression.ts
```

## Required wording

Use:

```text
Estimated Operational Carbon Savings
```

Do not use:

```text
Actual Hospital Carbon Reduction
```

## Calculation boundary

```text
This estimate covers operational electricity emissions for simulated
AI workloads. Hardware manufacturing, embodied emissions, real smart-meter
readings, real hospital electricity mix, and whole-hospital emissions are
outside the current MVP boundary.
```
