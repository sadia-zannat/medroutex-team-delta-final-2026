# Judge Challenge — Urgency Routing Proof

This module is implemented on top of the existing MedRouteX routing, Guard–Ruler, Digital Twin, and human-approval layers.

## 1. Urgency Limit

Each simulated scan class has a fixed maximum waiting time:

| Scan class | Maximum wait | Warning begins | Critical begins |
|---|---:|---:|---:|
| Emergency Stroke CT | 120 seconds | 20% remaining | 10% remaining |
| Trauma CT | 180 seconds | 20% remaining | 10% remaining |
| ICU Chest X-ray | 300 seconds | 20% remaining | 10% remaining |
| MRI Segmentation | 600 seconds | 20% remaining | 10% remaining |
| Pathology Slide AI | 900 seconds | 20% remaining | 10% remaining |
| Research / Batch AI | 1800 seconds | 20% remaining | 10% remaining |

For every scan, the proof engine records:

- maximum wait;
- simulated wait;
- remaining time and percentage;
- `SAFE`, `WARNING`, `CRITICAL`, `MET`, or `MISSED` status;
- whether the deadline was met;
- selected node and route evidence;
- approval status.

## 2. Zone Guard

Allowed routing zones are derived from the workload privacy policy:

- `on-prem-only` → Local only
- `edge-allowed` → Local or Central
- `central-allowed` → Local or Central
- `cloud-allowed` → Local, Central, or Cloud

Every privacy-incompatible candidate is rejected by the existing Guard layer and written to the **Blocked Attempt Ledger** with:

- scan and privacy policy;
- attempted node and zone;
- allowed zones;
- timestamp;
- Guard code and reason;
- proof source.

In the Emergency Stroke CT crisis, Cloud GPU-9 and Cloud GPU-10 are recorded as blocked attempts because the workload is central-allowed, not cloud-allowed.

## 3. Required node-failure proof

The deterministic judge run includes an explicit simulated failure:

```text
Local GPU-2 — FAILED / OFFLINE
Failure cause — simulated thermal protection trip at 92°C
Affected scan — Emergency Stroke CT
Selected safe route — Central GPU-7
Simulated wait — 96 seconds
Urgency limit — 120 seconds
Deadline result — MET
```

The failed node is unavailable to the route planner and remains offline after Hospital Twin synchronization. It is not merely displayed as hot or risky.

## 4. Full-run audit report

The report shows for all 20 simulated scans:

- which scans met their urgency limit;
- which scans received a pre-miss warning;
- whether every final route stayed inside the allowed privacy zone;
- every blocked privacy-zone attempt;
- the node failure and successful urgent reroute;
- final `READY`, `PASS`, or `FAIL` status.

`PASS` requires all of the following:

```text
✓ All scans met their urgency limits
✓ No final scan route left its allowed privacy zone
✓ At least one blocked zone attempt was recorded
✓ The required simulated node failure was active
✓ The affected urgent scan was safely rerouted within its limit
```

Baseline is labelled `READY`, because no judge failure has been activated yet. After **Run Crisis Simulation**, the deterministic report becomes `PASS`.

## Dashboard and API

Dashboard navigation:

```text
Urgency Proof
```

Structured API:

```text
GET /api/urgency-routing-proof
```

## Best judge demo

1. Reset to baseline and explain that the proof is `READY` until the challenge run begins.
2. Click **Run Crisis Simulation**.
3. Show Local GPU-2 as **FAILED / OFFLINE**.
4. Show Emergency Stroke CT routed to Central GPU-7 in 96 seconds against the 120-second limit.
5. Open **Urgency Proof**.
6. Show `20/20` urgency compliance.
7. Show Cloud GPU-9 and GPU-10 in the Blocked Attempt Ledger.
8. Show `20/20` final routes inside allowed zones.
9. Show `AUDIT PASS` and the PHI-Zero, simulation-only, no-execution boundaries.

## Safety boundary

This is a simulated infrastructure proof. It uses simulated scans and nodes, contains no real patient data, and performs no physical migration or actuator execution.
