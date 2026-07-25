# Short Design-Choices Note

## Why the new proof modules sit above existing routing

Urgency Routing Proof and Carbon-Aware Routing & Savings Proof do not replace the MedRouteX planner. They consume the same canonical Hospital Twin, Guard evaluations, selected route, approval status, and audit state. This avoids a second source of truth and makes the dashboard proof consistent with the operational decision.

## Why urgency and privacy are hard constraints

A scan that misses its clinical waiting-time limit or leaves its allowed privacy zone is not eligible, even when it is cheaper or lower carbon. These constraints are evaluated before ranking.

## Why node failure is explicit

The official challenge requires one node failure, not only high temperature. Local GPU-2 is therefore marked `FAILED / OFFLINE` after a simulated 92°C thermal protection trip. Synchronization preserves this state, the Guard blocks the node, and the report proves the affected Stroke CT is rerouted within 120 seconds.

## Why carbon is a soft factor

Carbon is useful only among already safe alternatives. It cannot override urgency, privacy, GPU availability, deadline fit, or human approval. This preserves the original clinical-safety purpose of MedRouteX.

## Why carbon data is simulated

The challenge requires simulated scans and nodes, and the MVP does not have a hospital smart meter or measured GPU-energy pipeline. Deterministic simulated power, runtime, PUE, grid intensity, and transfer energy make the demonstration reproducible and auditable.

## Why the project says “estimated operational”

The calculation covers simulated electricity-related workload emissions only. It excludes hardware manufacturing, embodied emissions, real electricity mix, and total hospital operations. The wording prevents an unsupported real-world sustainability claim.

## Why human approval remains mandatory

The prototype recommends and records decisions but executes no physical migration. Critical routing remains approval-gated, preserving accountability and keeping the system within a decision-support boundary.
