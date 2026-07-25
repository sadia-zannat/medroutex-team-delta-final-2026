# Final Additional-Challenge Slides — 5-Slide Content

## Slide 1 — Challenge and Integration

**Urgency Routing Proof + Carbon-Aware Savings Proof**

- Built on the existing MedRouteX Routing, Guard–Ruler, Digital Twin, Human Approval, and Audit layers.
- Goal: keep urgent scans inside time limits and privacy zones during node failure.
- Added sustainability proof without sacrificing clinical safety.

Presenter line:

> We extended the existing platform rather than creating a separate demo, so every proof comes from the same routing and audit state.

## Slide 2 — Explicit Node Failure and Urgent Reroute

- Local GPU-2: **FAILED / OFFLINE** after simulated thermal protection trip at 92°C.
- Emergency Stroke CT limit: 120 seconds.
- Safe route: Central GPU-7.
- Simulated wait: 96 seconds.
- Result: **Deadline Met**.

Presenter line:

> This is an explicit unavailable node, not only a warning. The failed node is blocked and the urgent scan is rerouted within its limit.

## Slide 3 — Zone Guard and Audit Proof

- Cloud GPU-9 and GPU-10: blocked outside the allowed privacy zone.
- Every blocked attempt recorded with node, zone, time, reason, and Guard code.
- 20/20 scans met urgency limits.
- 20/20 final routes remained zone-safe.
- Final result: **AUDIT PASS**.

Presenter line:

> The dashboard proves both clinical timing and privacy compliance for the full simulated run.

## Slide 4 — Carbon-Aware Routing Proof

- 20 simulated scans evaluated.
- Local baseline: 1690.4 gCO₂e.
- Selected safe routes: 742.7 gCO₂e.
- Avoided: 947.7 gCO₂e.
- **Estimated Operational Carbon Savings: 56.1%**.

Presenter line:

> Carbon is calculated only after urgency, privacy, GPU safety, deadline, and approval requirements. A lower-carbon cloud route remains blocked when privacy does not allow it.

## Slide 5 — Safety, Honesty, and Impact

- PHI-Zero: no real patient data.
- Simulated scans, nodes, power, runtime, PUE, and carbon intensity.
- No automatic physical migration.
- Human approval and unified audit remain active.
- Carbon result covers simulated operational electricity only, not total hospital emissions.

Presenter line:

> MedRouteX demonstrates a safer and more sustainable decision-support layer while clearly separating simulated estimates from measured hospital outcomes.
