import type { ScanClassId } from "../urgency-routing-proof/types";
import type { CarbonNodeProfile } from "./carbon-types";

export const CARBON_NODE_PROFILES: readonly CarbonNodeProfile[] = [
  { nodeId: "gpu-local-0", nodeLabel: "Local GPU-1", zone: "local", averagePowerWatts: 300, pue: 1.62, carbonIntensityGco2PerKwh: 620, runtimeMultiplier: 1.08, transferEnergyKwh: 0, carbonDataSource: "simulated-regional-intensity" },
  { nodeId: "gpu-local-1", nodeLabel: "Local GPU-2", zone: "local", averagePowerWatts: 330, pue: 1.65, carbonIntensityGco2PerKwh: 620, runtimeMultiplier: 1.12, transferEnergyKwh: 0, carbonDataSource: "simulated-regional-intensity" },
  { nodeId: "gpu-local-2", nodeLabel: "Local GPU-3", zone: "local", averagePowerWatts: 315, pue: 1.64, carbonIntensityGco2PerKwh: 620, runtimeMultiplier: 1.10, transferEnergyKwh: 0, carbonDataSource: "simulated-regional-intensity" },
  { nodeId: "gpu-local-3", nodeLabel: "Local GPU-4", zone: "local", averagePowerWatts: 280, pue: 1.55, carbonIntensityGco2PerKwh: 600, runtimeMultiplier: 1.00, transferEnergyKwh: 0, carbonDataSource: "simulated-regional-intensity" },
  { nodeId: "gpu-central-0", nodeLabel: "Central GPU-5", zone: "central", averagePowerWatts: 250, pue: 1.34, carbonIntensityGco2PerKwh: 410, runtimeMultiplier: 0.88, transferEnergyKwh: 0.0035, carbonDataSource: "simulated-regional-intensity" },
  { nodeId: "gpu-central-1", nodeLabel: "Central GPU-6", zone: "central", averagePowerWatts: 245, pue: 1.32, carbonIntensityGco2PerKwh: 400, runtimeMultiplier: 0.86, transferEnergyKwh: 0.0035, carbonDataSource: "simulated-regional-intensity" },
  { nodeId: "gpu-central-7", nodeLabel: "Central GPU-7", zone: "central", averagePowerWatts: 235, pue: 1.30, carbonIntensityGco2PerKwh: 390, runtimeMultiplier: 0.82, transferEnergyKwh: 0.0035, carbonDataSource: "simulated-regional-intensity" },
  { nodeId: "gpu-central-2", nodeLabel: "Central GPU-8", zone: "central", averagePowerWatts: 255, pue: 1.35, carbonIntensityGco2PerKwh: 420, runtimeMultiplier: 0.90, transferEnergyKwh: 0.0035, carbonDataSource: "simulated-regional-intensity" },
  { nodeId: "gpu-cloud-0", nodeLabel: "Cloud GPU-9", zone: "cloud", averagePowerWatts: 225, pue: 1.22, carbonIntensityGco2PerKwh: 300, runtimeMultiplier: 0.78, transferEnergyKwh: 0.0075, carbonDataSource: "simulated-regional-intensity" },
  { nodeId: "gpu-cloud-1", nodeLabel: "Cloud GPU-10", zone: "cloud", averagePowerWatts: 220, pue: 1.20, carbonIntensityGco2PerKwh: 290, runtimeMultiplier: 0.76, transferEnergyKwh: 0.0075, carbonDataSource: "simulated-regional-intensity" },
] as const;

export const BASE_RUNTIME_SECONDS_BY_SCAN_CLASS: Readonly<Record<ScanClassId, number>> = {
  "stroke-ct": 900,
  "trauma-ct": 780,
  "icu-xray": 300,
  mri: 1200,
  pathology: 1080,
  "research-batch": 1500,
};

export const LOCAL_BASELINE_NODE_IDS = [
  "gpu-local-0",
  "gpu-local-1",
  "gpu-local-2",
  "gpu-local-3",
] as const;
