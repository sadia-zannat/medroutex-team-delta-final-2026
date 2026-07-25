# Final Submission Checklist

## Local verification

- [ ] Extract the final source ZIP into a new folder.
- [ ] Confirm `package.json`, `app/`, `lib/`, `public/`, and `tests/` are directly inside the project root.
- [ ] Run `npm.cmd ci`.
- [ ] Copy `.env.example` to `.env.local`.
- [ ] Run `npm.cmd run check`.
- [ ] Run `npm.cmd run dev` and open `http://localhost:3000`.

## Core project checks

- [ ] Confirm baseline Health 88, Resilience 91, 52 entities, and 21 relationships.
- [ ] Confirm the separately labelled RTX panel connects locally when `nvidia-smi` is available.
- [ ] Confirm operator login survives refresh in the same browser tab.
- [ ] Confirm approval is audit-only and no physical execution is claimed.
- [ ] Confirm Unified History and Decision Evidence export work.

## Official additional challenge

- [ ] Before crisis, Urgency Proof shows `READY`.
- [ ] Run Emergency Stroke CT Crisis.
- [ ] Confirm Local GPU-2 shows **FAILED / OFFLINE**.
- [ ] Confirm Emergency Stroke CT reroutes to Central GPU-7.
- [ ] Confirm wait 96 seconds / limit 120 seconds / Deadline Met.
- [ ] Confirm Cloud GPU-9 and GPU-10 appear in the blocked-attempt ledger.
- [ ] Confirm 20/20 scans meet urgency limits.
- [ ] Confirm 20/20 final routes stay inside allowed zones.
- [ ] Confirm final urgency report shows `AUDIT PASS`.
- [ ] Confirm only simulated scans and nodes are used and no patient data appears.

## Carbon proof

- [ ] Confirm Carbon Proof navigation and dashboard section load.
- [ ] Confirm 20 scans are evaluated.
- [ ] Confirm the locked crisis run shows 1690.4 gCO₂e local baseline, 742.7 gCO₂e selected routes, 947.7 gCO₂e avoided, and 56.1% estimated savings.
- [ ] Confirm the label is **Estimated Operational Carbon Savings**.
- [ ] Confirm the honesty boundary excludes smart-meter data, embodied hardware, and total hospital emissions.
- [ ] Confirm lower-carbon cloud candidates remain privacy blocked.

## GitHub and Render

- [ ] Upload extracted source files to the repository root, not the ZIP itself.
- [ ] Do not upload `node_modules`, `.next`, `.env.local`, `.data`, `.core-test`, or another ZIP.
- [ ] Commit to the connected `main` branch.
- [ ] Confirm Render starts an automatic deployment; otherwise deploy the latest commit manually.
- [ ] Wait for deployment success and hard-refresh the live link.
- [ ] Re-run the complete challenge flow on the live site.

## Deliverables

- [ ] Source code ZIP.
- [ ] `DESIGN-CHOICES.md` short note.
- [ ] `FINAL-CHALLENGE-SLIDES.md` content copied into the presentation.
- [ ] 2–3 minute backup demo video.
