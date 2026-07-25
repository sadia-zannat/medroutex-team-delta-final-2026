# Final Judge Demo Script

## Main additional-challenge flow — about 3 minutes

1. Open the dashboard and state: **All scans, nodes, routing attempts, and carbon values are simulated; no patient data is used.**
2. Show baseline: 10 GPUs, 20 workloads, Health 88, Resilience 91.
3. Open **Urgency Proof** briefly and show status `READY` before a node failure is activated.
4. Click **Run Crisis Simulation**.
5. Show **Local GPU-2 — FAILED / OFFLINE** after the simulated 92°C thermal protection trip.
6. Show Local GPU-3 at approximately 7.7/8 GB and unsafe.
7. Show Guard blocks the failed local node and the cloud routes.
8. Show Ruler selects **Central GPU-7** as Plan A for Emergency Stroke CT.
9. Open **Urgency Proof** and show:
   - Stroke CT wait 96 seconds / limit 120 seconds;
   - deadline met;
   - 20/20 scans within limits;
   - Cloud GPU-9 and GPU-10 in the blocked-attempt ledger;
   - 20/20 final routes inside allowed zones;
   - `AUDIT PASS`.
10. Open **Carbon Proof** and show:
    - local baseline 1690.4 gCO₂e;
    - selected safe routes 742.7 gCO₂e;
    - avoided 947.7 gCO₂e;
    - **Estimated Operational Carbon Savings 56.1%**.
11. Point to the safety order and say that carbon is evaluated only after urgency, privacy, availability, deadline, and approval requirements.
12. Show that the lower-carbon cloud alternatives remain privacy blocked.
13. Connect as Radiology Operator and approve the recommendation.
14. State clearly: approval records a decision; **no physical migration is executed**.
15. Open Unified History and show operator, decision, node failure, blocked routes, timestamp, and simulation-only evidence.
16. Click **Export Decision Evidence** to download the JSON evidence package.

## Complexity flow — about 45 seconds

1. Reset.
2. Select **Hospital Cascade Crisis**.
3. Show simultaneous Compute, ICU, Oxygen, Power, and Network degradation.
4. Show dependency cascade paths.
5. Show Central routes blocked by network loss, Cloud blocked by privacy, Local GPU-2 failed/offline, and Local GPU-3 memory-blocked.
6. Show Local GPU-4 as Plan A with human approval required.

## Carbon explanation — about 20 seconds

> For each simulated scan, MedRouteX compares the operational electricity emission of a local-GPU baseline with the selected safe route. It reports energy, grams of CO₂ equivalent, avoided emissions, and the savings percentage. These are reproducible simulated estimates, not measured total hospital emissions.

## One-sentence project explanation

> MedRouteX predicts infrastructure failure, simulates outcomes, blocks unsafe and privacy-invalid routes, proves urgent scans remain inside their limits, estimates carbon savings among safe alternatives, waits for authorized human approval, and records decision evidence without automatically executing hospital actions.
