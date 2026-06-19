import { NextResponse } from "next/server";
import { getEngineState } from "@/lib/onechat/store";

export async function GET() {
  return NextResponse.json({ automations: getEngineState().automations });
}

export async function PATCH(request: Request) {
  const body = (await request.json()) as { id?: string; enabled?: boolean };
  const automation = getEngineState().automations.find(
    (item) => item.id === body.id,
  );

  if (!automation) {
    return NextResponse.json({ error: "Automation not found" }, { status: 404 });
  }

  automation.enabled = Boolean(body.enabled);

  return NextResponse.json({ automation });
}
