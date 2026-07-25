import { NextResponse } from "next/server";
import { buildCarbonSavingsProofReport } from "@/lib/carbon/carbon-engine";
import { deriveMeshStateFromOperationalTwin } from "@/lib/twin-core/compatibility";
import { getDashboardScenarioId } from "@/lib/twin-core/scenario-identity";
import { getOperationalTwinState } from "@/lib/twin-core/state-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const state = getOperationalTwinState();
    const scenarioId = getDashboardScenarioId(state);
    const meshState = deriveMeshStateFromOperationalTwin(state, scenarioId);
    const report = buildCarbonSavingsProofReport(state, meshState, scenarioId);

    return NextResponse.json(
      { success: true, report },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Error in GET /api/carbon-savings:", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Unable to build the Carbon-Aware Routing & Savings Proof report.",
        },
      },
      { status: 500 }
    );
  }
}
