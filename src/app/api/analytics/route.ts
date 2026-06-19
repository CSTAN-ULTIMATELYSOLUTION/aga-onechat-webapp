import { NextResponse } from "next/server";
import { getAnalytics } from "@/lib/onechat/engine";
import { getEngineState } from "@/lib/onechat/store";

export async function GET() {
  return NextResponse.json({ analytics: getAnalytics(getEngineState()) });
}
