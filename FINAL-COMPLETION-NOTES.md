# Final Completion Notes

The final integration adds the official Urgency Routing Proof, an explicit simulated GPU node failure, and Carbon-Aware Routing & Savings Proof without replacing the existing routing, approval, history, telemetry, or Digital Twin architecture.

## Final challenge proof

```text
Local GPU-2: FAILED / OFFLINE
Emergency Stroke CT: Central GPU-7
Wait / limit: 96 / 120 seconds
Blocked privacy attempts: Cloud GPU-9 and GPU-10
Urgency compliance: 20/20
Final route zone compliance: 20/20
Urgency report: PASS
```

## Carbon proof

```text
Local baseline: 1690.4 gCO₂e
Selected safe routes: 742.7 gCO₂e
Avoided: 947.7 gCO₂e
Estimated Operational Carbon Savings: 56.1%
```

The carbon result is deterministic for the current simulated profiles, not a measured hospital claim.

## Verification honesty

TypeScript, core regression, and ESLint passed in the integration workspace. The Linux production build could not download its platform-specific SWC package because the package gateway returned HTTP 503. Run `npm.cmd run check` on the final Windows laptop after `npm.cmd ci`.
