import { NextResponse } from "next/server";
import { createApiKey } from "@/lib/onechat/engine";
import { getEngineState } from "@/lib/onechat/store";

export async function GET() {
  return NextResponse.json({ apiKeys: getEngineState().apiKeys });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { label?: string };
  const result = createApiKey(getEngineState(), {
    label: body.label ?? "Local engine",
  });

  return NextResponse.json({
    apiKey: result.record,
    value: result.value,
    warning: "Store this key now. The full value is only returned once.",
  });
}
